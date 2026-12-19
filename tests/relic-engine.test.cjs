const fs=require('fs'),vm=require('vm'),assert=require('assert');
process.chdir(require('path').join(__dirname,'..'));
const nodes=new Map();
const mk=()=>({innerHTML:'',textContent:'',value:'',checked:false,addEventListener(){},classList:{add(){},remove(){},toggle(){}},click(){},scrollIntoView(){},dataset:{}});
const document={querySelector:s=>{if(!nodes.has(s))nodes.set(s,mk());return nodes.get(s)},querySelectorAll:s=>[],getElementById:s=>mk()};
let data={};
const window={scrollTo(){},confirm(){return true}};
const ctx={window,document,localStorage:{getItem:k=>data[k],setItem:(k,v)=>data[k]=v},console,setTimeout:()=>0,clearTimeout(){}};
vm.createContext(ctx);
for(const f of ['relic-data.js','cone-meta.js','relic-engine.js','build-import.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const R=ctx.window.HSRRelics, n=x=>Math.round(x*100)/100;
assert.equal(Object.keys(R.sets).length,64);
assert(Object.values(R.sets).every(s=>s.rules.length>0&&s.rules.some(r=>r.t===2)));
assert.equal(n(R.mainValue('Botas','spd',15)),25.03);
const p=(id,slot,setId,mainKey,mainValue,subs={})=>({id,owner:'a',slot,setId,mainKey,mainValue,level:15,subs,equipped:true});
const a={id:'a',name:'Test',asset:'1506',baseSPD:110,calcBaseSPD:110,baseHp:1000,baseAtk:500,baseDef:400,coneHp:500,coneAtk:500,coneDef:200,buildMode:'relics',autoTraces:false,baseExtras:{},path:'Exultación'};
const b={...a,id:'b',asset:'1502',calcBaseSPD:101};
const state={relics:[p('1','Cabeza','114','hpFlat',700,{spd:10}),p('2','Manos','114','atkFlat',350),p('3','Cuerpo','130','defPct',54,{spd:5}),p('4','Botas','130','spd',25,{defPct:10}),p('5','Esfera','329','defPct',54),p('6','Cuerda','329','err',19.4)],config:{relicConditions:{}}};
let sheet=R.sheet(state,a);
assert.equal(n(sheet.spd),169.8);
assert.equal(n(sheet.def),1308);
assert.equal(n(sheet.hp),2200);
assert.equal(n(sheet.err),119.4);
assert.equal(R.counts(state,a)['114'],2);
assert.equal(R.counts(state,a)['130'],2);
assert.equal(R.counts(state,a)['329'],2);
let sim=R.compute(state,[a,b]);sim.finish({a:45,b:10});assert.equal(sim.stats.a.entryAdvance,40);
state.relics[2].setId='114';state.relics[3].setId='114';state.config.relicConditions.a={'114-1':true};sim=R.compute(state,[a,b]);assert.equal(n(sim.stats.a.spd),176.4);assert.equal(n(sim.stats.b.spd),113.12);
const manual={...a,buildMode:'manual',set4:'114',planar:'329',spd:170,def:400,hp:1000,atk:800,cr:50,cd:100};
sim=R.compute(state,[manual,b]);assert.equal(sim.sheets.a.spd,170);assert.equal(n(sim.stats.a.spd),183.2);
const sw={...manual,id:'a',set4:'129',planar:'325'};state.config.relicConditions.a={'129-2':50};sim=R.compute(state,[sw]);sim.finish({a:80});assert.equal(sim.stats.a.ignoreElation,20);assert.equal(sim.stats.a.cd,132);
assert.equal(Object.keys(R.cones).length,172);
assert(Object.values(R.cones).every(c=>c.id&&c.icon&&c.preview&&c.desc&&c.params.length===5));
assert.equal(R.resolveConeId({coneName:'Champigaga'}),'21064');
const champ={...a,coneId:'21064',coneS:5,coneAutoStats:true};
assert.equal(R.sheet({relics:[],config:{}},champ).elation,20);
assert.equal(R.sheet({relics:[],config:{}},{...champ,path:'Armonía'}).elation,0);
assert.equal(R.sheet({relics:[],config:{}},{...champ,coneAutoStats:false}).elation,0);
console.log('Engine: stat aggregation, 2+2 split, group buffs, no double count, Elation thresholds passed.');
// exercise all sets and every page to detect exceptions
for(const [id,set] of Object.entries(R.sets)){const ch={...manual,set4:set.planar?'':id,planar:set.planar?id:'',manualStats:{res:100,ehr:100,break:300,elation:100},spd:200,def:5000,cd:180,hp:8000,atk:4000,cr:80};const settings={};for(const rule of set.rules){if(rule.input){const i=rule.input;settings[rule.id]=i.kind==='check'?true:i.kind==='number'?i.max:i.kind==='multi'?['b']:i.kind==='ally'?'b':{a:2,b:2}}}const t={relics:[],config:{relicConditions:{a:settings}}};let r=R.compute(t,[ch,b]);r.finish({a:100,b:100});for(const x of Object.values(r.stats))for(const v of Object.values(x))assert(Number.isFinite(v),id)}
console.log('All 64 set rules evaluated without nonfinite values.');
let app=fs.readFileSync('app.js','utf8');app=app.replace(/render\(\);\s*\}\)\(\);\s*$/, 'window.__app={state,ui,render,showPage,calc,update,targetButton,migrate};render();})();');
vm.runInContext(app,ctx);
const A=ctx.window.__app;
for(const page of ['inicio','equipos','personajes','simulador','reliquias','objetivos','tiradas','fuentes']){A.showPage(page);assert(nodes.get('#app').innerHTML.includes('<h1>'));console.log('Rendered',page,nodes.get('#app').innerHTML.length)}
A.ui.relicFilter='sw';A.ui.showRelicForm=true;A.ui.page='reliquias';A.render();assert(nodes.get('#app').innerHTML.includes('id="rmainKey"'));
A.state.characters.sw.buildMode='relics';A.ui.page='personajes';A.render();assert(nodes.get('#app').innerHTML.includes('Bonificaciones adicionales'));
A.state.relics.push({id:'test',owner:'sw',setId:'114',slot:'Cabeza',level:15,mainKey:'hpFlat',subs:{spd:10}});A.ui.page='simulador';A.render();assert(nodes.get('#app').innerHTML.includes('Pasivas de reliquias'));
A.ui.page='personajes';A.ui.char='sw';A.ui.conePicker='sw';A.ui.coneQuery='Champigaga';A.render();assert(nodes.get('#app').innerHTML.includes('1 de 172 conos'));assert(nodes.get('#app').innerHTML.includes('Batalla campal'));assert(nodes.get('#app').innerHTML.includes('data-action="toggle-cones" data-char-id="sw"'));assert(nodes.get('#app').innerHTML.includes('image/light_cone_preview/21064.png'));
console.log('UI render, cone catalog and storage passed.');


