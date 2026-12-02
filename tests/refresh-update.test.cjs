const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function updates(version='1.8.0',{offline=false,dirty=false,editor=false,htmlVersion=version}={}){
 const events={},nodes={},form={getClientRects:()=>[1]},storage=new Map();let replaced=null,loads=0;
 for(const id of ['updateNotice','updateNoticeText','updateStatus','applyUpdate','checkUpdate','settingsPanel','recordEditor'])nodes['#'+id]={hidden:true,textContent:'',disabled:false};
 nodes['#recordEditor'].hidden=!editor;
 const button={},c={document:{hidden:false,querySelector:s=>s==='meta[name="mypet-version"]'?{content:'1.7.0'}:s==='dialog[open]'?null:nodes[s],querySelectorAll:s=>s==='form'?[form]:[button],addEventListener:(n,f)=>events[n]=f},navigator:{serviceWorker:{getRegistration:async()=>({update:async()=>{}})}},window:{scrollY:120,addEventListener(){}},location:{href:'https://example.invalid/mypet/',hash:'',replace:u=>replaced=u},URL,Date,AbortSignal,WeakSet,busy:true,invitationMode:false,user:{id:'owner'},activePet:'dog2',selected:'Greutate',pets:[{id:'dog2'}],categories:['Vaccinuri','Greutate'],sessionStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k),removeItem:k=>storage.delete(k)},requestAnimationFrame:f=>f(),rememberCategory(){},setCategory(){},renderPets(){},render(){},appPanel:{hidden:false},load:async()=>{loads++;return true},setInterval(){},fetch:async url=>{if(offline)throw Error('offline');return{ok:true,json:async()=>({version}),text:async()=>'<meta name="mypet-version" content="'+htmlVersion+'">'}}};
 c.window.confirm=()=>false;c.window.scrollTo=()=>{};
 vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/../updates.js','utf8'),c);
 if(dirty)events.input({target:{closest:()=>form}});
 return {c,nodes,storage,api:c.window.MyPetUpdates,done:()=>c.window.MyPetUpdates.check({force:true}),replaced:()=>replaced,loads:()=>loads};
}
for(const version of ['1.7.0','1.6.9'])test('no prompt or navigation for version '+version,async()=>{const s=updates(version);await s.done();assert.equal(s.nodes['#updateNotice'].hidden,true);assert.equal(s.replaced(),null)});
test('safe automatic update preserves pet, category, view and position',async()=>{const s=updates();await s.done();s.c.busy=false;assert.equal(await s.api.check({automatic:true,force:true}),true);assert.match(s.replaced(),/index.html\?update=/);const saved=JSON.parse(s.storage.get('mypet-view-after-update'));assert.equal(saved.pet,'dog2');assert.equal(saved.category,'Greutate');assert.equal(saved.scroll,120);assert.equal(saved.uid,'owner')});
test('unsaved input defers automatic update and cancelled manual update',async()=>{const s=updates('1.8.0',{dirty:true});await s.done();s.c.busy=false;await s.api.check({automatic:true,force:true});await s.api.apply(true);assert.equal(s.replaced(),null);assert.equal(s.nodes['#updateNotice'].hidden,false)});
test('open editor is protected even before the first keystroke',async()=>{const s=updates('1.8.0',{editor:true});await s.done();s.c.busy=false;await s.api.check({automatic:true,force:true});assert.equal(s.replaced(),null)});
test('offline check never navigates or clears state',async()=>{const s=updates('1.8.0',{offline:true});await s.done();assert.match(s.nodes['#updateStatus'].textContent,/nu a putut/);assert.equal(s.replaced(),null)});
test('refresh with the current version reloads data without navigation',async()=>{const s=updates('1.7.0');await s.done();s.c.busy=false;assert.equal(await s.api.refresh(),true);assert.equal(s.loads(),1);assert.equal(s.replaced(),null);assert.equal(s.c.selected,'Greutate');assert.equal(s.c.activePet,'dog2')});
test('saved navigation from another account is discarded',async()=>{const s=updates();await s.done();s.storage.set('mypet-view-after-update',JSON.stringify({uid:'stranger',pet:'other',category:'Vaccinuri',at:Date.now()}));s.api.restore();assert.equal(s.c.activePet,'dog2');assert.equal(s.c.selected,'Greutate');assert.equal(s.storage.size,0)});
function pull(api){const events={},label={},indicator={dataset:{},setAttribute(){},querySelector:()=>label};let count=0;const c={document:{hidden:false,body:{append(){}},head:{append(){}},scrollingElement:{scrollTop:0},querySelector:s=>s==='#recordEditor'?{hidden:true}:null,createElement:n=>n==='div'?indicator:{},addEventListener:(n,f)=>events[n]=f},window:{scrollY:0,MyPetUpdates:{dirty:()=>false,refresh:async()=>{count++;return api?api.refresh():true}}},navigator:{maxTouchPoints:1},busy:false,invitationMode:false,getComputedStyle:()=>({overflowY:'visible'}),setTimeout:()=>1,clearTimeout(){}};vm.runInNewContext(fs.readFileSync(__dirname+'/../pull-refresh.js','utf8'),c);return{events,label,count:()=>count};}
test('pull refresh uses the unified update flow and a short drag does nothing',async()=>{const s=pull();for(const dy of [20,100]){s.events.touchstart({target:{closest:()=>null},touches:[{clientX:0,clientY:0}]});s.events.touchmove({touches:[{clientX:0,clientY:dy}],cancelable:true,preventDefault(){}});await s.events.touchend({touches:[]});assert.equal(s.count(),dy===20?0:1)}assert.equal(s.label.textContent,'Carnet actualizat')});
test('service worker displays push and badge without an open page',async()=>{const events={},shown=[];let badge;const self={registration:{scope:'https://example.invalid/mypet/',showNotification:async(...args)=>shown.push(args)},navigator:{setAppBadge:async n=>badge=n},addEventListener:(n,f)=>events[n]=f};vm.runInNewContext(fs.readFileSync(__dirname+'/../sw.js','utf8'),{self,URL});let work;events.push({data:{json:()=>({title:'MyPet · Memento',body:'Deschide MyPet pentru detalii.',badge:1})},waitUntil:p=>work=p});await work;assert.equal(shown.length,1);assert.equal(badge,1);assert.equal(shown[0][1].data.url,self.registration.scope)});

test('pulling down from the header installs a newer version',async()=>{
 const update=updates();
 await update.done();
 update.c.busy=false;
 const s=pull(update.api);
 s.events.touchstart({target:{closest:selector=>selector.includes('header')?{}:null},touches:[{clientX:0,clientY:0}]});
 s.events.touchmove({touches:[{clientX:0,clientY:100}],cancelable:true,preventDefault(){}});
 await s.events.touchend({touches:[]});
 assert.match(update.replaced(),/index.html\?update=/);
 assert.equal(update.loads(),0);
});
test('pull reports a failed install when the new HTML is still unavailable',async()=>{
 const s=updates('1.8.0',{htmlVersion:'1.7.0'});
 await s.done();
 s.c.busy=false;
 assert.equal(await s.api.refresh(),false);
 assert.equal(s.loads(),0);
 assert.equal(s.replaced(),null);
});
