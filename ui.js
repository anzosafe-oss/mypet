(()=>{
const $=q=>document.querySelector(q),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),date=formatDate
const paths=[
'M3 10L12 3 21 10V21H15V14H9V21H3Z',
'M5 20V5Q5 3 8 3H20V21H7Q3 20 7 17H20M10 10H16M13 7V13',
'M12 2A10 10 0 1 1 11.99 2M7 12H17M12 7V17',
'M3 5V10H8M3 10A9 9 0 1 1 5 18M12 7V12L16 14',
'M12 8a4 4 0 1 1-.01 0M12 4a8 8 0 1 1-.01 0M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4',
'M3 21L7 17M5 15L15 5 19 9 9 19Z M13 3L21 11M17 7L21 3M19 1L23 5M9 11L11 13',
'M2 7H22V21H2ZM8 7V3H16V7M12 11V17M9 14H15',
'M4 13L13 4A5 5 0 0 1 20 11L11 20A5 5 0 0 1 4 13M8 9L15 16',
'M12 2Q-3 21 12 22Q27 21 12 2Z',
'M5 8H19L22 21H2ZM12 8A3 3 0 1 1 12.01 8',
'M9 6L15 12 9 18','M8 9L12 5 16 9M8 15L12 19 16 15','M3 21L4 16 17 3 21 7 8 20ZM14 6L18 10','M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7','M12 3A9 9 0 1 1 11.99 3M12 11V16M12 7V8']
function I(i){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(i===-1?'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.4" ry="3.6"/><ellipse cx="9" cy="5" rx="2.4" ry="3.6"/><ellipse cx="15" cy="5" rx="2.4" ry="3.6"/><ellipse cx="20" cy="10" rx="2.4" ry="3.6"/><path d="M5 17Q12 4 19 17Q22 24 12 21Q2 24 5 17"/></g>':'<path d="'+paths[i]+'"/>')+'</svg>'}
function frame(canvas,source,crop={}){
 const im=new Image(),g=canvas.getContext('2d'),W=1168,H=800
 canvas.width=W;canvas.height=H
 let {z=1,x=0,y=0}=crop
 function draw(){
 if(!im.naturalWidth)return
 let a=W/im.naturalWidth,b=H/im.naturalHeight,s=Math.max(a,b)
 z=Math.max(Math.min(a,b)/s,Math.min(4,z))
 let w=im.naturalWidth*s*z,h=im.naturalHeight*s*z
 const clamp=(v,d)=>Math.min(d,Math.max(-d,v))
 x=clamp(x,Math.max(0,(w/W-1)/2));y=clamp(y,Math.max(0,(h/H-1)/2))
 g.fillStyle='#203d36';g.fillRect(0,0,W,H)
 if(z<1){
 g.save();g.filter='blur(32px)';g.globalAlpha=.7
 g.drawImage(im,(W-w/z*1.2)/2,(H-h/z*1.2)/2,w/z*1.2,h/z*1.2);g.restore()
 }
 g.drawImage(im,(W-w)/2+x*W,(H-h)/2+y*H,w,h)
 }
 im.onload=draw;im.src=source||'cover.jpg'
 return {move(dx,dy){x+=dx;y+=dy;draw()},zoom(v){x*=v/z;y*=v/z;z=v;draw()},reset(v){x=y=0;z=v;draw()},state:()=>({x,y,z})}
}
let period=0
const kg=v=>Number(v.toFixed(2)).toLocaleString('ro-RO')+' kg'
function weights(months=0){
 let a=own().filter(x=>x.category===categories[4]).reverse().map(x=>({d:x.date,y:Number(x.weight),x:Date.parse(x.date)}))
 if(!months||!a.length)return a
 let end=new Date(a.at(-1).x),day=end.getUTCDate()
 end.setUTCMonth(end.getUTCMonth()-months,1)
 let last=new Date(end);last.setUTCMonth(last.getUTCMonth()+1,0)
 end.setUTCDate(Math.min(day,last.getUTCDate()))
 return a.filter(v=>v.x>=+end)
}
function chart(a,mini=false){
 if(!a.length)return '<p>Adaugă prima cântărire pentru a începe graficul.</p>'
 let ys=a.map(v=>v.y),lo=Math.min(...ys),hi=Math.max(...ys),span=hi-lo
 let step=[.05,.1,.2,.25,.5,1,2,2.5,5,10,20,50,100].find(s=>s>=span/4)||span/4
 let min=Math.max(0,Math.floor(lo/step)*step-(span<step?step:0)),max=Math.max(min+step*3,Math.ceil(hi/step)*step)
 let l=mini?3:38,right=mini?103:316,base=mini?43:164,top=mini?5:12,days=a.at(-1).x-a[0].x
 let points=a.map((v,i)=>[l+(right-l)*(days?(v.x-a[0].x)/days:a.length===1?.5:i/(a.length-1)),base-(base-top)*(v.y-min)/(max-min)])
 let path='M'+points[0],grid='',dots=''
 points.forEach(([x,y],i)=>{
 if(i){let [u,v]=points[i-1],s=(x-u)/3;path+=' C'+(u+s)+' '+v+' '+(x-s)+' '+y+' '+x+' '+y}
 if(!mini||i===a.length-1)dots+='<circle data-i="'+i+'" cx="'+x+'" cy="'+y+'" r="'+(mini?3:4)+'" fill="var(--w)" stroke="currentColor" stroke-width="2.5"/>'
 })
 if(!mini){
 for(let j=0;j<=Math.round((max-min)/step);j++){let y=base-(base-top)*j*step/(max-min);grid+='<path d="M38 '+y+'H316" stroke="currentColor" opacity=".16" stroke-dasharray="3 3"/><text x="29" y="'+(y+4)+'" text-anchor="end">'+Number((min+step*j).toFixed(2)).toLocaleString('ro-RO')+'</text>'}
 let count=days?Math.min(4,days/86400000+1):1
 for(let j=0;j<count;j++){let f=count===1?.5:j/(count-1);grid+='<text x="'+(l+f*(right-l))+'" y="187" text-anchor="middle">'+new Date(a[0].x+Math.round(days*f/86400000)*86400000).toLocaleDateString('ro-RO',{day:'numeric',month:'short',timeZone:'UTC'})+'</text>'}
 }
 return '<svg class="'+(mini?'spark':'plot')+'" viewBox="0 0 '+(mini?'108 48':'348 198')+'"><defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#54ae80" stop-opacity=".42"/><stop offset="1" stop-color="#54ae80" stop-opacity=".02"/></linearGradient></defs>'+grid+'<path d="'+path+' L'+points.at(-1)[0]+' '+base+' H'+points[0][0]+'Z" fill="url(#wash)"/><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="'+(mini?2:3)+'"/>'+dots+'</svg>'
}
function plot(m){let a=weights(),v=a.at(-1),delta=a.length>1?v.y-a.at(-2).y:null; m.innerHTML='<article id="graph">'+(v?'<small>Ultima cântărire · '+date(v.d)+'</small><em>'+kg(v.y)+'</em>'+(delta===null?'':'<small>'+(delta>0?'+':'')+kg(delta)+' față de cântărirea anterioară</small>')+'<div class="ranges">'+[1,3,6,12,0].map((x,i)=>'<button aria-pressed="'+(period===x)+'" onclick="window.petPage.plot('+x+')">'+['1L','3L','6L','1A','Tot'][i]+'</button>').join('')+'</div><div id="reading" aria-live="polite"></div>':'')+chart(weights(period))+'</article>'
 if(!v)return
 let data=weights(period),svg=$('.plot'),dots=[...svg.querySelectorAll('circle')]
 function pick(i){dots.forEach((d,j)=>d.setAttribute('r',j===i?6:3.5));$('#reading').textContent=date(data[i].d)+' · '+kg(data[i].y)}
 function move(e){let box=svg.getBoundingClientRect(),x=(e.clientX-box.left)*348/box.width
 let dist=dots.map(d=>Math.abs(+d.getAttribute('cx')-x));pick(dist.indexOf(Math.min(...dist)))}
 svg.onpointerdown=move;svg.onpointermove=move
 dots.forEach((d,i)=>{d.setAttribute('tabindex','0');d.setAttribute('aria-label',date(data[i].d)+' '+kg(data[i].y));d.onfocus=()=>pick(i);d.onclick=()=>pick(i)})
 pick(data.length-1)
}
 const controls='<div class="cropbox"><canvas aria-label="Încadrează fotografia" tabindex="0"></canvas><small>Trage fotografia pentru a o poziționa.</small><div class="zoom"><span>−</span><input aria-label="Zoom" type="range" min="0.01" max="4" step=".001"><span>+</span></div><div class="top"><button type="button" id="fit">Poza întreagă</button><button type="button" id="center">Recentrează</button></div></div>'
const own=()=>records.filter(x=>x.pet_id===activePet)
const bar=$('#bottomNav'),settings=$('#settingsPanel'),gear=$('#openSettings'),book=$('#recordsArea')
let page=0,photoKey='',pendingPhoto=null,editor,sequence=0,warning=''
function storage(key,value){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('mypet-portraits',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('photos')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('photos',value===undefined?'readonly':'readwrite'),os=tx.objectStore('photos')
   const action=value===undefined?os.get(key):value===null?os.delete(key):os.put(value,key)
   tx.oncomplete=()=>{db.close();resolve(action.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
$('#dogForm').insertAdjacentHTML('afterbegin','<div class="pictureField">Fotografie pe acest dispozitiv<button type="button" id="choosePhoto"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 7h5l2-3h6l2 3h5v13H2Z"/><circle cx="12" cy="13" r="4"/></svg><span>Alege fotografia</span></button><input type="file" id="picture" accept="image/*" hidden></div>'+controls+'<button type="button" id="forget">Elimină fotografia</button><small id="photoMsg"></small>')
const box=$('.cropbox'),cv=box.querySelector('canvas'),range=box.querySelector('input'),file=$('#picture'),submit=$('#dogForm .primary')
function sync(){range.value=editor.state().z}
$('#choosePhoto').onclick=()=>{if(!file.disabled){file.value='';file.click()}}
function init(data){
 $('#choosePhoto span').textContent=data?'Schimbă fotografia':'Alege fotografia'
 pendingPhoto=data;box.hidden=$('#forget').hidden=!data
 if(data){editor=frame(cv,data.photo,data.crop);sync()}
}
async function photo(id){
 const token=++sequence
 warning='';init(null);$('#photoMsg').textContent='';submit.disabled=false;file.disabled=false
 if(id)try{const data=await storage(user.id+'/'+id);if(token===sequence)init(data||null)}catch{}
}
$('#forget').onclick=()=>{sequence++;file.value='';init(null);pendingPhoto=false}
 range.oninput=()=>{editor.zoom(+range.value);sync()}
 $('#fit').onclick=()=>{editor.reset(.001);sync()}
 $('#center').onclick=()=>{editor.reset(1);sync()}
 let last
 cv.onpointerdown=e=>{if(!e.isPrimary)return;cv.setPointerCapture(e.pointerId);last=e}
 cv.onpointermove=e=>{if(last&&cv.hasPointerCapture(e.pointerId)&&e.isPrimary){editor.move((e.clientX-last.clientX)/cv.clientWidth,(e.clientY-last.clientY)/cv.clientHeight);last=e}}
 cv.onlostpointercapture=()=>last=null
 cv.onkeydown=e=>{let v={ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,-.02],ArrowDown:[0,.02]}[e.key];if(v){e.preventDefault();editor.move(...v)}}
 file.onchange=async()=>{
 if(!file.files.length)return;const token=++sequence
 submit.disabled=file.disabled=true
 try{
 let im=await createImageBitmap(file.files[0]),out=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(im.width,im.height))
 out.width=Math.round(im.width*scale);out.height=Math.round(im.height*scale)
 out.getContext('2d').drawImage(im,0,0,out.width,out.height);im.close()
 if(token===sequence)init({photo:out.toDataURL("image/jpeg",.84)})
 }catch{alert('Încearcă o fotografie JPG sau PNG.')}finally{submit.disabled=file.disabled=false}
 }
async function storePhoto(uid,id){
 if(pendingPhoto===null)return
 try{await storage(uid+'/'+id,pendingPhoto?{photo:pendingPhoto.photo,crop:editor.state()}:null);photoKey=''}
 catch{warning='Profil salvat. Fotografia nu a putut fi salvată pe acest dispozitiv.'}
}
const logo=$('.header-inner')
logo.insertAdjacentHTML('beforeend','<button id="switchPet" hidden></button>')
document.body.insertAdjacentHTML('beforeend','<dialog id="picker"><div class="top"><h2>Profiluri</h2><button aria-label="Închide">×</button></div></dialog>')
const picker=$('#picker')
picker.append($('.section-heading'),$('#addDog'))
picker.querySelector('button').onclick=()=>picker.close()
$('#switchPet').onclick=()=>{if(!busy)picker.showModal()}
$('#dogs').addEventListener('click',e=>{if(e.target.closest('button')){picker.close();go(0)}})
$('#addDog').addEventListener('click',()=>picker.close(),true)
settings.querySelector('.page-heading').insertAdjacentHTML('afterend','<section class="card preferences"><h2>Preferințe</h2><div class="preferences-actions"><button id="profiles">Profiluri</button></div></section>')
const preferences=$('.preferences'),themeSwitch=$('#themeSwitchTemplate').content.cloneNode(true)
preferences.insertBefore(themeSwitch,preferences.querySelector('.preferences-actions'))
preferences.querySelector('.preferences-actions').append($('#logout'))
$('#profiles').onclick=()=>picker.showModal()
function theme(dark){
 document.body.classList.toggle('night',dark)
 document.documentElement.dataset.theme=dark?'dark':'light'
 $('#theme-toggle').checked=!dark
 $('#theme-mode').textContent=dark?'Dark':'Light'
}
function storedTheme(){try{return localStorage.getItem('mypet-dark')==='1'}catch{return false}}
function storedFollowTheme(){try{return localStorage.getItem('mypet-follow-system')==='1'}catch{return false}}
function storeTheme(key,value){try{localStorage.setItem(key,value?'1':'0')}catch{}}
const systemTheme=$('#theme-system'),themeMedia=typeof matchMedia==='function'?matchMedia('(prefers-color-scheme: dark)'):null
systemTheme.checked=storedFollowTheme()
function applySystemTheme(){if(systemTheme.checked&&themeMedia)theme(themeMedia.matches)}
theme(systemTheme.checked&&themeMedia?themeMedia.matches:storedTheme())
if(themeMedia?.addEventListener)themeMedia.addEventListener('change',applySystemTheme)
else if(themeMedia?.addListener)themeMedia.addListener(applySystemTheme)
systemTheme.addEventListener('change',()=>{
 storeTheme('mypet-follow-system',systemTheme.checked)
 if(systemTheme.checked)applySystemTheme()
 else storeTheme('mypet-dark',document.body.classList.contains('night'))
})
$('#theme-toggle').addEventListener('change',()=>{
 const dark=!$('#theme-toggle').checked
 systemTheme.checked=false
 storeTheme('mypet-follow-system',false)
 theme(dark)
 storeTheme('mypet-dark',dark)
})
const names=['Acasă','Carnet','Adaugă','Istoric','Setări']
names.forEach((s,i)=>{
 const b=i===4?gear:document.createElement('button')
 b.innerHTML=I(i)+'<span>'+s+'</span>'
 if(i!==4){b.onclick=()=>go(i);bar.insertBefore(b,gear)}
})
bar.insertAdjacentHTML('afterbegin','<span class="bottom-nav-selection" aria-hidden="true"></span>')
const oldSettings=gear.onclick
gear.onclick=()=>{if(!busy){oldSettings();highlight()}}
$('#backSettings').addEventListener('click',()=>highlight())
function highlight(){
 const active=!settings.hidden?4:page===5?1:page
 bar.style.setProperty('--nav-active-index',String(active))
 bar.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))
}
$('.profile-panel').insertAdjacentHTML('beforebegin','<div id="home"><div id="cards"></div></div><div id="menu"></div>')
$('#home').prepend($('.profile-panel'))
$('.profile-panel').insertAdjacentHTML('afterbegin','<div id="cover">'+I(-1)+'</div>')
$('.profile-panel').append($('#editDog'))
$('#editDog').innerHTML=I(12)+' Modifică profilul'
book.insertAdjacentHTML('afterbegin','<button id="returnBook">‹ Carnet de sănătate</button><div id="weightPlot"></div>')
$('#returnBook').onclick=()=>go(1)
$('#recordEditor').insertAdjacentHTML('beforeend','<button type="button" id="dismissEdit">Anulează</button>')
$('#dismissEdit').onclick=()=>{cancelEdit();message('')}
function go(i){
 if(busy||!user)return
 if(!$('#recordEditor').hidden&&!confirm('Închizi formularul fără să salvezi?'))return
 cancelEdit();settings.hidden=true;appPanel.hidden=false;page=i;render();window.scrollTo(0,0)
}
function detail(i,add=false){
 if(busy||!currentPet())return
 selected=categories[i];rememberCategory();setCategory();page=5;render();window.scrollTo(0,0)
 if(add)$('#addRecord').click()
}
function row(i,name,sub=''){
 return '<button class="item" data-cat="'+i+'">'+I(i+5)+'<span>'+esc(name)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+I(10)+'</button>'
}
function recordRow(x,d){return row(categories.indexOf(x.category),x.category===categories[4]?kg(Number(x.weight)):x.product,formatDate(d)+' · '+labels[categories.indexOf(x.category)])}
function home(){
 let key=user.id+'/'+activePet
 if(photoKey!==key){
  photoKey=key;$('#cover').innerHTML=I(-1)
  storage(key).then(data=>{if(key===photoKey&&data){let canvas=document.createElement('canvas');$('#cover').replaceChildren(canvas);frame(canvas,data.photo,data.crop)}}).catch(()=>{})
 }
 const a=weights(),v=a.at(-1),due=own().filter(x=>daysUntil(x)!==null).sort((a,b)=>a.next_date.localeCompare(b.next_date))
 function card(title,list,empty,d='next_date'){return '<section class="piece"><b>'+title+'</b>'+(list.length?list.slice(0,3).map(x=>recordRow(x,x[d])).join(''):'<small>'+empty+'</small>')+'</section>'}
 $('#cards').innerHTML='<button data-cat="4" class="piece summary"><span><b>'+I(9)+' Ultima greutate</b>'+(v?'<em>'+kg(v.y)+'</em><small>'+date(v.d)+'</small>':'<small>Nu ai înregistrat încă o greutate.</small>')+'</span>'+(v?chart(a,true):'')+'</button>'+card('Evenimente restante',due.filter(x=>daysUntil(x)<0),'Nu sunt scadențe depășite.')+card('Următoarele evenimente',due.filter(x=>daysUntil(x)>=0),'Nu sunt evenimente programate.')+card('Ultimele administrări',own().filter(x=>x.category!==categories[4]),'Nu sunt administrări înregistrate.','date')
}
for(const id of ['#cards','#menu'])$(id).onclick=e=>{let b=e.target.closest('[data-cat]');if(b)detail(+b.dataset.cat,page===2)}
function paint(){
 const pet=currentPet(),menu=$('#menu')
 highlight();$('#switchPet').hidden=!pet||!user||!loginPanel.hidden
 $('#switchPet').innerHTML=pet?I(11)+esc(pet.name):''
 $('#home').hidden=!pet||page!==0;menu.hidden=!pet||page===0||page===5
 book.hidden=!pet||page!==5
 $('#weightPlot').replaceChildren();menu.replaceChildren();$('#cards').replaceChildren()
 if(!pet){photoKey='';$('#cover').replaceChildren();return}
 if(page===0)home()
 else if(page===5){if(selected===categories[4])plot($('#weightPlot'))}
 else menu.innerHTML='<h1>'+(page===1?'Carnet de sănătate':names[page])+'</h1><div class="piece">'+(page===3?(own().map(x=>recordRow(x,x.date)).join('')||'Nu există înregistrări.'):labels.map((s,i)=>row(i,s,page===1&&own().some(x=>x.category===categories[i]&&canComplete(x))?'Administrare scadentă':'')).join(''))+'</div>'
}
window.petPage={remove:(uid,id)=>storage(uid+'/' +id,null).catch(()=>{}),paint,photo,storePhoto,get warning(){return warning},plot(i){period=i;plot($('#weightPlot'))},current:()=>page,restore(i){page=[0,1,2,3,5].includes(i)?i:0},reset(){page=0;photoKey='';picker.close();sequence++;init(null)}}
paint()
})()


