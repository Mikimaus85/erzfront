'use strict';
// ===== Erzfront – Spieldaten =====
const TILE=32,STEP=1/60,ZMAX=7,VERSION='6.2.0';
const TEAMCOL=[{m:'#3d9bff',d:'#1a4b80',l:'#a6d4ff'},{m:'#ff4f3f',d:'#86231a',l:'#ffb3a8'},{m:'#3fd46a',d:'#16692f',l:'#b2f5c4'},{m:'#ffc33a',d:'#8a6110',l:'#ffe6a6'},{m:'#ff6fcf',d:'#8a2668',l:'#ffc6ec'},{m:'#22d3cf',d:'#0d6664',l:'#b4f7f5'},{m:'#b56cff',d:'#4f2688',l:'#e2c6ff'},{m:'#b56cff',d:'#4f2688',l:'#e2c6ff'}];const TEAMCOL0=TEAMCOL.slice(),MAXTM=6;function resetTC(){for(let i=0;i<8;i++)TEAMCOL[i]=TEAMCOL0[i]}
const CIVCOL={m:'#d9d1bf',d:'#7e7564',l:'#f6f1e4'},REBCOL={m:'#6b5e4c',d:'#2a241c',l:'#b9a98d'};

// Nationen: mod = Spielwerte-Multiplikatoren; tank/jet/heli = Typenbezeichnungen
const NAT_IDS=['usa','fra','deu','gbr','rus','prk','chn','jpn','ind','pak','nato','brics','bra','yug'];
const NAT={
 usa:{mod:{dmg_air:1.2},tank:'M1 Abrams',jet:'F-35',heli:'AH-64 Apache',sub:'Virginia'},
 fra:{mod:{dmg_arty:1.25},tank:'Leclerc',jet:'Rafale',heli:'Tigre',sub:'Suffren'},
 deu:{mod:{hp_tank:1.2},tank:'Leopard 2',jet:'Eurofighter',heli:'Tiger',sub:'U-212'},
 gbr:{mod:{dmg_navy:1.2},tank:'Challenger 2',jet:'Typhoon',heli:'Apache AH1',sub:'Astute'},
 rus:{mod:{cost_heavy:.85},tank:'T-90',jet:'Su-57',heli:'Ka-52',sub:'Jasen'},
 prk:{mod:{cost_inf:.7},tank:'Chonma-ho',jet:'MiG-29',heli:'Mi-24',sub:'Sinpo'},
 chn:{mod:{prod:1.15},tank:'Typ 99',jet:'J-20',heli:'Z-10',sub:'Typ 093'},
 jpn:{mod:{res_cost:.75},tank:'Typ 10',jet:'F-2',heli:'AH-64DJ',sub:'Taigei'},
 ind:{mod:{income:1.15},tank:'Arjun',jet:'Tejas',heli:'Prachand',sub:'Kalvari'},
 pak:{mod:{hp_def:1.3},tank:'Al-Khalid',jet:'JF-17',heli:'AH-1Z',sub:'Hangor'},
 nato:{mod:{sight:1.2,dmg_all:1.05},tank:'Leopard 2A7',jet:'F-35',heli:'AH-64',sub:'U-212'},
 brics:{mod:{cost_all:.92},tank:'T-90MS',jet:'Su-35',heli:'Ka-52',sub:'Kilo'},
 bra:{mod:{harv:1.2},tank:'Leopard 1',jet:'Gripen',heli:'Fennec',sub:'Riachuelo'},
 yug:{mod:{hp_inf:1.25,dmg_def:1.15},tank:'M-84',jet:'J-22 Orao',heli:'Gazelle Gama',sub:'Sava'},
 civ:{mod:{},tank:'',jet:'',heli:'',sub:''},
 reb:{mod:{},tank:'T-55',jet:'MiG-21',heli:'Mi-8',sub:'–'}
};

// Einheiten. cls: inf/light/heavy/air/ship/sub · mv: L(and)/A(ir)/S(ee) · tg: g=Boden s=Schiffe u=U-Boote a=Luft
const UT={
 rifle:{cls:'inf',mv:'L',hp:125,spd:40,sight:6,wp:'mg',dmg:11,rof:.75,rng:4.5,tg:'gs',cost:100,time:5,src:'barracks',r:10,bl:8,tier:1},
 gren:{cls:'inf',mv:'L',hp:138,spd:36,sight:6,wp:'gren',dmg:30,rof:1.9,rng:5,splash:26,tg:'gs',cost:200,time:6,src:'barracks',r:10,bl:7,tier:1},
 rocket:{cls:'inf',mv:'L',hp:112,spd:35,sight:6,wp:'rocket',dmg:40,rof:2.2,rng:6,tg:'gsa',cost:300,time:8,src:'barracks',r:10,bl:8,tier:1},
 sniper:{cls:'inf',mv:'L',hp:100,spd:38,sight:9.5,wp:'snipe',dmg:80,rof:2.6,rng:9,tg:'g',cost:500,time:10,src:'barracks',r:10,bl:10,tier:2},
 harv:{cls:'heavy',mv:'L',hp:900,spd:44,sight:5,cost:1200,time:14,src:'factory',r:14,tier:1},
 scout:{cls:'light',mv:'L',hp:180,spd:105,sight:9,wp:'mg',dmg:9,rof:.32,rng:4.5,tg:'gs',cost:400,time:7,src:'factory',r:10,bl:10,tier:1},
 tank:{cls:'heavy',mv:'L',tank:1,hp:480,spd:56,sight:6.5,wp:'cannon',dmg:44,rof:1.6,rng:5.5,tg:'gs',cost:700,time:10,src:'factory',r:12,bl:18,tier:1},
 aa:{cls:'light',mv:'L',hp:260,spd:62,sight:8,wp:'flak',dmg:20,rof:.35,rng:8.5,tg:'a',cost:600,time:9,src:'factory',r:11,bl:14,tier:2},
 arty:{cls:'light',mv:'L',hp:220,spd:38,sight:6,wp:'arty',dmg:85,rof:4.5,rng:10,min:2.5,splash:42,tg:'gs',cost:900,time:13,src:'factory',r:12,bl:24,tier:2},
 heavy:{cls:'heavy',mv:'L',tank:1,hp:1250,spd:31,sight:7,wp:'cannon',dmg:68,rof:2.1,rng:6,tg:'gs',cost:1700,time:20,src:'factory',r:16,bl:20,twin:1,tier:3},
 drone:{cls:'air',mv:'A',hover:1,alt:26,hp:90,spd:140,sight:12,cost:300,time:6,src:'airfield',r:9,tier:2},
 heli:{cls:'air',mv:'A',hover:1,alt:22,hp:380,spd:110,sight:7,wp:'missile',dmg:38,rof:1.1,rng:6,tg:'gs',cost:1100,time:13,src:'airfield',r:13,bl:10,tier:2},
 fighter:{cls:'air',mv:'A',jet:1,alt:42,hp:280,spd:250,sight:8,wp:'aam',dmg:75,rof:.6,rng:7,tg:'ag',ammo:4,cost:1300,time:14,src:'airfield',r:12,bl:12,tier:2},
 bomber:{cls:'air',mv:'A',jet:1,alt:50,hp:650,spd:170,sight:7,wp:'bomb',dmg:170,rof:.22,rng:1.4,splash:48,tg:'gs',ammo:6,cost:2400,time:22,src:'airfield',r:18,bl:0,tier:3},
 boat:{cls:'ship',mv:'S',hp:320,spd:85,sight:8,wp:'mg',dmg:14,rof:.3,rng:5.5,tg:'gsa',cost:500,time:8,src:'shipyard',r:12,bl:10,tier:1},
 destroyer:{cls:'ship',mv:'S',hp:950,spd:60,sight:9,detect:6,ws:[{wp:'naval',dmg:45,rof:1.4,rng:7.5,tg:'gsa',bl:14},{wp:'depth',dmg:60,rof:2,rng:4,tg:'u',bl:0}],cost:1600,time:18,src:'shipyard',r:16,tier:2},
 sub:{cls:'sub',mv:'S',stealth:1,detect:4,hp:520,spd:54,sight:7,wp:'torp',dmg:130,rof:3,rng:6.5,tg:'su',cost:1300,time:16,src:'shipyard',r:13,bl:12,tier:2},
 para:{cls:'inf',mv:'L',hp:175,spd:44,sight:7,ws:[{wp:'mg',dmg:14,rof:.6,rng:5,tg:'gs',bl:8},{wp:'rocket',dmg:34,rof:3,rng:5.5,tg:'gsa',bl:8}],cost:350,time:7,src:'barracks',r:10,req:'airfield',tier:2,chute:1},
 ssbn:{cls:'sub',mv:'S',stealth:1,detect:4,hp:950,spd:48,sight:7,wp:'torp',dmg:110,rof:3.5,rng:6,tg:'su',cost:3000,time:28,src:'shipyard',r:16,bl:14,tier:3,needRes:'nuke',tnuke:1},
 lcu:{cls:'ship',mv:'S',hp:650,spd:72,sight:7,cap:{v:2,i:8},cost:900,time:10,src:'shipyard',r:16,tier:1},
 lhd:{cls:'ship',mv:'S',hp:1700,spd:62,sight:9,wp:'mg',dmg:14,rof:.3,rng:5.5,tg:'gsa',bl:10,cap:{v:4,i:16},cost:2200,time:20,src:'shipyard',r:24,tier:2},
 ewv:{cls:'light',mv:'L',hp:420,spd:56,sight:9,ew:{r:7,l:2},cost:1300,time:13,src:'factory',r:12,tier:2},
 ewd:{cls:'air',mv:'A',hover:1,alt:28,hp:140,spd:150,sight:10,ew:{r:5,l:1},cost:700,time:8,src:'airfield',r:9,tier:2},
 mlrs:{cls:'light',mv:'L',lr:1,hp:380,spd:58,sight:7,ws:[{wp:'gmlrs',dmg:46,rof:8,rng:13,splash:22,salvo:6,tg:'gs',bl:6}],cost:1500,time:15,src:'factory',r:12,tier:2},
 cmlv:{cls:'light',mv:'L',lr:1,hp:360,spd:50,sight:6,ws:[{wp:'cruise',dmg:250,rof:11,rng:22,splash:44,tg:'gs',bl:12}],cost:2300,time:20,src:'factory',r:13,tier:3},
 chinook:{cls:'air',mv:'A',hover:1,alt:30,hp:560,spd:125,sight:7,cap:{v:1,i:6},cost:1200,time:12,src:'airfield',r:14,tier:2},
 cargo:{cls:'air',mv:'A',hover:1,plane:1,alt:46,hp:950,spd:150,sight:8,cap:{v:3,i:12},cost:2200,time:20,src:'airfield',r:20,tier:3},
 robot:{cls:'heavy',mv:'L',robo:1,hp:820,spd:48,sight:7.5,ws:[{wp:'mg',dmg:22,rof:.22,rng:5.5,tg:'gs',bl:12},{wp:'rocket',dmg:52,rof:2.6,rng:6.5,tg:'gsa',bl:6}],cost:1600,time:16,src:'factory',r:12,tier:3,needRes:'auto'},
 ucav:{cls:'air',mv:'A',jet:1,alt:40,hp:340,spd:235,sight:9,wp:'missile',dmg:58,rof:.8,rng:7.5,tg:'gs',ammo:6,cost:1500,time:15,src:'airfield',r:12,bl:10,tier:3,needRes:'auto'},
 kami:{cls:'air',mv:'A',hover:1,kami:1,alt:16,hp:70,spd:175,sight:8.5,boom:230,bsplash:46,cost:350,time:5,src:'airfield',r:7,tier:3,needRes:'auto'},
 cruiser:{cls:'ship',mv:'S',hp:1500,spd:42,sight:10,detect:3,ws:[{wp:'cruise',dmg:120,rof:4,rng:14,splash:40,tg:'gs',bl:6},{wp:'flak',dmg:16,rof:.45,rng:6,tg:'a',bl:8}],cost:2700,time:26,src:'shipyard',r:20,tier:3}
};
const BT={
 hq:{w:3,h:3,hp:2200,pw:10,cost:3500,sight:8,nobuild:1},
 power:{w:2,h:2,hp:700,pw:100,cost:300,sight:4,tier:1},
 refinery:{w:3,h:3,hp:1200,pw:-30,cost:1500,sight:5,req:'power',tier:1},
 barracks:{w:2,h:2,hp:800,pw:-20,cost:400,sight:5,req:'power',tier:1,prod:'i'},
 factory:{w:3,h:3,hp:1500,pw:-30,cost:1400,sight:5,req:'refinery',tier:1,prod:'v'},
 shipyard:{w:3,h:3,hp:1400,pw:-30,cost:1300,sight:7,req:'refinery',tier:1,prod:'s',water:1},
 radar:{w:2,h:2,hp:800,pw:-40,cost:900,sight:10,req:'refinery',tier:1},
 turret:{w:1,h:1,hp:650,pw:-20,cost:600,sight:7,req:'barracks',tier:1,def:1,wp:'cannon',dmg:40,rof:1.5,rng:6.5,tg:'gs',bl:18},
 mg:{w:1,h:1,hp:550,pw:-10,cost:450,sight:6,req:'barracks',tier:1,def:1,wp:'mg',dmg:12,rof:.4,rng:5.5,tg:'gs',bl:12},
 sam:{w:1,h:1,hp:650,pw:-25,cost:700,sight:10,tier:2,def:1,wp:'sam',dmg:72,rof:1.5,rng:10,tg:'a',bl:10},
 flakt:{w:1,h:1,hp:620,pw:-15,cost:550,sight:8,req:'barracks',tier:1,def:1,wp:'flak',dmg:15,rof:.28,rng:7,tg:'a',bl:12},
 patriot:{w:2,h:2,hp:1150,pw:-50,cost:1800,sight:12,tier:3,def:1,wp:'sam',dmg:115,rof:1.5,rng:14,tg:'a',bl:10},
 airfield:{w:3,h:3,hp:1300,pw:-40,cost:1800,sight:6,tier:2,prod:'a'},
 tech:{w:3,h:3,hp:1400,pw:-60,cost:2500,sight:6,tier:2},
 silo:{w:2,h:2,hp:1500,pw:-80,cost:4000,sight:5,tier:3,needRes:'nuke'},
 abm:{w:2,h:2,hp:1200,pw:-50,cost:2500,sight:8,tier:3},
 cmbat:{w:2,h:2,hp:1300,pw:-70,cost:3500,sight:6,tier:3,lr:1,wp:'cruise',dmg:520,rof:32,rng:48,splash:62,tg:'gs',bl:0},
 tesla:{w:1,h:1,hp:850,pw:-60,cost:1500,sight:7,tier:3,def:1,wp:'zap',dmg:95,rof:2.2,rng:6,tg:'gsa',bl:0},
 house:{w:1,h:1,hp:380,pw:0,cost:200,sight:2,nobuild:1,civ:1},
 house2:{w:1,h:1,hp:420,pw:0,cost:200,sight:2,nobuild:1,civ:1},
 flat:{w:2,h:2,hp:1000,pw:0,cost:500,sight:3,nobuild:1,civ:1},
 church:{w:2,h:2,hp:800,pw:0,cost:500,sight:3,nobuild:1,civ:1},
 camp:{w:2,h:2,hp:1400,pw:0,cost:800,sight:7,nobuild:1,def:1,wp:'mg',dmg:13,rof:.45,rng:5.5,tg:'gs',bl:10}
};
const PROD_SRC={i:'barracks',v:'factory',a:'airfield',s:'shipyard'};
for(const k in UT){const d=UT[k];d.type=k;d.u=1;if(d.wp)d.ws=[{wp:d.wp,dmg:d.dmg,rof:d.rof,rng:d.rng,tg:d.tg,min:d.min,splash:d.splash,bl:d.bl||10,twin:d.twin}];d.ws=d.ws||[];d.q=Object.keys(PROD_SRC).find(q=>PROD_SRC[q]===d.src);d.cat=d.cls==='inf'?'inf':d.mv==='A'?'air':d.mv==='S'?'sea':'veh'}
for(const k in BT){const d=BT[k];d.type=k;d.ws=d.wp?[{wp:d.wp,dmg:d.dmg,rof:d.rof,rng:d.rng,tg:d.tg,bl:d.bl||10,splash:d.splash}]:[]}
const TABS={b:['power','refinery','barracks','factory','shipyard','radar','turret','mg','flakt','sam','patriot','tesla','airfield','tech','cmbat','silo','abm'],i:['rifle','gren','rocket','sniper','para'],v:['harv','scout','tank','aa','arty','ewv','mlrs','heavy','cmlv','robot'],a:['drone','ewd','heli','chinook','fighter','bomber','cargo','ucav','kami'],s:['boat','lcu','destroyer','sub','lhd','cruiser','ssbn']};

// Waffen: p = Projektiltyp, m = Schadensfaktor je Zielklasse
const WP={
 mg:{p:'hit',m:{inf:1,light:.6,heavy:.25,air:.4,ship:.35,bld:.2},s:'mg'},
 snipe:{p:'hit',m:{inf:1.6,light:.15,heavy:.05,ship:.05,bld:.05},s:'snipe'},
 gren:{p:'arc',m:{inf:1,light:.7,heavy:.4,ship:.5,bld:.9},s:'mg'},
 rocket:{p:'rk',m:{inf:.3,light:1,heavy:1.1,air:.9,ship:.9,bld:.75},s:'rocket'},
 cannon:{p:'shell',m:{inf:.45,light:.9,heavy:1,ship:.9,bld:.85},s:'cannon'},
 arty:{p:'arc',m:{inf:1,light:.8,heavy:.6,ship:.8,bld:1},s:'arty'},
 flak:{p:'flak',m:{air:1},s:'flak'},
 sam:{p:'rk',m:{air:1.1},s:'rocket'},
 missile:{p:'rk',m:{inf:.6,light:1,heavy:1.1,air:.5,ship:1,bld:.8},s:'rocket'},
 aam:{p:'rk',m:{inf:.3,light:.5,heavy:.4,air:1.2,ship:.4,bld:.3},s:'rocket'},
 bomb:{p:'bomb',m:{inf:1,light:1,heavy:1,ship:1,bld:1.25},s:'arty'},
 naval:{p:'shell',m:{inf:.6,light:.9,heavy:.9,air:.6,ship:1,bld:.9},s:'cannon'},
 depth:{p:'depth',m:{sub:1.2},s:'expl'},
 torp:{p:'torp',m:{ship:1.25,sub:1},s:'rocket'},
 gmlrs:{p:'salvo',m:{inf:1.2,light:1.1,heavy:.85,ship:.85,bld:.9},s:'rocket'},
 zap:{p:'zap',m:{inf:1.6,light:1.1,heavy:.95,air:1,ship:.8,bld:.6},s:'zap'},
 cruise:{p:'cruise',m:{inf:1,light:1,heavy:1,ship:1.1,bld:1.2},s:'rocket'}
};
const CLS_TG={inf:'g',light:'g',heavy:'g',bld:'g',ship:'s',sub:'u',air:'a'};
const RES={weapons:{cost:1500,time:40},armor:{cost:1500,time:40},training:{cost:1200,time:35},mining:{cost:1000,time:30},nuke:{cost:3000,time:60},hbomb:{cost:5000,time:90},auto:{cost:4000,time:75},ewar:{cost:2500,time:50},sat:{cost:3500,time:60}};
const RES_IDS=['weapons','armor','training','mining','nuke','hbomb','auto','ewar','sat'];
const RANK_HP=[1,1.1,1.25,1.4],RANK_DMG=[1,1.15,1.3,1.5],RANK_XP=[0,1,3,6];
const NUKE_T=300,NUKE_R=6.5;
const DIFF={easy:{inc:.675,bld:.675,first:460,cd:187,wave:5,surv:.54},normal:{inc:.9,bld:.9,first:320,cd:143,wave:6,surv:.765},hard:{inc:1.26,bld:1.215,first:200,cd:105,wave:8,surv:1.035}};
const SIZES={s:64,m:88,l:112};
const CLIMATES=['world','arctic','temperate','desert','tropic','islands'];
const MODES=['skirmish','domination','survival'];
const DOM_WIN=420;
