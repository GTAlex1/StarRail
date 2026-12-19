const fs=require("fs"),vm=require("vm"),assert=require("assert");
process.chdir(require("path").join(__dirname,".."));
const window={scrollTo(){}};
const nodes=new Map();
const mk=()=>({innerHTML:"",value:"",textContent:"",addEventListener(){},classList:{add(){},remove(){},toggle(){}},click(){},scrollIntoView(){},focus(){},dataset:{}});
const context={window,document:{querySelector:s=>{if(!nodes.has(s))nodes.set(s,mk());return nodes.get(s)},querySelectorAll:()=>[],getElementById:()=>mk()},localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,clearTimeout(){}};
vm.createContext(context);
for(const f of ["relic-data.js","cone-meta.js","relic-engine.js","build-import.js"])vm.runInContext(fs.readFileSync(f,"utf8"),context);
const {HSRRelics:R,HSRBuildImport:B}=window;
let app=fs.readFileSync("app.js","utf8").replace(/render\(\);\s*\}\)\(\);\s*$/,"window.__app={state,ui,render,showPage,calc,update,targetButton,migrate};render();})();");
vm.runInContext(app,context);
const A=window.__app,state=A.state;
const sample={format:B.FORMAT,character:"ever",stats:{hp:8000,spd:110,cr:70.5,cd:180.2},relics:[
{slot:"Cabeza",setId:"113",level:15,main:{stat:"hpFlat",value:"auto"},substats:{spd:10,cr:6.4,cd:12.9}},
{slot:"Manos",setId:"113",level:15,main:{stat:"atkFlat",value:"auto"},substats:{hpPct:10,cr:6.4}},
{slot:"Cuerpo",setId:"114",level:15,main:{stat:"cd",value:"auto"},substats:{hpPct:10,cr:6.4}},
{slot:"Botas",setId:"114",level:15,main:{stat:"spd",value:"auto"},substats:{hpPct:10,cr:6.4}},
{slot:"Esfera",setId:"308",level:15,main:{stat:"hpPct",value:"auto"},substats:{spd:8,cr:6.4}},
{slot:"Cuerda",setId:"310",level:15,main:{stat:"err",value:"auto"},substats:{hpPct:10,cr:6.4}}
]};
const original=JSON.stringify(state);
const plan=B.parse(JSON.stringify(sample),state,"ever");
const first=B.apply(state,plan);
assert.equal(JSON.stringify(state),original);
assert.equal(first.character.buildMode,"manual");
assert.equal(first.character.setSource,"pieces");
assert.equal(first.sheet.hp,8000);assert.equal(first.sheet.spd,110);
assert.equal(first.counts["113"],2);assert.equal(first.counts["114"],2);
assert.equal(first.counts["308"],1);assert.equal(first.counts["310"],1);
assert.equal(first.equipped.length,6);
assert.equal(JSON.stringify(first.next.characters.sw),JSON.stringify(state.characters.sw));
assert.equal(JSON.stringify(first.next.teams),JSON.stringify(state.teams));
const again=B.apply(first.next,plan);
assert.equal(again.added,0);assert.equal(again.reused,6);assert.equal(again.next.relics.length,6);
const partial={format:B.FORMAT,character:"Larganoche",relics:[{...sample.relics[0],setId:"114"}]};
const p2=B.parse(JSON.stringify(partial),again.next,"ever"),second=B.apply(again.next,p2);
assert.equal(second.equipped.length,6);assert.equal(second.replaced,1);assert.equal(second.next.relics.length,7);
assert.equal(second.next.relics.filter(r=>r.equipped===false).length,1);assert.equal(second.counts["113"],1);assert.equal(second.counts["114"],3);
assert.equal(second.character.buildMode,"manual");
const derived=B.apply(state,plan,"relics");assert.equal(derived.character.buildMode,"relics");assert.equal(derived.character.hp,8000);assert.notEqual(derived.sheet.hp,8000);
const justGear=B.apply(state,B.parse(JSON.stringify({...sample,stats:{}}),state,"ever"));assert.equal(justGear.character.buildMode,"relics");
assert.throws(()=>B.parse(JSON.stringify(sample),state,"sw"),/has seleccionado/);
assert.throws(()=>B.parse(JSON.stringify({...sample,relics:[sample.relics[0],sample.relics[0]]}),state,"ever"),/misma posición/);
assert.throws(()=>B.parse(JSON.stringify({...sample,relics:[{...sample.relics[0],setId:"308"}]}),state,"ever"),/no corresponde/);
assert.throws(()=>B.parse(JSON.stringify({...sample,relics:[{...sample.relics[0],substats:{hpFlat:5}}]}),state,"ever"),/principal también/);
assert.throws(()=>B.parse(JSON.stringify({...sample,relics:[{...sample.relics[0],substats:{spd:2,cd:3,cr:4,hpPct:5,atkPct:6}}]}),state,"ever"),/cuatro substats/);
assert.throws(()=>B.parse(JSON.stringify({...sample,statsContext:"combat"}),state,"ever"),/fuera de combate/);
assert.throws(()=>B.parse(JSON.stringify(state),state,"ever"),/copia de toda la Agenda/);
const exp=B.exportBuild(first.next,"ever");assert.equal(exp.relics.length,6);assert.equal(B.parse(JSON.stringify(exp),first.next,"ever").relics.length,6);
const alias=B.parse("```json\n"+JSON.stringify({...sample,stats:{VEL:"110,5", "Daño CRIT %":"180,2%"},relics:[{...sample.relics[0],setId:R.sets["113"].name}]})+"\n```",state,"ever");assert.equal(alias.stats.spd,110.5);assert.equal(alias.stats.cd,180.2);assert.equal(alias.relics[0].setId,"113");
A.ui.page="personajes";A.ui.char="ever";A.render();
assert(nodes.get("#app").innerHTML.includes('data-action="open-build-import" data-char-id="ever"'));
A.ui.buildImport={target:"ever",preference:"auto",raw:JSON.stringify(sample),preview:plan,error:""};A.render();
const html=nodes.get("#app").innerHTML;assert(html.includes("Vista previa · Evernight"));assert(html.includes('data-action="confirm-build"'));assert(html.includes("2p activo"));assert(html.includes("Sin bonus"));
console.log("Importación: vista previa sin mutación, sets 2+2 e incompletos, importación parcial, validación, reimportación y exportación OK.");
