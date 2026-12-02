create function public.mypet_complete_treatment(
  source_id uuid,
  expected_due date,
  new_id uuid,
  administered_on date,
  treatment_product text,
  next_due date,
  treatment_vet text,
  treatment_notes text
)
returns setof public.health_records
language plpgsql
security invoker
set search_path = ''
as $$
declare
  source_record public.health_records;
  local_today date := (now() at time zone 'Europe/Bucharest')::date;
begin
  if administered_on > local_today then
    raise exception 'Administration date must not be in the future';
  end if;

  update public.health_records
  set next_date = null
  where id = source_id
    and user_id = (select auth.uid())
    and next_date = expected_due
    and next_date <= local_today + 7
    and category <> 'Greutate'
  returning * into source_record;

  if not found then
    -- A network retry can reuse the same record ID after the first save succeeds.
    return query
    select saved.*
    from public.health_records saved
    join public.health_records source on source.id = source_id
      and source.user_id = saved.user_id
      and source.pet_id = saved.pet_id
      and source.category = saved.category
    where saved.id = new_id
      and saved.id <> source.id
      and saved.user_id = (select auth.uid())
      and source.next_date is null;
    if not found then
      raise exception 'Reminder is no longer available';
    end if;
    return;
  end if;

  return query
  insert into public.health_records (id, user_id, pet_id, category, date, product, next_date, vet, notes)
  values (new_id, source_record.user_id, source_record.pet_id, source_record.category,
          administered_on, treatment_product, next_due, treatment_vet, treatment_notes)
  returning *;
end;
$$;

revoke all on function public.mypet_complete_treatment(uuid, date, uuid, date, text, date, text, text) from public;
grant execute on function public.mypet_complete_treatment(uuid, date, uuid, date, text, date, text, text) to authenticated;
