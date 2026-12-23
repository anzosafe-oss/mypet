const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ui=fs.readFileSync(__dirname+'/../ui.js','utf8'),css=fs.readFileSync(__dirname+'/../ui.css','utf8'),html=fs.readFileSync(__dirname+'/../index.html','utf8');
test('selection follows all five tabs, category details, and settings',()=>{
 const buttons=Array.from({length:5},()=>({setAttribute(k,v){this[k]=v}})), style={setProperty(k,v){this[k]=v}},settings={hidden:true};
 const c={bar:{style,querySelectorAll:s=>{assert.equal(s,'button');return buttons}},settings,page:0};
 vm.createContext(c);vm.runInContext(ui.slice(ui.indexOf('function highlight(){'),ui.indexOf("$('.profile-panel').insertAdjacentHTML")),c);
 for(let i=0;i<6;i++){c.page=i;c.highlight();let a=i===5?1:i;assert.equal(style['--nav-active-index'],String(a));assert.deepEqual(buttons.map(b=>b['aria-pressed']),buttons.map((_,j)=>String(j===a)))}
 settings.hidden=false;c.highlight();assert.equal(style['--nav-active-index'],'4');settings.hidden=true;c.highlight();assert.equal(style['--nav-active-index'],'1');
});
test('existing theme preference, toggle in both directions and unavailable storage',()=>{
 let stored='1',night=false;const toggle={addEventListener(n,f){this.change=f}},mode={},root={dataset:{}};
 const c={$:s=>s==='#theme-toggle'?toggle:mode,document:{body:{classList:{toggle(k,v){night=v}}},documentElement:root},localStorage:{getItem:k=>stored,setItem:(k,v)=>stored=v}};
 vm.createContext(c);vm.runInContext(ui.slice(ui.indexOf('function theme(dark){'),ui.indexOf('const names=')),c);
 assert.equal(root.dataset.theme,'dark');assert.equal(night,true);assert.equal(toggle.checked,false);assert.equal(mode.textContent,'Dark');
 toggle.checked=true;toggle.change();assert.equal(root.dataset.theme,'light');assert.equal(stored,'0');assert.equal(mode.textContent,'Light');
 toggle.checked=false;toggle.change();assert.equal(stored,'1');
 c.localStorage.getItem=()=>{throw Error('blocked')};assert.equal(c.storedTheme(),false);
 c.localStorage.setItem=()=>{throw Error('blocked')};toggle.checked=true;assert.doesNotThrow(()=>toggle.change());assert.equal(root.dataset.theme,'light');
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
