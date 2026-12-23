const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ui=fs.readFileSync(__dirname+'/../ui.js','utf8'),css=fs.readFileSync(__dirname+'/../ui.css','utf8'),html=fs.readFileSync(__dirname+'/../index.html','utf8');
test('selection follows all five tabs, category details, and settings',()=>{
 const buttons=Array.from({length:5},()=>({setAttribute(k,v){this[k]=v}})), style={setProperty(k,v){this[k]=v}},settings={hidden:true};
 const c={bar:{style,querySelectorAll:s=>{assert.equal(s,'button');return buttons}},settings,page:0};
 vm.createContext(c);vm.runInContext(ui.slice(ui.indexOf('function highlight(){'),ui.indexOf("$('.profile-panel').insertAdjacentHTML")),c);
 for(let i=0;i<6;i++){c.page=i;c.highlight();let a=i===5?1:i;assert.equal(style['--nav-active-index'],String(a));assert.deepEqual(buttons.map(b=>b['aria-pressed']),buttons.map((_,j)=>String(j===a)))}
 settings.hidden=false;c.highlight();assert.equal(style['--nav-active-index'],'4');settings.hidden=true;c.highlight();assert.equal(style['--nav-active-index'],'1');
});
test('manual theme, follow system, system updates and unavailable storage',()=>{
 let stored=new Map([['mypet-dark','1']]),night=false;const toggle={addEventListener(n,f){this.change=f}},system={addEventListener(n,f){this.change=f}},mode={},root={dataset:{}},media={matches:false,addEventListener(n,f){this.change=f}};
 const c={$:s=>s==='#theme-toggle'?toggle:s==='#theme-system'?system:mode,document:{body:{classList:{toggle(k,v){night=v},contains(){return night}}},documentElement:root},matchMedia:()=>media,localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)}};
 vm.createContext(c);vm.runInContext(ui.slice(ui.indexOf('function theme(dark){'),ui.indexOf('const names=')),c);
 assert.equal(root.dataset.theme,'dark');assert.equal(night,true);assert.equal(toggle.checked,false);assert.equal(mode.textContent,'Dark');
 toggle.checked=true;toggle.change();assert.equal(root.dataset.theme,'light');assert.equal(stored.get('mypet-dark'),'0');assert.equal(mode.textContent,'Light');
 system.checked=true;system.change();assert.equal(stored.get('mypet-follow-system'),'1');assert.equal(root.dataset.theme,'light');
 media.matches=true;media.change();assert.equal(root.dataset.theme,'dark');
 system.checked=false;system.change();assert.equal(stored.get('mypet-dark'),'1');assert.equal(stored.get('mypet-follow-system'),'0');
 media.matches=false;media.change();assert.equal(root.dataset.theme,'dark');
 system.checked=true;system.change();toggle.checked=false;toggle.change();assert.equal(system.checked,false);assert.equal(stored.get('mypet-follow-system'),'0');
 c.localStorage.getItem=()=>{throw Error('blocked')};assert.equal(c.storedTheme(),false);
 c.localStorage.setItem=()=>{throw Error('blocked')};toggle.checked=true;assert.doesNotThrow(()=>toggle.change());assert.equal(root.dataset.theme,'light');
});
test('system theme text stays on one row with a fixed-width checkbox',()=>{
 assert.match(html,/<label class="setting-row system-theme-row">\s*<span>Urmează tema sistemului<\/span>\s*<input id="theme-system" type="checkbox">/);
 assert.match(css,/system-theme-row span\{white-space:nowrap/);
 assert.match(css,/#theme-system\{[^}]*width:20px;[^}]*flex:0 0 20px/);
});
test('approved controls, fixed round bar, synchronized release',()=>{
 const template=html.match(/<template id="themeSwitchTemplate">([\s\S]*?)<\/template>/)[1];
 assert.equal((template.match(/<i style=/g)||[]).length,75);
 assert.equal((html.match(/id="theme-toggle"/g)||[]).length,1);
 assert.match(ui,/preferences\.insertBefore\(themeSwitch/);assert.match(css,/#bottomNav\s*\{[\s\S]*?--nav-slots:5/);assert.match(css,/#bottomNav \.bottom-nav-selection\{z-index:0;border-radius:999px/);assert.match(css,/prefers-reduced-motion:reduce/);
 const v=JSON.parse(fs.readFileSync(__dirname+'/../version.json','utf8')).version;
 assert.match(html,new RegExp('content="'+v+'"'));assert.ok(fs.readFileSync(__dirname+'/../sw.js','utf8').includes('enzo-shell-v'+v));
 assert.ok(!html.includes('Date demonstrative'));
});

test('satin navigation uses a single translucent color for each theme and its selection',()=>{
 assert.doesNotMatch(css,/--nav-(?:glass|selection):\s*linear-gradient/);
 assert.equal((css.match(/--nav-glass:rgba\(/g)||[]).length,2);
 assert.equal((css.match(/--nav-selection:rgba\(/g)||[]).length,2);
 assert.match(css,/backdrop-filter:blur\(28px\) saturate\(135%\)/);
});

