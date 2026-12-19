/* Intercambio de builds por personaje. No ejecuta código ni sobrescribe la Agenda. */
(function(G){
"use strict";
const R=G.HSRRelics,FORMAT="hsr-build-v1",MAX_JSON=131072;
const core=["hp","atk","def","spd","cr","cd"],statKeys=core.concat(R.manualKeys);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const clone=x=>JSON.parse(JSON.stringify(x));
const norm=x=>R.normalizeName(String(x??"")).replace(/[_.\-]/g," ").replace(/\s+/g," ").trim();
const slotsAliases={head:"Cabeza",hands:"Manos",body:"Cuerpo",chest:"Cuerpo",pechera:"Cuerpo",feet:"Botas",boots:"Botas",sphere:"Esfera",orb:"Esfera",rope:"Cuerda","orbe":"Esfera","cuerda de union":"Cuerda"};
const statAliases={pv:"hp",vida:"hp",hp:"hp",atq:"atk",ataque:"atk",atk:"atk",defensa:"def",def:"def",velocidad:"spd",vel:"spd",speed:"spd","prob crit":"cr","probabilidad critica":"cr","prob crit %":"cr","crit rate":"cr",critrate:"cr","dano crit":"cd","dano critico":"cd","dano crit %":"cd","crit dmg":"cd",critdmg:"cd","efecto de ruptura":"break","efecto ruptura":"break","break effect":"break","recarga de energia":"err","recuperacion de energia":"err","energy regeneration rate":"err","acierto de efecto":"ehr","effect hit rate":"ehr","res a efecto":"res","resistencia a efecto":"res","effect res":"res","bonificacion de curacion":"heal","curacion realizada":"heal","curacion":"heal","outgoing healing":"heal","exultacion":"elation","pv plano":"hpFlat","pv planos":"hpFlat","vida plana":"hpFlat","atq plano":"atkFlat","def plana":"defFlat","defensa plana":"defFlat","pv%":"hpPct","vida%":"hpPct","atq%":"atkPct","ataque%":"atkPct","def%":"defPct","defensa%":"defPct","hp%":"hpPct","atk%":"atkPct","dano fisico":"Physical","dano de fuego":"Fire","dano de hielo":"Ice","dano de rayo":"Thunder","dano de viento":"Wind","dano cuantico":"Quantum","dano imaginario":"Imaginary"};
function fail(msg){throw Error(msg)}
function slotOf(v){return R.slots.find(s=>norm(s)===norm(v))||slotsAliases[norm(v)]}
function statOf(v,allowed){const key=String(v??"").trim(),k=allowed.find(x=>x.toLowerCase()===key.toLowerCase()||norm(R.labels[x])===norm(key));if(k)return k;let a=statAliases[norm(key)]||statAliases[norm(key).replace(/ %$/,"%")];if(!a)a=statAliases[norm(key).replace(/\s*%$/,"")];if(a&&allowed.includes(a))return a;return null}
function val(v,label){let n=v;if(typeof v==="string"){let t=v.trim().replace(/\s*%$/,"").replace(/^\+/,"");if(!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(t))fail(label+": valor numérico inválido");n=Number(t.replace(",","."))}if(typeof n!=="number"||!Number.isFinite(n)||n<0||n>10000000)fail(label+": debe ser un número no negativo");return n}
function integer(v,min,max,label){const n=val(v,label);if(!Number.isInteger(n)||n<min||n>max)fail(label+": debe estar entre "+min+" y "+max);return n}
function getSet(v,slot,warnings){if(v===null||v===""){warnings.push(slot+": conjunto desconocido; no contará para sus pasivas hasta editarlo.");return ""}let id=String(v??"");if(!R.sets[id]){const same=Object.values(R.sets).filter(s=>norm(s.name)===norm(v));if(same.length===1)id=same[0].id}if(!R.sets[id])fail(slot+": conjunto no reconocido («"+id+"»). Usa el ID o el nombre del catálogo; null si no se ve.");if(R.sets[id].planar!==(R.slots.indexOf(slot)>=4))fail(slot+": el conjunto "+R.sets[id].name+" no corresponde a esta posición.");return id}
function getCharacter(s,value){if(value==null||value==="")return "";let key=String(value),chars=Object.values(s.characters);if(own(s.characters,key))return key;let exact=chars.filter(c=>norm(c.name)===norm(key)||String(c.asset)===key);if(exact.length===1)return exact[0].id;let partial=chars.filter(c=>norm(key).length>=4&&norm(c.name).includes(norm(key)));if(partial.length===1)return partial[0].id;fail("Personaje no reconocido: "+key+". Usa el ID de la plantilla del personaje.")}
function readStats(data,allowed,label){if(!obj(data))fail(label+": debe ser un objeto JSON");const out={};for(const [raw,v] of Object.entries(data)){if(v===null)continue;const key=statOf(raw,allowed);if(!key)fail(label+": estadística desconocida («"+raw+"»)");if(own(out,key))fail(label+": estadística repetida ("+R.labels[key]+")");out[key]=val(v,label+" · "+R.labels[key]);}return out}
function readPiece(p,warnings){
if(!obj(p))fail("Cada reliquia debe ser un objeto.");
const slot=slotOf(p.slot??p.posicion??p.position);if(!slot)fail("Posición de reliquia desconocida: "+String(p.slot??p.posicion??p.position));
const rawSet=own(p,"setId")?p.setId:own(p,"set")?p.set:own(p,"setName")?p.setName:undefined;
if(rawSet===undefined)fail(slot+": falta setId (nombre o ID de conjunto). Usa null si no se ve.");
const setId=getSet(rawSet,slot,warnings),level=integer(p.level??p.nivel,0,15,slot+" · nivel");
let main= p.main??p.mainStat;
if(!obj(main)&&p.mainKey)main={stat:p.mainKey,value:p.mainValue};
if(!obj(main))fail(slot+": falta main (stat y value).");
const options=R.mainOptions(slot);
let key=statOf(main.stat??main.key,options);
if(!key)fail(slot+": stat principal no válido («"+String(main.stat??main.key)+"»).");
let v=main.value;
if(v===undefined||v===null||v==="auto"||v===""){v="";warnings.push(slot+": principal calculado con tabla de reliquia de 5★ y nivel +"+level+".")}else v=val(v,slot+" · principal");
const rawSubs=p.substats??p.subs;
if(!obj(rawSubs))fail(slot+": falta substats. Incluye únicamente los substats visibles; usa {} solo si no tiene ninguno.");
const sub=readStats(rawSubs,R.subKeys,slot+" · substats");for(const k of Object.keys(sub)){if(sub[k]===0)delete sub[k];else if(k===key)fail(slot+": el atributo principal también aparece como substat.");}
if(Object.keys(sub).length>4)fail(slot+": una reliquia solo admite hasta cuatro substats.");
return {slot,setId,setName:R.sets[setId]?.name||"Sin set",level,mainKey:key,mainValue:v,main:R.labels[key],subs:sub,notes:typeof p.notes==="string"?p.notes.slice(0,1000):"",equipped:true}
}
function parse(text,s,target){
if(typeof text!=="string")fail("Pega un JSON de build.");let raw=text.trim().replace(/^\uFEFF/,"");if(raw.length>MAX_JSON)fail("El JSON supera 128 KB.");const fenced=raw.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);if(fenced)raw=fenced[1].trim();let data;try{data=JSON.parse(raw)}catch(e){fail("JSON inválido. Comprueba comas, llaves y comillas.")}
if(!obj(data))fail("El JSON debe ser un objeto de build, no una copia global de la Agenda.");
if(data.characters||data.teams||data.buffs)fail("Este archivo parece una copia de toda la Agenda. Usa Importar JSON global para restaurarla.");
if(data.format&&data.format!==FORMAT)fail("Formato no compatible: "+data.format+". Se admite "+FORMAT+".");
const claimed=getCharacter(s,data.character??data.characterId),id=target||claimed;
if(!id||!own(s.characters,id))fail("Selecciona el personaje al que pertenece esta build.");
if(claimed&&claimed!==id)fail("El JSON es de "+s.characters[claimed].name+", pero has seleccionado "+s.characters[id].name+". Cambia el personaje antes de importar.");
const warnings=[],stats=readStats(data.stats??data.sheet??{},statKeys,"Estadísticas de ficha");
if(Object.keys(stats).length&&data.statsContext&&data.statsContext!=="sheet")fail("Importa las estadísticas fuera de combate, no las estadísticas con buffs.");
let pieces=data.relics??data.pieces??[];if(!Array.isArray(pieces))fail("relics debe ser una lista.");if(pieces.length>6)fail("La build admite como máximo seis posiciones.");
const relics=pieces.map(p=>readPiece(p,warnings));if(new Set(relics.map(p=>p.slot)).size!==relics.length)fail("Hay dos piezas para la misma posición. Elige solo una por slot.");
let cone;
if(own(data,"cone")){
if(data.cone===null)cone=null;
else{if(!obj(data.cone))fail("cone debe ser un objeto con id y superimposition, o null.");
const cid=R.resolveConeId({coneId:String(data.cone.id??data.cone.coneId??""),coneName:data.cone.name??""});
if(!cid)fail("No se reconoce el cono indicado.");cone={id:cid};
const rank=data.cone.superimposition??data.cone.rank??data.cone.s;
if(rank!=null)cone.superimposition=integer(rank,1,5,"Superposición");if(typeof data.cone.autoStats==="boolean")cone.autoStats=data.cone.autoStats;
if(R.conePaths[R.cones[cid].path]!==s.characters[id].path)warnings.push("El cono no coincide con la Vía: sus atributos base sí, su pasiva no.");
}}
const eidolon=data.eidolon==null?undefined:integer(data.eidolon,0,6,"Eidolón");
if(!relics.length&&!Object.keys(stats).length&&cone===undefined&&eidolon===undefined)fail("El JSON no contiene ninguna estadística, pieza, cono o eidolón que importar.");
if(data.mode!==undefined&&!["relics","manual"].includes(data.mode))fail("mode debe ser manual o relics.");
if(Object.keys(stats).length&&core.some(k=>!own(stats,k)))warnings.push("Ficha parcial: las estadísticas no incluidas conservan su valor anterior.");
if(relics.length&&relics.length!==6)warnings.push("Importación parcial: las posiciones que no aparezcan en el JSON conservan su pieza actual.");
return {id,stats,relics,cone,eidolon,mode:data.mode,warnings};
}
function signature(p){const v=R.pieceStats(p);return JSON.stringify([p.slot,String(p.setId||""),p.level,p.mainKey,Object.keys(v).filter(k=>v[k]).sort().map(k=>[k,v[k]])])}
function apply(s,plan,preference="auto"){
const next=clone(s),c=next.characters[plan.id];if(!c)fail("El personaje ya no existe.");
let replaced=0,added=0,reused=0;
for(const piece of plan.relics){
const eq=R.equipped(next,c.id).find(x=>x.slot===piece.slot),same=next.relics.find(x=>x.owner===c.id&&signature(x)===signature(piece));
if(eq&&(!same||eq.id!==same.id))replaced++;
next.relics.filter(x=>x.owner===c.id&&x.slot===piece.slot).forEach(x=>x.equipped=false);
if(same){Object.assign(same,piece,{owner:c.id,notes:piece.notes||same.notes||"",equipped:true});reused++}
else{let id="import-"+c.id+"-"+Date.now()+"-"+next.relics.length;while(next.relics.some(r=>r.id===id))id+="x";next.relics.push({...piece,id,owner:c.id});added++}
}
for(const [k,v] of Object.entries(plan.stats)){if(core.includes(k))c[k]=v;else{c.manualStats=c.manualStats||{};c.manualStats[k]=v}}
if(plan.eidolon!==undefined)c.e=plan.eidolon;
if(plan.cone===null){c.coneId="";c.coneName="Sin registrar";c.coneAutoStats=false;delete c.coneHp;delete c.coneAtk;delete c.coneDef}
else if(plan.cone){if(R.resolveConeId(c)!==plan.cone.id){delete c.coneHp;delete c.coneAtk;delete c.coneDef;c.coneS=1}c.coneId=plan.cone.id;c.coneName=R.cones[plan.cone.id].name;if(plan.cone.superimposition!==undefined)c.coneS=plan.cone.superimposition;if(plan.cone.autoStats!==undefined)c.coneAutoStats=plan.cone.autoStats}
if(plan.relics.length)c.setSource="pieces";
if(preference==="manual"||preference==="relics")c.buildMode=preference;
else if(plan.mode)c.buildMode=plan.mode;
else if(Object.keys(plan.stats).length)c.buildMode="manual";
else if(plan.relics.length===6)c.buildMode="relics";
if(c.buildMode==="relics")c.setSource="pieces";
// Las sobreescrituras de escenarios son independientes. No deben ocultar los stats recién importados.
if(Object.keys(plan.stats).length||plan.relics.length||plan.cone!==undefined||plan.eidolon!==undefined){delete next.config?.speedOverrides?.[c.id];delete next.config?.defOverrides?.[c.id]}
const equipped=R.equipped(next,c.id),warnings=plan.warnings.slice();
if(c.buildMode==="relics"&&equipped.length<6)warnings.push("Solo hay "+equipped.length+"/6 piezas equipadas: el total calculado está incompleto.");
if(c.buildMode==="manual"&&!Object.keys(plan.stats).length&&plan.relics.length)warnings.push("Modo ficha manual: los atributos permanentes de las piezas no se suman otra vez. Cambia a modo calculado si quieres recalcularlos.");
if(c.buildMode==="relics"&&Object.keys(plan.stats).length)warnings.push("La ficha de captura se guarda como referencia manual, pero el simulador utilizará las estadísticas calculadas.");
return {next,character:c,replaced,added,reused,equipped,counts:R.counts(next,c),sheet:R.sheet(next,c),warnings};
}
function exportBuild(s,id){
const c=s.characters[id];if(!c)fail("Personaje no disponible.");let data={format:FORMAT,character:id,mode:c.buildMode||"manual",eidolon:c.e??0};
if(c.buildMode!=="relics"){data.stats={};for(const k of core)if(c[k]!=null)data.stats[k]=c[k];for(const k of R.manualKeys)if(c.manualStats?.[k]!=null)data.stats[k]=c.manualStats[k]}
let cid=R.resolveConeId(c);if(cid)data.cone={id:cid,superimposition:R.coneRank(c),autoStats:!!c.coneAutoStats};
data.relics=R.equipped(s,id).filter(p=>p.mainKey&&R.mainOptions(p.slot).includes(p.mainKey)).map(p=>({slot:p.slot,setId:p.setId||null,level:p.level,main:{stat:p.mainKey,value:p.mainValue===""||p.mainValue==null?"auto":p.mainValue},substats:p.subs||{},...(p.notes?{notes:p.notes}:{})}));
return data
}
function template(id){return {format:FORMAT,character:id,stats:{},relics:[]}}
G.HSRBuildImport={FORMAT,parse,apply,exportBuild,template,statKeys};
})(typeof window==="undefined"?globalThis:window);
