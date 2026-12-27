'use strict';
// ===== 3D-Grafik (Three.js) – reine Darstellung, Spiellogik bleibt unverändert =====
// WebGL zeichnet Gelände, Bäume, Gebäude und Einheiten. Die bisherige 2D-Ebene liegt darüber
// (Effekte, Nebel, Auswahl, Balken) und wird auf die geneigte Bodenebene abgebildet.
let R3D=false;
const R3EL=50*PI/180,R3K=Math.sin(R3EL),R3C=Math.cos(R3EL),R3AH=.8;
const R3={tried:false,ok:false};
function pk(){return R3D?R3K:1}
function altY(u){const a=u.alt||0;return R3D?a*R3AH*R3C/R3K:a*.25}
const _VR={x0:0,y0:0,x1:0,y1:0,cx:0,cy:0};
function viewR(){const z=G.cam.z,k=pk(),hw=vw/z/2,hh=vh/z/2/k,cx=G.cam.x+vw/z/2,cy=G.cam.y+vh/z/2;_VR.cx=cx;_VR.cy=cy;_VR.x0=cx-hw;_VR.x1=cx+hw;_VR.y0=cy-hh-(R3D?40:0);_VR.y1=cy+hh;return _VR}
function worldXf(c,sx,sy){const z=G.cam.z,k=pk(),cx=G.cam.x+vw/z/2,cy=G.cam.y+vh/z/2;c.setTransform(DPR*z,0,0,DPR*z*k,DPR*(vw/2+(sx-cx)*z),DPR*(vh/2+(sy-cy)*z*k))}
function s2wF(sx,sy){const z=G.cam.z,k=pk();return{x:G.cam.x+vw/z/2+(sx-vw/2)/z,y:G.cam.y+vh/z/2+(sy-vh/2)/(z*k)}}
function camAnchor(wx,wy,sx,sy){const z=G.cam.z,k=pk();G.cam.x=wx-sx/z;G.cam.y=wy-(sy-vh/2)/(z*k)-vh/z/2}
function w2s(x,y,h){const z=G.cam.z,k=pk(),cx=G.cam.x+vw/z/2,cy=G.cam.y+vh/z/2;return{x:vw/2+(x-cx)*z,y:vh/2+(y-cy)*z*k-(R3D?(h||0)*z*R3C:0)}}
function r3On(){if(S.r3d===false||!G)return false;if(!r3Init()||R3.lost)return false;return true}
function r3Hide(){if(R3.el&&R3.el.style.display!=='none')R3.el.style.display='none'}
function r3Init(){if(R3.tried)return R3.ok;R3.tried=true;
 try{if(typeof THREE==='undefined')throw new Error('THREE fehlt');const el=document.createElement('canvas');el.id='cv3';el.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none';cv.parentNode.insertBefore(el,cv);
  THREE.ColorManagement.legacyMode=false;const rd=new THREE.WebGLRenderer({canvas:el,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});rd.outputEncoding=THREE.sRGBEncoding;rd.toneMapping=THREE.ACESFilmicToneMapping;rd.toneMappingExposure=.9;rd.setClearColor(0x06090c,1);rd.shadowMap.type=THREE.PCFShadowMap;
  el.addEventListener('webglcontextlost',e=>{e.preventDefault();R3.lost=true},false);el.addEventListener('webglcontextrestored',()=>{R3.lost=false;R3.map=null},false);
  R3.rd=rd;R3.el=el;const sc=R3.scene=new THREE.Scene();R3.cam=new THREE.OrthographicCamera(-1,1,1,-1,1,6000);
  R3.hemi=new THREE.HemisphereLight(0xdfe9ff,0x4a4234,.5);sc.add(R3.hemi);const sun=R3.sun=new THREE.DirectionalLight(0xffe6c4,1.55);sc.add(sun);sc.add(sun.target);
  sun.shadow.bias=-.0008;sun.shadow.normalBias=.6;sun.shadow.camera.near=10;sun.shadow.camera.far=2400;
  R3.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.18});R3.matT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0});R3.glow=new THREE.MeshBasicMaterial({vertexColors:true});
  R3.ghostMat=new THREE.MeshStandardMaterial({roughness:.7,metalness:.1,vertexColors:true,transparent:true,opacity:.55,depthWrite:false});
  R3.inst=new Map();R3.geo=new Map();R3.m4=new THREE.Matrix4();R3.m5=new THREE.Matrix4();R3.v3=new THREE.Vector3();R3.ok=true}
 catch(e){console.warn('3D nicht verfügbar',e);R3.ok=false}
 return R3.ok}

// ----- Geometrie-Bausteine -----
const R3BASE={};
function r3Base(k){if(R3BASE[k])return R3BASE[k];let g;
 switch(k){case'b':g=new THREE.BoxGeometry(1,1,1);break;case'c':g=new THREE.CylinderGeometry(.5,.5,1,12);break;case'c6':g=new THREE.CylinderGeometry(.5,.5,1,6);break;
  case'o':g=new THREE.ConeGeometry(.5,1,10);break;case'o4':g=new THREE.ConeGeometry(.5,1,4);break;case's':g=new THREE.SphereGeometry(.5,12,8);break;case'd':g=new THREE.SphereGeometry(.5,12,6,0,PI*2,0,PI/2);break;
  case'f':g=new THREE.CylinderGeometry(.32,.5,1,12);break;case'p':{g=new THREE.BufferGeometry();const v=[],A=[-.5,-.5],B=[.5,-.5],C=[0,.5],q=(x,p)=>[x,p[1],p[0]];
   const tri=(a,b,c)=>v.push(...a,...c,...b),quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
   tri(q(-.5,A),q(-.5,C),q(-.5,B));tri(q(.5,A),q(.5,B),q(.5,C));quad(q(-.5,A),q(.5,A),q(.5,C),q(-.5,C));quad(q(-.5,B),q(-.5,C),q(.5,C),q(.5,B));quad(q(-.5,A),q(-.5,B),q(.5,B),q(.5,A));
   g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();break}
  case'w':{g=new THREE.BufferGeometry();const v=[-.5,0,-.5,.5,0,0,-.5,0,.5];v.push(...[-.5,0,.5,.5,0,0,-.5,0,-.5]);g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();break}}
 if(g.index)g=g.toNonIndexed();return R3BASE[k]=g}
const _c3=typeof THREE!=='undefined'?new THREE.Color():null;
// Realistische Tarnfarben: Teamfarbe nur als Anteil, dazu klare Teammarkierung
const _cA=typeof THREE!=='undefined'?new THREE.Color():null,_cB=typeof THREE!=='undefined'?new THREE.Color():null,R3MIX={};
function r3Camo(){const c=G&&G.opts&&G.opts.climate;return c==='desert'?[0xa8946a,0x7c6c4c]:c==='arctic'||c==='snow'?[0xb9bec2,0x8a9095]:[0x737a58,0x50563e]}
function r3Mix(base,tc,w){const k=base+'|'+tc+'|'+w;if(R3MIX[k])return R3MIX[k];_cA.set(base);_cB.set(tc);_cA.lerp(_cB,w);return R3MIX[k]='#'+_cA.getHexString()}
function r3Col(cl,T){const md=R3.cmode;if(md==='u'){const cm=r3Camo();if(cl==='T')return r3Mix(cm[0],T.m,.26);if(cl==='D')return r3Mix(cm[1],T.d,.26);if(cl==='L'||cl==='P')return T.m}
 else if(md==='i'){if(cl==='T')return r3Mix(r3Camo()[0],T.m,.35);if(cl==='D'||cl==='L'||cl==='P')return T.m}
 else if(md==='b'){if(cl==='T')return r3Mix(0x9a978c,T.m,.5);if(cl==='D')return r3Mix(0x6c6a62,T.d,.45);if(cl==='L'||cl==='P')return T.l}
 if(cl==='T'||cl==='P')return T.m;if(cl==='D')return T.d;if(cl==='L')return T.l;return cl}
// Teammarkierung oben auf Fahrzeugen (über der Mitte)
function r3Plate(L){if(!L||!L.length)return L;let top=-1e9;for(const p of L){if(Math.abs(p[1])<7&&Math.abs(p[3])<7){const ty=p[2]+(p[5]||0)/2;if(ty>top)top=ty}}if(top<-1e8)return L;return L.concat([B3(-1,top+.25,0,5.5,.5,5.5,'P'),B3(-1,top+.3,0,6.4,.4,1,0xf4f4f0)])}
// Teil: [form,x,y,z,sx,sy,sz,farbe,ry,rx,rz]
function r3Merge(parts,T){let n=0;const gs=parts.map(p=>{const g=r3Base(p[0]);n+=g.attributes.position.count;return g});
 const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),nm=new THREE.Matrix3(),v=new THREE.Vector3();let o=0;
 parts.forEach((p,i)=>{const g=gs[i],pa=g.attributes.position,na=g.attributes.normal;e.set(p[9]||0,p[8]||0,p[10]||0);q.setFromEuler(e);m.compose(v.set(p[1],p[2],p[3]),q,new THREE.Vector3(p[4],p[5],p[6]));nm.getNormalMatrix(m);
  _c3.set(r3Col(p[7],T));{const vr=1+(((i*7919+p[4]*13+p[6]*7)%17)/17-.5)*.12;_c3.multiplyScalar(vr)}for(let j=0;j<pa.count;j++){v.fromBufferAttribute(pa,j).applyMatrix4(m);P[o*3]=v.x;P[o*3+1]=v.y;P[o*3+2]=v.z;v.fromBufferAttribute(na,j).applyMatrix3(nm).normalize();N[o*3]=v.x;N[o*3+1]=v.y;N[o*3+2]=v.z;C[o*3]=_c3.r;C[o*3+1]=_c3.g;C[o*3+2]=_c3.b;o++}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeBoundingSphere();return g}

// Kurzformen
const B3=(x,y,z,sx,sy,sz,c,ry)=>['b',x,y,z,sx,sy,sz,c,ry||0];
const CY3=(x,y,z,r,h,c,k)=>[k||'c',x,y,z,r*2,h,r*2,c];
const BR3=(x,y,z,r,len,c,el)=>{el=el||0;return['c',x+Math.cos(el)*len/2,y+Math.sin(el)*len/2,z,r*2,len,r*2,c,0,0,el-PI/2]};
const WH3=(x,y,z,r,w,c)=>['c',x,y,z,r*2,w,r*2,c,0,PI/2,0];
const SP3=(x,y,z,rx,ry,rz,c)=>['s',x,y,z,rx*2,ry*2,rz*2,c];
const CO3=(x,y,z,r,h,c,k)=>[k||'o',x,y,z,r*2,h,r*2,c];
const PR3=(x,y,z,sx,sy,sz,c,ry)=>['p',x,y,z,sx,sy,sz,c,ry||0];
const TRK=0x1e2226,DRK=0x2b3036,GRY=0x8d949b,MET=0xb9c0c6,LGT=0xd9dee2,GLS=0x86c9ff,OLV=0x4e5a3e,WHT=0xeceff1,CON=0xa7a196;
function trk3(L,W,h){const z=W/2-2.6,a=[B3(0,h/2,-z,L,h,5.2,TRK),B3(0,h/2,z,L,h,5.2,TRK),B3(L/2-1,h/2,-z,2,h*.8,5.4,DRK),B3(L/2-1,h/2,z,2,h*.8,5.4,DRK),B3(0,h+.4,-z,L+1,.8,6,'D'),B3(0,h+.4,z,L+1,.8,6,'D')];const n=Math.max(4,Math.round(L/6));for(let i=0;i<n;i++){const x=-L/2+3+i*(L-6)/(n-1);a.push(WH3(x,h*.45,-z-.3,h*.42,5.4,0x3a3f43),WH3(x,h*.45,z+.3,h*.42,5.4,0x3a3f43))}return a}
const ANT3=(x,y,z,len)=>CY3(x,y+len/2,z,.22,len,0x1b1d20);
function whl3(xs,z,r){const a=[];for(const x of xs){a.push(WH3(x,r,-z,r,2.6,TRK),WH3(x,r,z,r,2.6,TRK))}return a}
function truck3(L,W,cab){return[...whl3([-L*.32,-L*.08,L*.3],W/2-1.4,3),B3(0,6,0,L,2.4,W-2,DRK),B3(L/2-cab/2,10,0,cab,7,W-2,'T'),B3(L/2-.6,11.5,0,.6,3.2,W-4,GLS)]}
function inf3(T,gun,ex){return{b:[B3(-1.9,6.8,0,1.4,3.2,2.8,0x4b4a38),B3(0,2.1,-1.1,1.8,4.2,1.5,OLV),B3(0,2.1,1.1,1.8,4.2,1.5,OLV),B3(0,6.4,0,2.4,4.4,3.6,'T'),B3(0,6.6,0,2.6,1.2,3.8,'D'),SP3(0,9.6,0,1.35,1.45,1.35,0xdcb08a),['d',0,9.9,0,3,2,3,'D'],
 B3(2.2,6.6,1.6,3.2,1,1,'T'),B3(gun/2+1.8,6.9,1.7,gun,1,1,DRK),...(ex||[])],s:1.5}}
function wingsT(x,z0,len,span,th,c){return['w',x,0,z0,len,th,span,c]}
// ----- Einheiten-Modelle (Vorwärts = +x) -----
const MU={
 rifle:T=>inf3(T,5),para:T=>inf3(T,5,[B3(-1.9,7,0,1.6,3.4,3,0x6b6450)]),gren:T=>inf3(T,4,[SP3(-1.8,6.2,0,1,1.6,1.4,0x5d6a48)]),
 rocket:T=>inf3(T,3,[BR3(-4,8.6,1.6,1,9,0x56664a)]),sniper:T=>inf3(T,8,[B3(0,6.4,0,2.8,4.6,3.9,0x5f6e3a)]),
 tank:T=>({b:[...trk3(28,20,5),B3(0,6.6,0,24,3.6,12,'T'),B3(10.5,6,0,4,2.6,12,'D'),B3(-12.4,7,0,1,2.4,9,0x2a2d30),B3(-9,8.6,-4,4,.6,3,0x545b4a),B3(-9,8.6,4,4,.6,3,0x545b4a)],t:[B3(-1,10.2,0,12,4.4,11,'T'),PR3(5,10.2,0,3,4.4,11,'T',0),B3(-1.5,12.6,0,8,.8,8,'L'),BR3(4.5,10.4,0,1.2,15,DRK),BR3(18,10.4,0,1.6,2.2,DRK),CY3(-4,13.4,3,1.4,1.2,DRK),ANT3(-6,12.4,-4,9),B3(-7.6,10.4,0,2.4,3.4,9,0x3b4034)]}),
 heavy:T=>({b:[...trk3(36,28,6),B3(0,8,0,32,4,18,'T'),B3(14,7.4,0,5,3,18,'D'),B3(-16.4,8.4,0,1,3,12,0x2a2d30)],t:[B3(-1,12.5,0,16,5.4,15,'T'),PR3(8,12.5,0,4,5.4,15,'T',0),B3(-1.5,15.4,0,11,.8,10,'L'),BR3(6,12.6,-3,1.3,18,DRK),BR3(6,12.6,3,1.3,18,DRK),CY3(-5,16.2,4,1.6,1.4,DRK),ANT3(-8,15,-5,10),B3(-9.6,12.6,0,3,4,12,0x3b4034)]}),
 scout:T=>({b:[...whl3([-6.5,6.5],6,3),B3(0,5.6,0,20,3.6,12,'T'),B3(7.5,5,0,6,2.6,11.4,'D'),B3(2.4,8.4,0,1,3.4,10.6,GLS),B3(-4,7.6,0,9,.6,11,DRK)],t:[CY3(-3,9.6,0,1.6,2,DRK),BR3(-2,10.2,0,.7,9,TRK)]}),
 harv:T=>({b:[...trk3(34,22,5),B3(-4,9.5,0,22,9,19,'T'),B3(-4,14.2,0,20,1.4,17,0xb57cff),B3(12,9.2,0,8,9,16,'D'),B3(15.8,10.6,0,.6,4,13,GLS),B3(17,3.4,0,4,3,20,MET)],s:1}),
 arty:T=>({b:[...trk3(30,18,5),B3(0,6.6,0,26,3.6,13,'T')],t:[B3(-4,10.4,0,13,5,12,'T'),BR3(1,11,0,1.3,20,DRK,.32),CY3(-4,13.4,0,2,1,'L')]}),
 aa:T=>({b:[...trk3(26,18,5),B3(0,6.6,0,22,3.6,12,'T')],t:[B3(-1,10.4,0,10,4.6,10,'T'),BR3(1,11,-3,.8,12,DRK,.6),BR3(1,11,3,.8,12,DRK,.6),B3(-5,14.6,0,4,3,6,GRY)]}),
 ewv:T=>({b:[...truck3(30,16,8),B3(-5,9,0,18,4,13,'T')],t:[CY3(-5,13,0,1,4,GRY),['d',-5,15.2,0,11,3,11,LGT,0,0,-.9],CY3(-5,18,0,.4,6,DRK)]}),
 mlrs:T=>({b:[...truck3(30,16,8),B3(-5,9,0,18,3,13,'T')],t:[B3(-5,13.4,0,16,6,12,'D',0),B3(3.1,13.4,0,.4,5.4,11,0x22262a)]}),
 cmlv:T=>({b:[...truck3(38,16,8),B3(-4,9,0,26,3,13,'T')],t:[BR3(-17,12.4,-3,2.3,28,LGT,.12),BR3(-17,12.4,3,2.3,28,LGT,.12),B3(-15,11,0,4,3,12,'D')]}),
 robot:T=>({b:[B3(-1,4,-6,4,8,4,DRK),B3(-1,4,6,4,8,4,DRK),B3(1,1,-6,8,2,5,TRK),B3(1,1,6,8,2,5,TRK),B3(0,10,0,6,4,14,GRY)],t:[B3(0,15,0,11,8,13,'T'),B3(4.5,16.5,0,3,3,7,0x30353b),B3(5.9,16.6,0,.4,1.2,5.4,0xff3b30),BR3(2,14,-9,1.6,11,DRK),BR3(2,14,9,1.6,11,DRK),B3(-4,20,0,4,2,6,'D')]}),
 boat:T=>({b:[B3(-1,2.5,0,20,4,10,'T'),PR3(11,2.5,0,6,4,10,'T',0),B3(-3,6,0,9,4,7,LGT),B3(-1,7,0,1,2.4,6.4,GLS)],t:[CY3(7,5.4,0,1.6,2,GRY),BR3(7,6,0,.6,6,DRK)]}),
 destroyer:T=>({b:[B3(-3,3,0,38,6,14,GRY),PR3(19,3,0,10,6,14,GRY),B3(-3,6.2,0,36,.6,13,0x6e757b),B3(-6,10,0,14,8,9,LGT),B3(-6,15,0,7,3,6,'T'),CY3(-12,13,0,1.8,7,DRK),CY3(-4,19,0,.4,7,DRK),B3(-2,8.5,0,1,3,8,GLS)],t:[]}),
 cruiser:T=>({b:[B3(-4,3.5,0,48,7,18,GRY),PR3(23,3.5,0,12,7,18,GRY),B3(-4,7.2,0,46,.6,17,0x6e757b),B3(-8,12,0,16,10,12,LGT),B3(-8,18,0,9,3,8,'T'),CY3(-16,15,0,2.2,8,DRK),CY3(-6,23,0,.5,9,DRK),B3(12,8,0,10,1.2,12,0x50575d),B3(-24,8,0,6,1,12,0x50575d)],t:[]}),
 sub:T=>({b:[BR3(-19,0,0,4,36,0x2c3238),CO3(18,0,0,4,4,0x2c3238),B3(2,5,0,7,5,2.6,'T'),CY3(1,9,0,.3,4,DRK),B3(-18,2,0,2,5,.6,DRK)],t:[]}),
 ssbn:T=>({b:[BR3(-24,0,0,5,46,0x262b30),CO3(23,0,0,5,4,0x262b30),B3(8,6,0,8,6,3,'T'),B3(-6,4.8,0,18,2,5,0x2f353b),B3(-23,2,0,2,6,.6,DRK)],t:[]}),
 lcu:T=>({b:[B3(0,2.4,0,30,4,14,GRY),B3(0,5,-6.4,30,3,1.2,'T'),B3(0,5,6.4,30,3,1.2,'T'),B3(15.5,4,0,1,5,12,0x6e757b),B3(-12,8,0,6,6,10,LGT)],t:[]}),
 lhd:T=>({b:[B3(-2,4,0,54,8,18,GRY),PR3(28,4,0,8,8,18,GRY),B3(0,8.4,0,60,.8,20,0x50575d),B3(0,8.9,0,52,.1,.6,WHT),B3(-6,14,7,14,10,4,LGT),B3(-6,20,7,6,3,3,'T'),CY3(-8,24,7,.4,6,DRK)],t:[]}),
 // Luft (Rotoren separat)
 heli:T=>({b:[SP3(2,0,0,8,4.6,4.4,'T'),BR3(-17,1,0,1.2,14,'T'),B3(-16,4,0,3,6,.8,'D'),B3(5.5,1,0,4,2.4,4.6,GLS),B3(0,-2,-5,6,1,1.2,DRK),B3(0,-2,5,6,1,1.2,DRK),B3(0,-1,0,4,.6,14,'D')],r:[[0,5.4,0]],rs:30}),
 chinook:T=>({b:[BR3(-14,1,0,4.4,28,'T'),SP3(14,1,0,3,4.2,4.4,'D'),B3(-14,6,0,4,6,3,'D'),B3(13,4,0,3,3,4,GLS),...whl3([-8,8],4,1.4).map(p=>(p[2]=-3.6,p))],r:[[13,7.6,0],[-14,10,0]],rs:32}),
 drone:T=>({b:[B3(0,0,0,7,2,7,'T'),B3(0,0,0,16,1,1.4,DRK,PI/4),B3(0,0,0,16,1,1.4,DRK,-PI/4),SP3(2,-1.2,0,1.2,1.2,1.2,0x111111)],r:[[5.7,1,5.7],[-5.7,1,5.7],[5.7,1,-5.7],[-5.7,1,-5.7]],rs:9}),
 ewd:T=>({b:[B3(0,0,0,7,2,7,'T'),B3(0,0,0,16,1,1.4,DRK,PI/4),B3(0,0,0,16,1,1.4,DRK,-PI/4),SP3(0,2,0,3,1.6,3,LGT),CY3(-2,3,0,.3,5,DRK)],r:[[5.7,1,5.7],[-5.7,1,5.7],[5.7,1,-5.7],[-5.7,1,-5.7]],rs:9}),
 fighter:T=>({b:[BR3(-13,0,0,2.4,24,'T'),CO3(13,0,0,2.4,5,'L','o'),wingsT(-2,0,16,22,1,'D'),wingsT(-12,0,7,10,1,'D'),B3(-10,4,-2,6,6,.6,'T',0),B3(-10,4,2,6,6,.6,'T',0),SP3(4,2,0,3,1.4,1.4,GLS)]}),
 bomber:T=>({b:[wingsT(-2,0,30,40,2.4,'T'),BR3(-12,.6,0,3,28,'D'),SP3(10,1.8,0,4,1.6,2.4,GLS),B3(-12,1.4,-7,6,2,3,DRK),B3(-12,1.4,7,6,2,3,DRK)]}),
 ucav:T=>({b:[wingsT(-1,0,22,30,1.8,'T'),SP3(2,1,0,6,2,4,'D'),B3(-7,1.2,0,4,1.6,6,DRK)]}),
 kami:T=>({b:[BR3(-6,0,0,1.6,12,'T'),CO3(6,0,0,1.6,2.4,0xff5040),wingsT(-2,0,7,14,.6,'D')]}),
 cargo:T=>({b:[BR3(-20,0,0,4.6,36,'T'),SP3(16,0,0,6,4.6,4.6,'T'),wingsT(0,0,12,46,1.2,'D'),B3(-18,6,0,7,10,1,'D'),B3(-20,9,0,5,1,14,'D'),BR3(1,-1.6,-11,2,7,DRK),BR3(1,-1.6,11,2,7,DRK),SP3(17,2,0,2,1.4,3.4,GLS)]})
};
const R3ROT=[B3(0,0,0,30,.4,1.8,0x222629),B3(0,0,0,1.8,.4,30,0x222629),CY3(0,0,0,1.2,1,DRK)],R3ROTS=[B3(0,0,0,7,.3,1,0x222629),B3(0,0,0,1,.3,7,0x222629)];
// ----- Gebäude-Modelle (Mitte = 0, Kachel = 32) -----
function slab3(w,h,c){return B3(0,1.5,0,w*TILE-2,3,h*TILE-2,c||CON)}
const MB={
 hq:T=>({b:[slab3(3,3),B3(0,14,32.2,64,2.6,.5,0x223344),B3(0,8,32.2,40,2.6,.5,0x223344),B3(36.2,14,0,.5,2.6,56,0x223344),B3(-10,30,10.2,30,2.4,.5,0x2a3d52),B3(0,12,0,72,18,64,'T'),B3(0,21.5,0,74,2,66,'D'),B3(-10,28,-6,36,12,32,LGT),B3(-10,34.5,-6,38,1.5,34,GRY),CY3(22,28,-14,6,16,GRY),['d',22,36,-14,14,5,14,LGT],CY3(-24,40,-14,.5,22,DRK),B3(-17,47,-14,10,6,.4,'T'),B3(0,8,33,20,12,1,0x2a2f35),B3(30,24,10,6,10,6,GLS)]}),
 power:T=>({b:[slab3(2,2),B3(-12,9,8,26,14,30,'T'),B3(-12,16.5,8,28,1.4,32,'D'),CY3(14,12,-10,10,22,LGT,'f'),CY3(14,23.4,-10,6.6,1,0x3d4248),CY3(14,10,14,7,16,LGT,'f'),B3(-24,7,-16,4,10,4,GRY),B3(14,6,-10,20.6,2,1,'T')]}),
 refinery:T=>({b:[slab3(3,3),B3(-20,13,-12,42,22,50,'T'),B3(-20,24.5,-12,44,1.6,52,'D'),CY3(24,15,-24,9,28,MET),['d',24,29,-24,18,6,18,MET],CY3(24,12,0,9,22,MET),['d',24,23,0,18,6,18,MET],B3(18,4,30,46,6,26,DRK),B3(18,7.4,30,40,1,20,0x9a64e0),CY3(-34,28,-28,2,22,GRY),B3(4,22,-12,10,2,2,GRY)]}),
 barracks:T=>({b:[slab3(2,2),['c',-2,8,0,30,48,30,'T',0,0,PI/2],B3(-2,1.5,0,48,3,30,'D'),B3(-2,6,15.2,10,10,1,0x30353b),CY3(22,14,-20,.5,26,DRK),B3(26,24,-20,8,5,.4,'T'),B3(20,4,18,6,4,6,0x7a6a48)]}),
 factory:T=>({b:[slab3(3,3),B3(41.2,18,-6,.5,4,56,0x2a3d52),B3(-41.2,18,-6,.5,4,56,0x2a3d52),B3(0,13,-6,82,24,64,'T'),PR3(-28,30,-6,26,10,64,'D',PI/2),PR3(0,30,-6,26,10,64,'D',PI/2),PR3(28,30,-6,26,10,64,'D',PI/2),B3(0,10,26,30,18,2,0x2a2f35),B3(0,20,27.2,32,2,1,0xffc33a),CY3(-34,36,-30,4,30,GRY),CY3(-34,52,-30,4.6,2,'D')]}),
 shipyard:T=>({b:[B3(0,-1,-30,92,6,30,CON),B3(-38,-1,10,14,6,70,CON),B3(38,-1,10,14,6,70,CON),B3(0,10,-34,40,16,22,'T'),B3(0,18.5,-34,42,1.4,24,'D'),CY3(-38,18,30,2,36,0xffc33a),B3(-24,36,30,30,2.4,2.4,0xffc33a),CY3(-12,28,30,.3,16,DRK)]}),
 radar:T=>({b:[slab3(2,2),B3(-10,8,10,26,14,26,'T'),B3(-10,15.5,10,28,1.4,28,'D'),B3(10,14,-8,4,26,4,GRY),B3(10,14,-8,10,1,10,GRY)],a:[['d',0,0,0,22,6,22,LGT,0,0,-1.2],CY3(0,0,0,1,6,DRK)],ap:[10,30,-8],as:1.6}),
 turret:T=>({b:[CY3(0,3,0,13,6,CON,'c6'),CY3(0,7,0,10,2,GRY)],t:[CY3(0,10.5,0,8,5,'T','c6'),CY3(0,13.3,0,5,1,'L','c6'),BR3(5,10.5,0,1.4,15,DRK)]}),
 mg:T=>({b:[CY3(0,2.5,0,12,5,0xb3a37a),CY3(0,5.5,0,9,1.2,0x8e7f58)],t:[SP3(0,8,0,4,3,4,'T'),BR3(2,8.4,0,.7,11,TRK)]}),
 sam:T=>({b:[CY3(0,3,0,12,6,CON,'c6')],t:[B3(0,8.5,0,6,5,6,GRY),B3(1,13,0,14,6,12,LGT,0),B3(8.2,13,-3,.4,4.6,4.4,0x2a2e33),B3(8.2,13,3,.4,4.6,4.4,0x2a2e33),B3(-6,13,0,1,6,12,'T')]}),
 flakt:T=>({b:[CY3(0,6,0,13,12,CON,'c6'),CY3(0,12.6,0,14,1.4,GRY)],t:[SP3(0,15,0,7,5,7,'T'),BR3(3,15.5,-3,1,13,DRK,.35),BR3(3,15.5,3,1,13,DRK,.35)]}),
 patriot:T=>({b:[slab3(2,2),B3(-16,7,16,22,10,22,'T'),B3(-16,14,16,10,4,10,LGT)],t:[B3(0,8,0,10,6,10,DRK),B3(4,16,0,24,8,20,LGT,0),B3(-8,16,0,2,8,20,'T')],tp:[10,0,-8],tr:-.5}),
 airfield:T=>({b:[B3(0,1,0,94,2,94,0x6c7176),B3(0,2.1,6,90,.3,30,0x3a3f44),...[-36,-18,0,18,36].map(x=>B3(x,2.4,6,10,.2,2,WHT)),B3(-26,12,-30,36,20,26,'T'),['c',-26,22,-30,20,36,26,'D',0,0,PI/2],CY3(34,16,-34,4,30,LGT),B3(34,33,-34,12,6,12,GLS),B3(34,36.6,-34,13,1.2,13,DRK)]}),
 tech:T=>({b:[slab3(3,3),B3(0,14,34.2,64,3,.5,0x2a3d52),B3(0,8,34.2,64,3,.5,0x2a3d52),B3(0,12,6,72,20,56,'T'),B3(0,22.6,6,74,1.6,58,'D'),['d',-6,23,0,40,24,40,GLS],CY3(28,30,-20,1,22,GRY),SP3(28,42,-20,3,3,3,0x6de0ff),B3(24,10,34,20,14,2,LGT)]}),
 silo:T=>({b:[B3(0,3,0,60,6,60,CON),CY3(0,6.4,0,20,1.2,0x4d5258),B3(0,6.6,-21,36,.6,6,0xffc33a),B3(0,6.6,21,36,.6,6,0xffc33a),B3(-26,10,-24,8,8,8,'T'),CY3(0,7.2,0,15,.6,'D')]}),
 abm:T=>({b:[slab3(2,2),B3(-12,9,-10,24,16,24,'T'),B3(-12,17.6,-10,26,1.4,26,'D'),B3(-12,20,-10,18,8,2,LGT),...[[12,12],[22,12],[12,22],[22,22]].map(([x,z])=>CY3(x-6,9,z-6,3,16,MET)),...[[12,12],[22,12],[12,22],[22,22]].map(([x,z])=>CO3(x-6,19,z-6,3,4,'T'))]}),
 cmbat:T=>({b:[slab3(2,2),B3(-14,8,14,24,12,22,'T'),B3(-14,14.6,14,26,1.4,24,'D')],t:[B3(0,6,0,12,6,12,DRK),B3(0,12,-5,26,5,5,LGT,0),B3(0,12,0,26,5,5,LGT,0),B3(0,12,5,26,5,5,LGT,0),B3(13,12,0,.4,5,15,0x2a2e33)],tp:[8,0,-6],tr:-.35}),
 tesla:T=>({b:[CY3(0,3,0,12,6,CON,'c6'),CY3(0,14,0,5,18,0x5a6068,'f'),...[9,14,19,24].map(y=>CY3(0,y,0,6.5,1.6,0xc08040)),CY3(0,28,0,3,4,GRY)],g:[SP3(0,33,0,6,6,6,0x9fd2ff)]}),
 house:T=>({b:[B3(0,6,0,22,12,18,0xd8c9a6),PR3(0,16,0,24,8,21,0xa4452f,PI/2),B3(0,4,9.2,5,8,.6,0x5c3b22),B3(-6,8,9.2,4,4,.6,GLS),CY3(6,21,-4,1.6,6,0x8a6a58)]}),
 house2:T=>({b:[B3(0,8,0,24,16,20,0xc9c2b5),PR3(0,20,0,26,8,22,0x3f4a5a,0),B3(0,5,10.2,6,10,.6,0x4a3020),B3(-7,11,10.2,4,4,.6,GLS),B3(7,11,10.2,4,4,.6,GLS)]}),
 flat:T=>({b:[B3(0,21,0,56,42,48,0xbdb8ad),B3(0,42.6,0,58,1.4,50,0x7a756c),...[8,16,24,32,40].map(y=>B3(0,y,24.2,50,3,.6,0x5a7a96)),...[8,16,24,32,40].map(y=>B3(28.2,y,0,.6,3,40,0x5a7a96)),B3(-14,46,-10,10,6,10,GRY)]}),
 church:T=>({b:[B3(6,10,0,40,20,26,0xe2dccd),PR3(6,24,0,42,10,28,0x7a3528,0),B3(-20,18,0,14,36,14,0xe2dccd),CO3(-20,44,0,9,18,0x3c6a52,'o4'),B3(-20,56,0,.8,6,.8,0xffd34d),B3(-20,57,0,.8,.8,3.4,0xffd34d),B3(-12.8,8,0,.6,10,6,0x5c3b22)]}),
 camp:T=>({b:[CO3(-14,7,-12,12,14,0x6b6a3c,'o4'),CO3(14,6,-8,10,12,0x5a5234,'o4'),PR3(-8,5,16,20,10,14,0x7a6a48,0),B3(16,3,16,8,6,8,0x6b4a2a),B3(20,2.5,6,6,5,6,0x5c4026),CY3(4,1,2,4,1.4,0x3a3a3a),CY3(-26,10,24,.4,20,DRK),B3(-22,18,24,8,5,.3,0x111111)],g:[CO3(4,4,2,2.4,5,0xff9a3a)]})
};
// ----- Erz -----
const MO=[CO3(0,4,0,4,9,0xb57cff,'o4'),CO3(4,3,3,3,6,0x8f5ae0,'o4'),CO3(-4,2.6,2,2.6,5.4,0xd0a6ff,'o4'),CO3(2,2.4,-4,2.4,5,0x7fe0d0,'o4'),CO3(-3,2,-3,2,4,0xa070f0,'o4')];
// ----- Bäume -----
const MT={
 pine:[CY3(0,3,0,1.2,6,0x5a3e26),CO3(0,9,0,7,10,0x2f5a32),CO3(0,14,0,5.4,8,0x366b3a),CO3(0,18.5,0,3.6,6,0x3d773f)],
 snow:[CY3(0,3,0,1.2,6,0x5a3e26),CO3(0,9,0,7,10,0x3b5b44),CO3(0,14,0,5.4,8,0xe6eef2),CO3(0,18.5,0,3.6,6,0xf4f8fa)],
 oak:[CY3(0,4,0,1.4,8,0x5e4329),SP3(0,12,0,7,6,7,0x3f7a34),SP3(2.6,14.5,1.6,4.6,4,4.6,0x4f8c3c),SP3(-2.6,13.6,-1.6,4.4,3.8,4.4,0x35692d)],
 palm:[['c',1,6,0,2,12,2,0x8a6a40,0,0,-.18],...[0,1.26,2.51,3.77,5.03].map(a=>B3(1.8+Math.cos(a)*4.4,12,Math.sin(a)*4.4,9,.5,2.4,0x3f8a3a,-a)),SP3(2,12,0,1.6,1.4,1.6,0x6b4a2a)],
 jung:[CY3(0,5,0,1.6,10,0x4e3a26),SP3(0,14,0,8.5,6,8.5,0x2d6a2a),SP3(3,17,2,5,4,5,0x3b7c32),SP3(-3,16,-2,5,4,5,0x2a5f28)]
};
function r3Geo(key,mk){let g=R3.geo.get(key);if(!g){g=mk();R3.geo.set(key,g)}return g}
function r3Slot(key,mk,mat){let o=R3.inst.get(key);if(!o){o={g:r3Geo(key,mk),m:null,cap:0,n:0,mat:mat||R3.mat};R3.inst.set(key,o)}return o}
function r3Put(o,x,y,z,ry,s,sy,kc,tq){if(o.n>=o.cap){const cap=Math.max(16,o.cap*2),m=new THREE.InstancedMesh(o.g,o.mat,cap);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);m.instanceColor.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=o.mat!==R3.glow;m.receiveShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  if(o.m){m.instanceColor.array.set(o.m.instanceColor.array.subarray(0,o.n*3))}
  if(o.m){m.instanceMatrix.array.set(o.m.instanceMatrix.array.subarray(0,o.n*16));R3.scene.remove(o.m);o.m.dispose()}o.m=m;o.cap=cap;R3.scene.add(m)}
 const M=R3.m4.makeRotationY(ry||0);if(s!==1||sy!==1)M.scale(R3.v3.set(s,sy,s));if(tq)M.premultiply(R3.m5.makeRotationFromQuaternion(tq));M.setPosition(x,y,z);const k=kc===undefined?1:kc;o.m.instanceColor.setXYZ(o.n,k,k,k);o.m.setMatrixAt(o.n++,M)}
const _tq=typeof THREE!=='undefined'?new THREE.Quaternion():null,_up=typeof THREE!=='undefined'?new THREE.Vector3(0,1,0):null,_nv=typeof THREE!=='undefined'?new THREE.Vector3():null;
function r3Tilt(x,y){const hx=r3H(x+9,y)-r3H(x-9,y),hz=r3H(x,y+9)-r3H(x,y-9);if(Math.abs(hx)+Math.abs(hz)<.15)return null;_nv.set(-hx/18,1,-hz/18).normalize();return _tq.setFromUnitVectors(_up,_nv)}
function r3H(x,y){if(!R3.hv)return 0;const fx=clamp(x/TILE,0,MW-.001),fy=clamp(y/TILE,0,MH-.001),ix=fx|0,iy=fy|0,ax=fx-ix,ay=fy-iy,V=R3.VW,h=R3.hv,i=iy*V+ix;return(h[i]*(1-ax)+h[i+1]*ax)*(1-ay)+(h[i+V]*(1-ax)+h[i+V+1]*ax)*ay}
function r3Mark(x,y,r){if(!R3.ok)return;if(!isFinite(x)||!isFinite(y)){R3.full=true;return}const d=R3.dr;if(!d)R3.dr={x0:x-r,y0:y-r,x1:x+r,y1:y+r};else{d.x0=Math.min(d.x0,x-r);d.y0=Math.min(d.y0,y-r);d.x1=Math.max(d.x1,x+r);d.y1=Math.max(d.y1,y+r)}}
// Nur den geänderten Ausschnitt der Geländetextur neu hochladen (schont das iPhone)
function r3Flush(){if(!R3.dr&&!R3.full)return;const now=performance.now();if(now-R3.texT<450)return;R3.texT=now;const d=R3.dr;R3.dr=null;
 if(R3.full||!d){R3.full=false;R3.tex.needsUpdate=true;return}
 const W=terrainCv.width,H=terrainCv.height,x=clamp(Math.floor(d.x0*TS)-2,0,W),y=clamp(Math.floor(d.y0*TS)-2,0,H),x1=clamp(Math.ceil(d.x1*TS)+2,0,W),y1=clamp(Math.ceil(d.y1*TS)+2,0,H),w=x1-x,h=y1-y;if(w<=0||h<=0)return;
 const pr=R3.rd.properties.get(R3.tex);if(!pr.__webglTexture||w*h>W*H*.3){R3.tex.needsUpdate=true;return}
 try{const gl=R3.rd.getContext(),img=terrainCv.getContext('2d').getImageData(x,y,w,h);R3.rd.state.bindTexture(gl.TEXTURE_2D,pr.__webglTexture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.texSubImage2D(gl.TEXTURE_2D,0,x,H-y-h,w,h,gl.RGBA,gl.UNSIGNED_BYTE,img.data);gl.generateMipmap(gl.TEXTURE_2D)}catch(e){R3.tex.needsUpdate=true}}
// ----- Detail-Normalen (nahtlos kachelbares Rauschen) -----
function r3NormTile(n,amp,seed,oct){const h=new Float32Array(n*n);for(const[f,a]of oct){const g=new Float32Array(f*f);for(let i=0;i<f*f;i++)g[i]=hash2(i*3+seed,f*7+seed);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const fx=x/n*f,fy=y/n*f,ix=fx|0,iy=fy|0,ax=fx-ix,ay=fy-iy,sx=ax*ax*(3-2*ax),sy=ay*ay*(3-2*ay),x1=(ix+1)%f,y1=(iy+1)%f;
   h[y*n+x]+=a*((g[iy*f+ix]*(1-sx)+g[iy*f+x1]*sx)*(1-sy)+(g[y1*f+ix]*(1-sx)+g[y1*f+x1]*sx)*sy)}}
 const cv=document.createElement('canvas');cv.width=cv.height=n;const cx=cv.getContext('2d'),im=cx.createImageData(n,n),d=im.data;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(h[y*n+(x+1)%n]-h[y*n+(x-1+n)%n])*amp,dy=(h[((y+1)%n)*n+x]-h[((y-1+n)%n)*n+x])*amp,l=Math.hypot(dx,dy,1),i=(y*n+x)*4;d[i]=(-dx/l*.5+.5)*255;d[i+1]=(dy/l*.5+.5)*255;d[i+2]=(1/l*.5+.5)*255;d[i+3]=255}
 cx.putImageData(im,0,0);return cv}
function r3DetailTex(){if(R3.detCv)return R3.detCv;const tile=r3NormTile(64,7,11,[[4,.5],[8,.3],[16,.2]]),N=2048,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d');c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,N,N);return R3.detCv=cv}
// ----- Karte aufbauen -----
function r3BuildMap(){const sc=R3.scene;for(const o of R3.mapObjs||[]){sc.remove(o);if(o.geometry&&!o.keepGeo)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();if(o.material.normalMap&&o.material.normalMap!==R3.watN)o.material.normalMap.dispose();o.material.dispose()}}R3.mapObjs=[];
 for(const o of R3.inst.values()){if(o.m){sc.remove(o.m);o.m.dispose()}}R3.inst.clear();for(const g of R3.geo.values())g.dispose();R3.geo.clear();
 const VW=MW+1,VH=MH+1,hv=new Float32Array(VW*VH),bv=new Uint8Array(VW*VH),TH=[-9,-3.5,-.4,0,9,19,0];
 // Felsgebiete als Gebirge: je weiter im Inneren, desto höher, mit Graten
 const rkD=new Uint8Array(NN),rkH=new Float32Array(NN);{const q=[];for(let i=0;i<NN;i++){if(terr[i]!==T_ROCK)continue;const x=i%MW,y=(i/MW)|0;let edge=false;for(let k=0;k<4;k++){const nx=x+DX[k],ny=y+DY[k];if(!inb(nx,ny)||terr[ny*MW+nx]!==T_ROCK)edge=true}if(edge){rkD[i]=1;q.push(i)}}
  for(let h=0;h<q.length;h++){const c=q[h],x=c%MW,y=(c/MW)|0;for(let k=0;k<4;k++){const nx=x+DX[k],ny=y+DY[k];if(!inb(nx,ny))continue;const n=ny*MW+nx;if(terr[n]===T_ROCK&&!rkD[n]){rkD[n]=rkD[c]+1;q.push(n)}}}
  const vn=(x,y)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);return lerp(lerp(hash2(ix,iy),hash2(ix+1,iy),sx),lerp(hash2(ix,iy+1),hash2(ix+1,iy+1),sx),sy)},rdg=(x,y)=>1-Math.abs(vn(x,y)*2-1);
  for(let i=0;i<NN;i++)if(terr[i]===T_ROCK){const x=i%MW,y=(i/MW)|0,d=rkD[i]-1,inn=Math.min(1,d/3),r1=rdg(x/5+.3,y/5+.7),r2=rdg(x/2.3+5,y/2.3+9);rkH[i]=12+Math.min(d,3)*9+(r1*r1*58+r2*16)*inn+hash2(x,y)*4}}
 for(let vy=0;vy<VH;vy++)for(let vx=0;vx<VW;vx++){let s=0,n=0,br=false;for(let dy=-1;dy<=0;dy++)for(let dx=-1;dx<=0;dx++){const x=vx+dx,y=vy+dy;if(x<0||y<0||x>=MW||y>=MH)continue;const ii=y*MW+x,t=terr[ii];if(t===T_BRIDGE)br=true;s+=t===T_ROCK?rkH[ii]:t===T_HIGH&&telev?9+Math.min(.06,Math.max(0,telev[ii]-HL))*60:(TH[t]||0);n++}let h=n?s/n:0;if(br){h=-1.8;bv[vy*VW+vx]=1}hv[vy*VW+vx]=h}
 // Brücken: Wasser direkt daneben nur knapp unter die Oberfläche, damit keine hohen Wände entstehen
 for(let vy=0;vy<VH;vy++)for(let vx=0;vx<VW;vx++){const i=vy*VW+vx;if(bv[i])continue;let nb=false;for(let dy=-1;dy<=1&&!nb;dy++)for(let dx=-1;dx<=1;dx++){const x=vx+dx,y=vy+dy;if(x>=0&&y>=0&&x<VW&&y<VH&&bv[y*VW+x]){nb=true;break}}if(nb)hv[i]=Math.max(hv[i],-1.7)}
 R3.hv=hv;R3.VW=VW;
 const g=new THREE.PlaneGeometry(WW,WH,MW*2,MH*2);g.rotateX(-PI/2);g.translate(WW/2,0,WH/2);const pa=g.attributes.position;
 for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getZ(i);let h=r3H(x,y);const tx=clamp(Math.floor(x/TILE),0,MW-1),ty=clamp(Math.floor(y/TILE),0,MH-1),tt=terr[ty*MW+tx];
  if(h>-.3&&tt!==T_BRIDGE&&!(x<1||y<1||x>WW-1||y>WH-1)){const n=hash2(Math.round(x/16),Math.round(y/16))-.5;h+=n*(tt===T_ROCK?7:tt===T_HIGH?1.8:1)}pa.setY(i,h)}g.computeVertexNormals();R3.brgMap=null;
 // Gebirge einfärben: Fels an Flanken und steilen Hängen, Schnee nur auf den Gipfeln
 {const na=g.attributes.normal,col=new Float32Array(pa.count*3);for(let i=0;i<pa.count;i++){const h=pa.getY(i),ny=na.getY(i);let r=1,gg=1,b=1;if(h>10){const snow=clamp((h-52)/22,0,1)*clamp((ny-.5)/.25,0,1),rk=1-snow,rc=[.58,.54,.5];r=lerp(1,rc[0],rk*clamp((h-10)/14,0,1));gg=lerp(1,rc[1],rk*clamp((h-10)/14,0,1));b=lerp(1,rc[2],rk*clamp((h-10)/14,0,1))}col[i*3]=r;col[i*3+1]=gg;col[i*3+2]=b}g.setAttribute('color',new THREE.BufferAttribute(col,3))}
 const tex=new THREE.CanvasTexture(terrainCv);tex.anisotropy=Math.min(4,R3.rd.capabilities.getMaxAnisotropy());R3.tex=tex;
 tex.encoding=THREE.sRGBEncoding;const det=new THREE.CanvasTexture(r3DetailTex());det.anisotropy=tex.anisotropy;const ter=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,vertexColors:true,color:0xe2e2e2,normalMap:det,normalScale:new THREE.Vector2(.75,.75),roughness:.94,metalness:0}));ter.receiveShadow=true;ter.castShadow=true;sc.add(ter);R3.ter=ter;R3.mapObjs.push(ter);
 const wg=new THREE.PlaneGeometry(WW+4000,WH+4000);wg.rotateX(-PI/2);wg.translate(WW/2,-1.3,WH/2);
 if(!R3.watN){R3.watN=new THREE.CanvasTexture(r3NormTile(256,14,5,[[4,.45],[8,.35],[16,.2]]));R3.watN.wrapS=R3.watN.wrapT=THREE.RepeatWrapping}const wn=R3.watN;wn.repeat.set((WW+4000)/220,(WH+4000)/220);
 const wat=new THREE.Mesh(wg,new THREE.MeshPhongMaterial({color:0x1c5a80,transparent:true,opacity:.42,shininess:140,specular:0xcfe6ff,normalMap:wn,normalScale:new THREE.Vector2(.55,.55),depthWrite:false}));wat.renderOrder=2;sc.add(wat);R3.mapObjs.push(wat);R3.wat=wat;
 const bg=new THREE.PlaneGeometry(WW+6000,WH+6000);bg.rotateX(-PI/2);bg.translate(WW/2,-12,WH/2);const bgm=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:0x0b1a26}));sc.add(bgm);R3.mapObjs.push(bgm);
 // Bäume (gleiche Positionen wie die gemalten Pflanzen)
 const kinds={};for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){const i=ty*MW+tx;if(!forest[i])continue;const bi=biome[i],n=bi===B_JUNG||bi===B_TAIGA?2:1;
  for(let k=0;k<n;k++){const px=tx*TILE+6+hash2(tx+k*3,ty+5)*20,py=ty*TILE+6+hash2(tx+3,ty+k*7)*20,sz=.75+hash2(tx*5+k,ty)*.5,hr=hash2(tx*7+k,ty*3);
   const kd=bi===B_SNOW?'snow':bi===B_TAIGA?'pine':bi===B_JUNG?(hr<.3?'palm':'jung'):(hr<.35?'pine':'oak');(kinds[kd]=kinds[kd]||[]).push([px,py,sz,hr*6.28])}}
 for(const kd in kinds){const L=kinds[kd],geo=r3Merge(MT[kd],TEAMCOL[0]),m=new THREE.InstancedMesh(geo,R3.matT,L.length);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;
  L.forEach((p,j)=>{const M=R3.m4.makeRotationY(p[3]);M.scale(R3.v3.set(p[2],p[2]*(.9+p[3]*.04),p[2]));M.setPosition(p[0],r3H(p[0],p[1])-.5,p[1]);m.setMatrixAt(j,M)});m.instanceMatrix.needsUpdate=true;sc.add(m);R3.mapObjs.push(m)}
 R3.map=terrainCv;R3.dr=null;R3.full=false;R3.texT=0;R3.shd=null}
// ----- Modell-Schlüssel -----
function r3UKey(type,part,T){return'u'+type+part+T.m}
function r3Mod(type,isB){const f=isB?MB[type]:MU[type];return f||null}
function r3Part(type,isB,part,T){const key=(isB?'b':'u')+type+'|'+part+'|'+T.m;
 return r3Slot(key,()=>{const md=r3Mod(type,isB)(T);let L=md[part];if(part==='r')L=type==='drone'||type==='ewd'?R3ROTS:R3ROT;
  const inf=!isB&&UT[type]&&UT[type].cls==='inf';R3.cmode=isB?(BT[type]&&BT[type].neutral||['house','house2','flat','church','camp'].includes(type)?'':'b'):inf?'i':'u';
  if(!isB&&!inf&&UT[type]&&UT[type].mv==='L'&&((part==='t'&&md.t&&md.t.length)||(part==='b'&&!(md.t&&md.t.length))))L=r3Plate(L);
  const g=r3Merge(L&&L.length?L:[B3(0,-999,0,.01,.01,.01,0)],T);R3.cmode='';return g},part==='g'?R3.glow:null)}
function r3Fallback(u){return u.d.mv==='A'?'drone':u.d.mv==='S'?'boat':u.d.cls==='inf'?'rifle':'tank'}
// ----- Zeichnen -----
function r3Draw(shx,shy){const rd=R3.rd;if(R3.map!==terrainCv)r3BuildMap();R3.el.style.display='block';
 const pr=S.gfx==='low'?1:Math.min(DPR,S.gfx==='ultra'?2:1.5);if(R3.pr!==pr||R3.w!==vw||R3.h!==vh){R3.pr=pr;R3.w=vw;R3.h=vh;rd.setPixelRatio(pr);rd.setSize(vw,vh,false)}
 const shd=S.gfx!=='low';if(R3.shd!==shd){R3.shd=shd;rd.shadowMap.enabled=shd;R3.sun.castShadow=shd;const ms=S.gfx==='ultra'?2048:1536;R3.sun.shadow.mapSize.set(ms,ms);if(R3.sun.shadow.map){R3.sun.shadow.map.dispose();R3.sun.shadow.map=null}R3.scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}
 r3Flush();
 const z=G.cam.z,cx=G.cam.x+vw/z/2-shx,cy=G.cam.y+vh/z/2-shy,cam=R3.cam;cam.left=-vw/2/z;cam.right=vw/2/z;cam.top=vh/2/z;cam.bottom=-vh/2/z;cam.position.set(cx,2000*R3K,cy+2000*R3C);cam.up.set(0,1,0);cam.lookAt(cx,0,cy);cam.updateProjectionMatrix();
 const sun=R3.sun;sun.position.set(cx-520,430,cy+170);sun.target.position.set(cx,0,cy);sun.target.updateMatrixWorld();
 if(shd){const R=Math.max(vw,vh/R3K)/z*.62+80,sc=sun.shadow.camera;if(Math.abs(sc.right-R)>1){sc.left=-R;sc.right=R;sc.top=R;sc.bottom=-R;sc.updateProjectionMatrix()}}
 const dk=typeof dayDark==='function'?dayDark():0;R3.wat.material.normalMap.offset.set(G.time*.011,G.time*.0065);
 for(const o of R3.inst.values())o.n=0;
 const me=grpBit(G.me);
 // Gebäude
 for(const b of G.blds){if(!allyOfMe(b.team)&&!(b.seen&me))continue;if(!onScreen(b.x,b.y,b.w*TILE+80))continue;if(!MB[b.type])continue;const T=TEAMCOL[b.team]||TEAMCOL[0],gh=b.d&&b.d.water?0:r3H(b.x,b.y),f=b.build<1?Math.max(.06,b.build):1;
  const bhr=b.hp/b.mhp;r3Put(r3Part(b.type,true,'b',T),b.x,gh,b.y,0,1,f,bhr<.5?.55+bhr*.9:1);if(f<1)continue;const md=MB[b.type];
  {const m=R3.mcache||(R3.mcache={});const mm=m[b.type]||(m[b.type]=md(T));
   if(mm.t){const tp=mm.tp||[0,0,0],a=(b.ta!=null?b.ta:(mm.tr||0));r3Put(r3Part(b.type,true,'t',T),b.x+tp[0],gh+tp[1],b.y+tp[2],-a,1,1)}
   if(mm.a){const ap=mm.ap,low=G.teams[b.team]&&G.teams[b.team].low;r3Put(r3Part(b.type,true,'a',T),b.x+ap[0],gh+ap[1],b.y+ap[2],low?0:-(G.time+(b.anim||0))*mm.as,1,1)}
   if(mm.g){const low=G.teams[b.team]&&G.teams[b.team].low;if(!low)r3Put(r3Part(b.type,true,'g',T),b.x,gh,b.y,0,1,1)}}}
 // Einheiten
 for(const u of G.units){if(!onScreen(u.x,u.y,70))continue;if(!isVis(u))continue;const ty=MU[u.type]?u.type:r3Fallback(u),T=TEAMCOL[u.team]||TEAMCOL[0],M=R3.mcache2||(R3.mcache2={}),mm=M[ty]||(M[ty]=MU[ty](T)),s=mm.s||1;
  let y=0;if(u.d.mv==='S'){y=u.d.cls==='sub'?(u.surfT>0||u.d.surf?-1.5:-3.2):-.6}else{y=Math.max(0,r3H(u.x,u.y))+(u.d.mv==='A'?(u.alt||0)*R3AH:0)}
  if(u.d.cls==='inf'&&u.moving)y+=Math.abs(Math.sin(G.time*12+u.id))*.8;
  const tq=u.d.mv==='L'&&u.d.cls!=='inf'?r3Tilt(u.x,u.y):null,hr=u.hp/u.mhp,kc=hr<.35?.62+hr:1;
  r3Put(r3Part(ty,false,'b',T),u.x,y,u.y,-u.a,s,s,kc,tq);
  if(mm.t&&mm.t.length)r3Put(r3Part(ty,false,'t',T),u.x,y,u.y,-(u.ta!=null?u.ta:u.a),s,s,kc,tq);
  if(mm.r){const ca=Math.cos(u.a),sa=Math.sin(u.a),rot=-G.time*(mm.rs||30)-(u.id||0);for(const p of mm.r){const ox=p[0]*ca-p[2]*sa,oz=p[0]*sa+p[2]*ca;r3Put(r3Part(ty,false,'r',T),u.x+ox,y+p[1],u.y+oz,rot,s,s)}}}
 // Erz
 {const V=viewR(),tx0=Math.max(0,Math.floor(V.x0/TILE)-1),ty0=Math.max(0,Math.floor(V.y0/TILE)-1),tx1=Math.min(MW-1,Math.ceil(V.x1/TILE)),ty1=Math.min(MH-1,Math.ceil(V.y1/TILE)+1),og=r3Slot('ore',()=>r3Merge(MO,TEAMCOL[0]));
  for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){const a=ore[y*MW+x];if(a>0){const l=a>400?3:a>250?2:a>110?1:0,h=hash2(x,y),px=x*TILE+16+(h-.5)*8,py=y*TILE+16+(hash2(y,x)-.5)*8;r3Put(og,px,r3H(px,py)-.3,py,h*6.28,.42+l*.14,.42+l*.18+h*.15)}}}
 if(typeof r3Extra==='function')r3Extra();
 // Bauvorschau
 r3Ghost();
 for(const o of R3.inst.values()){if(!o.m)continue;o.m.count=o.n;o.m.visible=o.n>0;if(o.n){o.m.instanceMatrix.needsUpdate=true;o.m.instanceColor.needsUpdate=true}}
 if(shd){R3.fc=(R3.fc||0)+1;R3.sun.shadow.autoUpdate=false;if(R3.fc%2===0||G.shake)R3.sun.shadow.needsUpdate=true}
 rd.render(R3.scene,cam)}
function r3Ghost(){const p=G.place;if(!p||!MB[p.type]){if(R3.ghost)R3.ghost.visible=false;return}const T=TEAMCOL[G.me]||TEAMCOL[0],key=p.type+T.m;
 if(!R3.ghost||R3.ghostK!==key){if(R3.ghost){R3.scene.remove(R3.ghost);R3.ghost.geometry.dispose()}const md=MB[p.type](T);R3.ghost=new THREE.Mesh(r3Merge([...md.b,...(md.t||[]).map(q=>{q=q.slice();const tp=md.tp||[0,0,0];q[1]+=tp[0];q[2]+=tp[1];q[3]+=tp[2];return q})],T),R3.ghostMat);R3.ghost.renderOrder=3;R3.ghostK=key;R3.scene.add(R3.ghost)}
 const d=BT[p.type],x=(p.tx+d.w/2)*TILE,y=(p.ty+d.h/2)*TILE;R3.ghost.position.set(x,d.water?0:r3H(x,y)+.3,y);R3.ghost.visible=true;R3.ghostMat.color.setHex(p.ok?0xffffff:0xff6a5c)}
// ----- 2D-Ergänzungen über den 3D-Modellen -----
function r3Lift(h){return h*R3C/R3K}
function drawBldOv(c,b){if(b.build<1){c.strokeStyle='rgba(69,200,255,.8)';c.lineWidth=1;c.strokeRect(b.tx*TILE,b.ty*TILE,b.w*TILE,b.h*TILE);return}
 const bx=b.tx*TILE,by=b.ty*TILE,low=G.teams[b.team]&&G.teams[b.team].low,t=G.time+(b.anim||0);
 if(b.type==='abm'||b.type==='silo'){c.fillStyle='rgba(0,0,0,.6)';c.fillRect(bx+6,by+b.h*TILE-4,52,4);c.fillStyle=b.charge>=1?(b.type==='silo'?'#ff4030':'#6dffa0'):(b.type==='silo'?'#ffcc33':'#45c8ff');c.fillRect(bx+6,by+b.h*TILE-4,52*(b.charge||0),4)}
 c.globalCompositeOperation='lighter';
 if(b.type==='tesla'){const k=low?.15:.45+Math.sin(t*7)*.2+(b.flash>0?.5:0),ly=b.y-r3Lift(33);c.globalAlpha=Math.min(1,k);c.drawImage(SPR.blue,b.x-16,ly-16,32,32);c.globalAlpha=1;
  if(!low&&R()<.3){c.strokeStyle='rgba(170,210,255,.85)';c.lineWidth=1;c.beginPath();const a=R()*7;c.moveTo(b.x,ly);c.lineTo(b.x+Math.cos(a)*8+(R()-.5)*3,ly+Math.sin(a)*8);c.lineTo(b.x+Math.cos(a)*14,ly+Math.sin(a)*14);c.stroke()}}
 else if(b.type==='power'&&!low){c.globalAlpha=.35+Math.sin(t*3)*.12;c.drawImage(SPR.fire,b.x+4,b.y-10-r3Lift(24),20,14);c.globalAlpha=1}
 else if(b.type==='hq'&&Math.sin(t*4)>0)c.drawImage(SPR.fire,b.x-30,b.y-14-r3Lift(52),10,10);
 else if(b.type==='camp'){c.globalAlpha=.6+Math.sin(t*9)*.2;c.drawImage(SPR.fire,b.x-6,b.y-4-r3Lift(6),20,20);c.globalAlpha=1}
 if(b.flash>0){const a=b.ta||0,r=b.w*TILE*.5+4,h=b.type==='flakt'?15:b.type==='mg'?8:11;c.drawImage(SPR.fire,b.x+Math.cos(a)*r-7,b.y+Math.sin(a)*r-r3Lift(h)-7,14,14)}
 c.globalCompositeOperation='source-over';
 if(b.lvl>1){c.fillStyle='#ffd34d';c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=.8;for(let i=0;i<b.lvl-1;i++){const sx=bx+6+i*9,sy=by+b.h*TILE-8;c.beginPath();star(c,sx,sy,4,1.8,5);c.fill();c.stroke()}}
 if(low&&b.d.pw<0&&Math.sin(G.time*5)>0){c.fillStyle='#ffcf3a';c.font='bold 13px sans-serif';c.textAlign='center';c.fillText('⚡',b.x,b.y-r3Lift(20))}}
function unitOv(c,u){if(!(u.flash>0))return;const a=u.ta!=null?u.ta:u.a,r=(u.d.cls==='inf'?6:u.d.r+6),h=u.d.cls==='inf'?9:u.d.mv==='A'?(u.alt||0)*R3AH:u.d.cls==='heavy'?12:10;
 c.globalCompositeOperation='lighter';c.drawImage(SPR.fire,u.x+Math.cos(a)*r-6,u.y+Math.sin(a)*r-r3Lift(h)-6,12,12);c.globalCompositeOperation='source-over'}
// Änderungen an der Geländetextur (Krater, Wracks, Blut, Trümmer, Straßen) in 3D übernehmen
{const RAD={scorch:a=>(+a[2]||30)+6,rubbleFx:a=>(+a[2]||2)*TILE*.9+10,wreck:()=>44,bloodDecal:a=>(+a[2]||1)*24+16};
 for(const fn of['scorch','rubbleFx','wreck','bloodDecal','paveCity']){const o=window[fn];if(typeof o==='function')window[fn]=function(){const r=o.apply(this,arguments);if(fn==='paveCity')R3.full=true;else r3Mark(+arguments[0],+arguments[1],RAD[fn](arguments));return r}}}
