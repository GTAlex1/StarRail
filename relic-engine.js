/* Motor de reliquias: instantánea de combate, no simulación temporal. */
(function(G){
"use strict";
const D=G.HSR_RELIC_DATA, N=D.names;
const labels={hp:"PV",atk:"ATQ",def:"DEF",spd:"VEL",hpFlat:"PV planos",atkFlat:"ATQ plano",defFlat:"DEF plana",hpPct:"PV %",atkPct:"ATQ %",defPct:"DEF %",spdPct:"VEL %",cr:"Prob. CRIT %",cd:"Daño CRIT %",ehr:"Acierto de efecto %",res:"RES a efecto %",break:"Ruptura %",err:"Recarga de energía %",heal:"Curación %",elation:"Exultación %",Physical:"Daño Físico %",Fire:"Daño Fuego %",Ice:"Daño Hielo %",Thunder:"Daño Rayo %",Wind:"Daño Viento %",Quantum:"Daño Cuántico %",Imaginary:"Daño Imaginario %",dmg:"Daño general %",dmgBasic:"Daño básico %",dmgSkill:"Daño habilidad %",dmgUlt:"Daño definitiva %",dmgFua:"Daño adicional %",dmgDot:"Daño DoT %",dmgVsDebuff:"Daño vs. debuff %",dmgNextSkill:"Daño siguiente habilidad %",dmgNextFire:"Daño siguiente ataque de Fuego %",ignore:"Ignorar DEF %",ignoreElation:"Ignorar DEF (Exultación) %",ignoreBreak:"Ignorar DEF (Ruptura) %",ignoreSuper:"Ignorar DEF (Ultrarruptura) %",shield:"Escudo otorgado %",reduction:"Reducción de daño %",advance:"Adelanto de acción %",entryAdvance:"Adelanto inicial %",energyGain:"Energía recuperada (evento)",spGain:"PH iniciales",healSelf:"Curación propia (% PV máx.)",healTaken:"Curación recibida %",memoCd:"Daño CRIT mnemoduende %",memoIgnoreElation:"Ignorar DEF Exultación (mnemoduende) %",memoCr:"Prob. CRIT mnemoduende %",memoHp:"PV mnemoduende %",memoDmg:"Daño mnemoduende %",memoHeal:"Curación mnemoduende %"};
const props={SpeedAddedRatio:"spdPct",AllDamageTypeAddedRatio:"dmg",HealTakenRatio:"healTaken",HPDelta:"hpFlat",AttackDelta:"atkFlat",DefenceDelta:"defFlat",HPAddedRatio:"hpPct",AttackAddedRatio:"atkPct",DefenceAddedRatio:"defPct",SpeedDelta:"spd",CriticalChanceBase:"cr",CriticalDamageBase:"cd",HealRatioBase:"heal",StatusProbabilityBase:"ehr",StatusResistanceBase:"res",ElationDamageAddedRatioBase:"elation",BreakDamageAddedRatioBase:"break",SPRatioBase:"err",PhysicalAddedRatio:"Physical",FireAddedRatio:"Fire",IceAddedRatio:"Ice",ThunderAddedRatio:"Thunder",WindAddedRatio:"Wind",QuantumAddedRatio:"Quantum",ImaginaryAddedRatio:"Imaginary"};
const subKeys=["hpFlat","atkFlat","defFlat","hpPct","atkPct","defPct","spd","cr","cd","ehr","res","break"];
const sheetKeys=new Set(["hp","atk","def","spd","hpPct","atkPct","defPct","spdPct","hpFlat","atkFlat","defFlat","cr","cd","ehr","res","break","err","heal","elation","Physical","Fire","Ice","Thunder","Wind","Quantum","Imaginary"]);
const extraKeys=["hpPct","atkPct","defPct","hpFlat","atkFlat","defFlat","spdPct","spd","cr","cd","ehr","res","break","err","heal","elation","Physical","Fire","Ice","Thunder","Wind","Quantum","Imaginary"];
const manualKeys=["ehr","res","break","err","heal","elation","Physical","Fire","Ice","Thunder","Wind","Quantum","Imaginary"];
const slots=["Cabeza","Manos","Cuerpo","Botas","Esfera","Cuerda"];
const sets=Object.fromEntries(Object.entries(N).map(([id,name])=>[id,{id,name,planar:+id>=300,rules:[]}]));
const n=v=>Number.isFinite(+v)?+v:0;
const E=(key,value,target="self",unique="")=>({key,value,target,unique});
const S=(id,t,label,effects,fn)=>R(id,t,label,"sheet",effects,null,fn);
const A=(id,t,label,effects,fn)=>R(id,t,label,"auto",effects,null,fn);
const B=(id,t,label,effects,input,fn)=>R(id,t,label,"event",effects,input,fn);
const T=(id,t,label,effects,fn)=>R(id,t,label,"threshold",effects,null,fn);
const L=(id,t,label,effects,fn)=>R(id,t,label,"late",effects,null,fn);
const P=(id,t,label,effects,fn)=>R(id,t,label,"pre",effects,null,fn);
function R(id,t,label,phase,effects,input,fn){const set=sets[id];set.rules.push({id:id+"-"+set.rules.length,t,label,phase,effects,input,fn})}
const check=label=>({kind:"check",label}), count=(label,max,min=0)=>({kind:"number",label,max,min}), ally=label=>({kind:"ally",label});
const atk=x=>E("atkPct",x), crit=x=>E("cr",x), cd=x=>E("cd",x), spd=x=>E("spdPct",x), br=x=>E("break",x), dmg=x=>E("dmg",x);
const on=x=>!!x.v, times=(x,max)=>Math.max(0,Math.min(max,n(x.v)));
const at=(key,min)=>x=>x.s[key]>=min;
const scale=(key,per,max,target)=>x=>[E(key,per*times(x,max),target)];
const all=(key,val,unique="")=>E(key,val,"all",unique);
const own=(key,val)=>[E(key,val)];
S(101,2,"Curación +10%",own("heal",10));B(101,4,"Al entrar: +1 PH", [E("spGain",1,"team")],check("Entrada en combate"));
S(102,2,"ATQ +12%",[atk(12)]);S(102,4,"VEL +6% y básico +10%",[spd(6),E("dmgBasic",10)]);
S(103,2,"DEF +15%",own("defPct",15));S(103,4,"Escudos +20%",own("shield",20));
S(104,2,"Hielo +10%",own("Ice",10));B(104,4,"Tras definitiva: Daño CRIT +25% (2 turnos)",[cd(25)],check("Definitiva activa"));
S(105,2,"Físico +10%",own("Physical",10));B(105,4,"ATQ +5% por acumulación (máx. 5)",scale("atkPct",5,5),count("Acumulaciones de ataque/golpe recibido",5));
S(106,2,"Daño recibido −8%",own("reduction",8));B(106,4,"Inicio del turno con PV ≤50%: cura 8% y +5 energía",[E("healSelf",8),E("energyGain",5)],check("Inicio de turno con PV ≤50%"));
S(107,2,"Fuego +10%",own("Fire",10));S(107,4,"Habilidad +12%",own("dmgSkill",12));B(107,4,"Tras definitiva: siguiente daño de Fuego +12%",own("dmgNextFire",12),check("Siguiente ataque de Fuego"));
S(108,2,"Cuántico +10%",own("Quantum",10));A(108,4,"Ignora 10% DEF",own("ignore",10));B(108,4,"Con debilidad Cuántica: ignora otro 10%",own("ignore",10),check("Enemigo débil a Cuántico"));
S(109,2,"Rayo +10%",own("Thunder",10));B(109,4,"Tras habilidad: ATQ +20% (1 turno)",[atk(20)],check("Habilidad activa"));
S(110,2,"Viento +10%",own("Wind",10));B(110,4,"Tras definitiva: adelanto de 25%",own("advance",25),check("Evento de definitiva"));
S(111,2,"Ruptura +16%",[br(16)]);S(111,4,"Ruptura +16% adicional",[br(16)]);B(111,4,"Al romper: +3 energía",own("energyGain",3),check("Ruptura realizada"));
S(112,2,"Imaginario +10%",own("Imaginary",10));B(112,4,"Contra objetivo con debuffs: Prob. CRIT +10%",[crit(10)],check("Objetivo con debuff"));B(112,4,"Contra objetivo en Prisión: Daño CRIT +20%",[cd(20)],check("Objetivo en Prisión"));
S(113,2,"PV +12%",own("hpPct",12));B(113,4,"Prob. CRIT +8% por acumulación (máx. 2)",scale("cr",8,2),count("Acumulaciones por pérdida de PV",2));
S(114,2,"VEL +6%",[spd(6)]);B(114,4,"Definitiva sobre aliado: VEL grupal +12% (1 turno; no acumulable)",[all("spdPct",12,"mess")],check("Buff del Mensajero activo"));
S(115,2,"Ataque adicional +20%",own("dmgFua",20));B(115,4,"ATQ +6% por impacto adicional (máx. 8)",scale("atkPct",6,8),count("Acumulaciones vigentes",8));
S(116,2,"ATQ +12%",[atk(12)]);B(116,4,"Ignora 6% DEF por DoT (máx. 3)",scale("ignore",6,3),count("DoT en el enemigo",3));
A(117,2,"Daño +12% contra debuffs",own("dmgVsDebuff",12));S(117,4,"Prob. CRIT +4%",[crit(4)]);B(117,4,"Daño CRIT +8/12% contra 2/3 debuffs",x=>[cd(n(x.v)>=3?12:n(x.v)>=2?8:0)],count("Debuffs en el enemigo",3));B(117,4,"Al aplicar debuff: duplica los efectos CRIT del 4p durante 1 turno",x=>[crit(4),cd(n(x.ctx["117-2"])>=3?12:n(x.ctx["117-2"])>=2?8:0)],check("Debuff aplicado por el portador"));
S(118,2,"Ruptura +16%",[br(16)]);B(118,4,"Definitiva sobre aliado: Ruptura grupal +30% (2 turnos; no acumulable)",[all("break",30,"watch")],check("Buff del Relojero activo"));
S(119,2,"Ruptura +16%",[br(16)]);T(119,4,"≥150% Ruptura: ignora 10% DEF en Ruptura",own("ignoreBreak",10),at("break",150));T(119,4,"≥250% Ruptura: ignora 10% + 15% DEF en Ultrarruptura",own("ignoreSuper",15),at("break",250));
S(120,2,"ATQ +12%",[atk(12)]);S(120,4,"Prob. CRIT +6%",[crit(6)]);B(120,4,"Tras ataque adicional: definitiva +36% (1 turno)",own("dmgUlt",36),check("Ataque adicional reciente"));
S(121,2,"VEL +6%",[spd(6)]);B(121,4,"Habilidad/definitiva en aliado: Daño CRIT +18% por acumulación (máx. 2 por objetivo)",x=>x.ms.map(c=>E("cd",18*Math.max(0,Math.min(2,n(x.v?.[c.id]))),c.id)),{kind:"perAlly",label:"Acumulaciones por aliado",max:2});
S(122,2,"Prob. CRIT +8%",[crit(8)]);S(122,4,"Habilidad y definitiva +20%",[E("dmgSkill",20),E("dmgUlt",20)]);B(122,4,"Tras definitiva: siguiente habilidad +25%",own("dmgNextSkill",25),check("Siguiente habilidad"));
S(123,2,"ATQ +12%",[atk(12)]);B(123,4,"Mnemoduende en campo: VEL +6%",[spd(6)],check("Mnemoduende en campo"));B(123,4,"Tras ataque del mnemoduende: Daño CRIT +30% para ambos",[cd(30),E("memoCd",30)],check("Buff del ataque activo"));
S(124,2,"Cuántico +10%",own("Quantum",10));S(124,4,"VEL −8%",[spd(-8)]);P(124,4,"Antes de combate: VEL <110/<95 → Prob. CRIT +20/32% para ambos",x=>{let v=x.s.spd<95?32:x.s.spd<110?20:0;return [crit(v),E("memoCr",v)]});
S(125,2,"VEL +6%",[spd(6)]);B(125,4,"Tras curar otro aliado: VEL propia +6%; grupo Daño CRIT +15% (no acumulable)",[spd(6),all("cd",15,"rain")],check("Lluvia benéfica activa"));
S(126,2,"Daño CRIT +16%",[cd(16)]);B(126,4,"Definitiva con 2 Ayudas: ATQ +48% (1 turno)",[atk(48)],check("Buff de Ayuda activo"));
S(127,2,"Prob. CRIT +8%",[crit(8)]);B(127,4,"Básico/habilidad con mnemoduende: PV de ambos +24%; daño grupal +15%",[E("hpPct",24),E("memoHp",24),all("dmg",15)],check("Buff mnemoduende activo"));
S(128,2,"Escudo otorgado +10%",own("shield",10));S(128,4,"Escudo otorgado +12% adicional",own("shield",12));B(128,4,"Aliados con escudo del portador: Daño CRIT +15%",x=>x.ms.filter(c=>(x.v||[]).includes(c.id)).map(c=>E("cd",15,c.id)),{kind:"multi",label:"Aliados protegidos"});
S(129,2,"Daño CRIT +16%",[cd(16)]);A(129,4,"Ignora 10% DEF de Exultación (portador y mnemoduende)",[E("ignoreElation",10),E("memoIgnoreElation",10)]);B(129,4,"+1% ignorar DEF de Exultación cada 5 Chistes (máx. 10%)",x=>{let v=Math.min(10,Math.floor(times(x,50)/5));return [E("ignoreElation",v),E("memoIgnoreElation",v)]},count("Chistes acumulados",50));
S(130,2,"VEL +6%",[spd(6)]);P(130,4,"Antes de combate: VEL ≥120/160 → Prob. CRIT +10/18%",x=>[crit(x.s.spd>=160?18:x.s.spd>=120?10:0)]);B(130,4,"Primera habilidad de Exultación: Exultación grupal +10% (no acumulable)",[all("elation",10,"diviner")],check("Primera habilidad de Exultación lanzada"));
S(131,2,"ATQ +12%",[atk(12)]);B(131,4,"Habilidad/definitiva +18% por acumulación (máx. 3)",x=>[E("dmgSkill",18*times(x,3)),E("dmgUlt",18*times(x,3))],count("Acumulaciones vigentes",3));
S(132,2,"PV +12%",own("hpPct",12));B(132,4,"Daño CRIT +28% contra enemigo con DEF reducida",[cd(28)],check("Enemigo con DEF reducida"));B(132,4,"Al reducir DEF: daño grupal +15% (2 turnos; no acumulable)",[all("dmg",15,"ignition")],check("Ignición activa"));
S(133,2,"VEL +6%",[spd(6)]);B(133,4,"Habilidad/definitiva a otro aliado: Exultación +16% (3 turnos)",x=>x.ms.filter(c=>c.id!==x.c.id&&(Array.isArray(x.v)?x.v.includes(c.id):x.v===c.id)).map(c=>E("elation",16,c.id)),{kind:"multi",label:"Aliados con buff de Exultación activo",excludeSelf:true});B(133,4,"Con ≥10 ¡Bien hecho! al activar la habilidad: Daño CRIT grupal +12%",[all("cd",12)],check("Buff grupal de ¡Bien hecho! activo"));
S(134,2,"Daño CRIT +16%",[cd(16)]);S(134,4,"Daño básico +36%",own("dmgBasic",36));B(134,4,"Tras básico: ATQ +20% (2 turnos)",[atk(20)],check("Buff tras básico activo"));
S(301,2,"ATQ +12%",[atk(12)]);T(301,2,"VEL ≥120: ATQ +12% adicional",[atk(12)],at("spd",120));
S(302,2,"PV +12%",own("hpPct",12));T(302,2,"VEL ≥120: ATQ grupal +8%",[all("atkPct",8)],at("spd",120));
S(303,2,"Acierto de efecto +10%",own("ehr",10));T(303,2,"ATQ +25% del acierto, máx. +25%",x=>[atk(Math.min(25,x.s.ehr*.25))]);
S(304,2,"DEF +15%",own("defPct",15));T(304,2,"Acierto de efecto ≥50%: DEF +15% adicional",own("defPct",15),at("ehr",50));
S(305,2,"Daño CRIT +16%",[cd(16)]);R(305,2,"Con Daño CRIT ≥120%: Prob. CRIT +60% hasta primer ataque","threshold",[crit(60)],check("Antes de acabar primer ataque"),x=>x.s.cd>=120);
S(306,2,"Prob. CRIT +8%",[crit(8)]);T(306,2,"Prob. CRIT ≥50%: definitiva y adicionales +15%",[E("dmgUlt",15),E("dmgFua",15)],at("cr",50));
S(307,2,"Ruptura +16%",[br(16)]);T(307,2,"VEL ≥145: Ruptura +20%",[br(20)],at("spd",145));
S(308,2,"Recarga +5%",own("err",5));T(308,2,"VEL ≥120: adelanto inicial +40%",own("entryAdvance",40),at("spd",120));
S(309,2,"Prob. CRIT +8%",[crit(8)]);T(309,2,"Prob. CRIT ≥70%: básico y habilidad +20%",[E("dmgBasic",20),E("dmgSkill",20)],at("cr",70));
S(310,2,"RES a efecto +10%",own("res",10));T(310,2,"RES a efecto ≥30%: Daño CRIT grupal +10%",[all("cd",10)],at("res",30));
S(311,2,"ATQ +12%",[atk(12)]);T(311,2,"VEL ≥135/160: daño +12/18%",x=>[dmg(x.s.spd>=160?18:x.s.spd>=135?12:0)]);
S(312,2,"Recarga +5%",own("err",5));A(312,2,"Daño +10% para otros aliados del mismo elemento",[E("dmg",10,"element")]);
S(313,2,"Prob. CRIT +4%",[crit(4)]);B(313,2,"Daño CRIT +4% por enemigo eliminado (máx. 10)",scale("cd",4,10),count("Enemigos eliminados",10));
S(314,2,"ATQ +12%",[atk(12)]);A(314,2,"Con otro aliado de la misma Vía: Prob. CRIT +12%",[crit(12)],x=>x.ms.some(c=>c.id!==x.c.id&&c.path===x.c.path));
B(315,2,"Mérito: adicional +5% por acumulación y Daño CRIT +25% a 5",x=>[E("dmgFua",5*times(x,5)),cd(times(x,5)===5?25:0)],count("Acumulaciones de Mérito",5));
S(316,2,"VEL +6%",[spd(6)]);B(316,2,"Golpear debilidad de Fuego: Ruptura +40% (1 turno)",[br(40)],check("Buff tras golpear debilidad de Fuego"));
S(317,2,"Recarga +5%",own("err",5));A(317,2,"ATQ +12% al primer aliado si no eres tú",[E("atkPct",12,"first")],x=>x.ms[0]?.id!==x.c.id);
S(318,2,"Daño CRIT +16%",[cd(16)]);B(318,2,"Con invocación propia: Daño CRIT +32%",[cd(32)],check("Invocación en campo"));
S(319,2,"PV +12%",own("hpPct",12));T(319,2,"PV ≥5000: Daño CRIT +28% para ambos",[cd(28),E("memoCd",28)],at("hp",5000));
S(320,2,"VEL +6%",[spd(6)]);T(320,2,"VEL ≥135/180: curación +12/20% para ambos",x=>{let v=x.s.spd>=180?20:x.s.spd>=135?12:0;return [E("heal",v),E("memoHeal",v)]});
B(321,2,"Número de aliados distinto de 4: daño +9% por extra (máx.4) o +12% por falta (máx.3)",x=>{let v=x.v==null?4:n(x.v),a=v>=4?Math.min(4,v-4)*9:Math.min(3,4-v)*12;return [dmg(a),E("memoDmg",a)]},{kind:"number",label:"Aliados desplegados (incluidas invocaciones válidas)",max:8,min:1,default:4});
S(322,2,"ATQ +12%",[atk(12)]);T(322,2,"ATQ ≥2400/3600: DoT +12/24%",x=>[E("dmgDot",x.s.atk>=3600?24:x.s.atk>=2400?12:0)]);
S(323,2,"Prob. CRIT +8%",[crit(8)]);B(323,2,"Mnemoduende en batalla: VEL grupal +8% (no acumulable)",[all("spdPct",8,"amph")],check("Mnemoduende en campo"));
S(324,2,"Daño CRIT +16%",[cd(16)]);B(324,2,"Tras gastar ≥3 PH en un turno: Daño CRIT +32% (3 turnos)",[cd(32)],check("Buff por consumo de PH activo"));
S(325,2,"Exultación +8%",own("elation",8));R(325,2,"Al alcanzar Exultación 40/80%: Daño CRIT +20/32% (persiste)","late",x=>{let v=Math.max(x.s.elation,n(x.v));return [cd(v>=80?32:v>=40?20:0)]},count("Exultación alcanzada antes (0 = actual)",80));
B(326,2,"Tras ataque adicional: ATQ +24% (2 turnos)",[atk(24)],check("Buff por ataque adicional activo"));B(326,2,"Tras eliminar enemigo: Daño CRIT grupal +12% (no acumulable)",[all("cd",12,"stars")],check("Enemigo eliminado"));
S(327,2,"Prob. CRIT +8%",[crit(8)]);B(327,2,"Dos Camaradas trazacaminos (incluido portador): Daño CRIT +32%",[cd(32)],check("Ambos cumplen Camarada trazacaminos"));
T(328,2,"Energía máxima ≥200: daño +0,2% por punto adicional (máx.32%)",x=>[dmg(Math.min(32,Math.max(0,(n(x.c.maxEnergy??D.bases[x.c.asset]?.energy)-200)*.2)))]);
S(329,2,"VEL +6%",[spd(6)]);R(329,2,"Exultación ≥40% al inicio: adelanto inicial +40%","late",own("entryAdvance",40),{kind:"number",label:"Exultación al entrar (-1 = escenario actual)",min:-1,max:999,default:-1},x=>(n(x.v)<0?x.s.elation:n(x.v))>=40);
S(330,2,"VEL +6%",[spd(6)]);T(330,2,"VEL ≥145: Ruptura grupal +18% (entrada; no acumulable)",[all("break",18,"anomaly")],at("spd",145));

function mainOptions(slot){return Object.keys(D.affixes[slot]||{}).map(k=>props[k]).filter(Boolean)}
function mainValue(slot,key,level){const p=Object.keys(props).find(k=>props[k]===key),v=D.affixes[slot]?.[p];if(!v)return 0;return +( (v[0]+v[1]*Math.max(0,Math.min(15,n(level))))*(p.endsWith("Delta")?1:100) ).toFixed(4)}
function equipped(state,id){const found={};(state.relics||[]).forEach(r=>{if(r.owner===id&&r.equipped!==false&&slots.includes(r.slot))found[r.slot]=r});return slots.map(s=>found[s]).filter(Boolean)}
function counts(state,c){const o={};if(c.buildMode==="relics"||c.setSource==="pieces"){equipped(state,c.id).forEach(r=>{const set=sets[r.setId];if(set&&set.planar===(slots.indexOf(r.slot)>=4))o[r.setId]=(o[r.setId]||0)+1})}else{if(sets[c.set4]&&!sets[c.set4].planar)o[c.set4]=4;if(sets[c.planar]?.planar)o[c.planar]=2}return o}
const conePaths={Rogue:"Cacería",Priest:"Abundancia",Warrior:"Destrucción",Knight:"Conservación",Warlock:"Nihilidad",Shaman:"Armonía",Mage:"Erudición",Memory:"Reminiscencia",Elation:"Exultación"};
function normalizeName(x){return String(x||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().trim()}
function resolveConeId(c){if(D.cones[c.coneId])return String(c.coneId);let name=normalizeName(c.coneName);if(name.length<4)return "";let exact=Object.entries(D.cones).find(([id,x])=>normalizeName(x.name)===name);if(exact)return exact[0];let found=Object.entries(D.cones).filter(([id,x])=>normalizeName(x.name).includes(name));return found.length===1?found[0][0]:""}
function cone(c){return D.cones[resolveConeId(c)]||{}}
function coneRank(c){return Math.max(1,Math.min(5,Math.round(n(c.coneS)||1)))}
function compatibleCone(c){const lc=cone(c);return !!lc.path&&conePaths[lc.path]===c.path}
function coneProps(c){const lc=cone(c);return compatibleCone(c)?lc.properties?.[coneRank(c)-1]||[]:[]}
function base(c){const b=D.bases[c.asset]||{},lc=cone(c),automatic=c.buildMode==="relics",extra=automatic&&c.coneAutoStats?coneProps(c).filter(p=>p.type==="BaseSpeed").reduce((v,p)=>v+n(p.value),0):0;return {hp:n(c.baseHp??b.hp)+n(c.coneHp??lc.hp),atk:n(c.baseAtk??b.atk)+n(c.coneAtk??lc.atk),def:n(c.baseDef??b.def)+n(c.coneDef??lc.def),spd:n(automatic?(c.calcBaseSPD??b.spd??c.baseSPD):c.baseSPD??b.spd)+extra}}
function apply(s,b,key,value){value=n(value);if(key.endsWith("Pct")&&["hpPct","atkPct","defPct","spdPct"].includes(key)){const k=key.slice(0,-3);s[k]=n(s[k])+n(b[k])*value/100}else if(["hpFlat","atkFlat","defFlat"].includes(key)){const k=key.slice(0,-4);s[k]=n(s[k])+value}else{s[key]=n(s[key])+value}}
function pieceStats(r){const o={};if(r.mainKey&&mainOptions(r.slot).includes(r.mainKey))o[r.mainKey]=r.mainValue===""||r.mainValue==null?mainValue(r.slot,r.mainKey,r.level):n(r.mainValue);let subs=r.subs||{spd:r.spd,defPct:r.defPct,defFlat:r.defFlat,cr:r.cr,cd:r.cd};for(const k of subKeys)if(k!==r.mainKey)o[k]=(o[k]||0)+n(subs[k]);return o}
function sheet(state,c){const b=base(c),automatic=c.buildMode==="relics",s={hp:automatic?b.hp:n(c.hp),atk:automatic?b.atk:n(c.atk),def:automatic?b.def:n(c.def),spd:automatic?b.spd:n(c.spd),cr:automatic?5:n(c.cr),cd:automatic?50:n(c.cd)};manualKeys.forEach(k=>s[k]=automatic?0:n(c.manualStats?.[k]??(k==="err"?100:0)));if(automatic){s.err=100;if(c.coneAutoStats)for(const p of coneProps(c)){const k=props[p.type];if(k)apply(s,b,k,p.type.endsWith("Delta")?p.value:p.value*100)}if(c.autoTraces!==false)for(const [p,v] of Object.entries(D.traces[c.asset]||{})){const k=props[p];if(k)apply(s,b,k,p.endsWith("Delta")?v:v*100)}for(const [k,v] of Object.entries(c.baseExtras||{}))if(extraKeys.includes(k))apply(s,b,k,v);for(const r of equipped(state,c.id))for(const [k,v] of Object.entries(pieceStats(r)))apply(s,b,k,v)}for(const [id,count] of Object.entries(counts(state,c)))for(const r of sets[id].rules)if(r.t<=count&&r.phase==="sheet"){for(const e of r.effects){if(automatic||!sheetKeys.has(e.key))apply(s,b,e.key,e.value)}}return s}
function compute(state,ms,external){const sheets={},stats={},bases={},logs=[],used=new Set(),rules=[];let team={spGain:0};for(const c of ms){bases[c.id]=base(c);sheets[c.id]=sheet(state,c);stats[c.id]={...sheets[c.id]};for(const [id,count] of Object.entries(counts(state,c)))for(const r of sets[id].rules)if(r.t<=count)rules.push({c,r,id})}
function run(phase){const priorities=["302","330","301","303","304","307","310","305","119","306","309","311","319","320","322","328","308"];let ordered=phase==="threshold"?rules.slice().sort((a,b)=>priorities.indexOf(a.id)-priorities.indexOf(b.id)):rules;for(const {c,r,id} of ordered){if(r.phase!==phase)continue;const ctx=state.config.relicConditions?.[c.id]||{},input=r.input;let v=ctx[r.id]??(input?.default??(input?.kind==="multi"?[]:input?.kind==="check"?false:input?.kind==="ally"?"":0));let x={c,ms,s:phase==="pre"?sheets[c.id]:stats[c.id],ctx,v};const allowed=(!input||(input.kind==="check"?!!v:input.kind==="ally"?!!v:input.kind==="multi"?Array.isArray(v)?v.length>0:!!v:true))&&(!r.fn||r.fn(x));let effects=allowed?(typeof r.effects==="function"?r.effects(x):r.effects):[];let applied=[];for(const e of effects||[]){if(!n(e.value))continue;if(e.target==="team"){team[e.key]=n(team[e.key])+n(e.value);applied.push(e);continue}let targets=e.target==="all"?ms:e.target==="first"?ms.slice(0,1):e.target==="self"?[c]:e.target==="element"?ms.filter(a=>a.id!==c.id&&D.bases[a.asset]?.element===D.bases[c.asset]?.element):ms.filter(a=>a.id===e.target);for(const t of targets){const k=e.unique&&e.unique+"-"+e.key+"-"+t.id;if(k&&used.has(k))continue;if(k)used.add(k);apply(stats[t.id],bases[t.id],e.key,e.value);applied.push({...e,target:t.id})}}logs.push({char:c.id,id,rule:r.id,label:r.label,applied,active:applied.length>0})}}
run("pre");if(external)external(stats,bases,apply);run("auto");run("event");run("threshold");
return {sheets,stats,bases,logs,team,rules,finish(el){for(const c of ms)if(el&&el[c.id]!=null)stats[c.id].elation=el[c.id];run("late");return this}}
}
G.HSRRelics={labels,sets,base,sheet,compute,apply,counts,equipped,mainOptions,mainValue,pieceStats,slots,subKeys,manualKeys,extraKeys,bases:D.bases,cones:D.cones,cone,conePaths,normalizeName,resolveConeId,compatibleCone,coneRank,coneProps};
})(typeof window==="undefined"?globalThis:window);

