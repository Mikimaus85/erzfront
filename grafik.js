'use strict';
// ===== Grafik 5.0 – neue Darstellung über render3d.js (reine Optik, Spiellogik unverändert) =====
// Bausteine mit gebrochenen Kanten und Schattierung, Material-Shader, Gelände mit Detailtexturen,
// Wasser, Bäume, Gras, Partikel auf der Grafikkarte, HDR mit Leuchten, automatische Auflösung.
const R4={ok:typeof THREE!=='undefined',res:1,ema:1/60,lastT:0,adT:0,noAdapt:false};
const R4Q={low:{pr:1,sm:0,bloom:0,grass:0,ms:4},high:{pr:2,sm:2048,bloom:1,grass:12,ms:4},ultra:{pr:3,sm:3072,bloom:1,grass:26,ms:4}};
function r4q(){return R4Q[S.gfx]||R4Q.high}
const U4={t:{value:0},night:{value:0},dirt:{value:null},camo:{value:null},snow:{value:0},world:{value:null},tDet:{value:null},tD:{value:null},tN1:{value:null},tN2:{value:null},tSplat:{value:null},tH:{value:null},tMask:{value:null},tLeaf:{value:null},tW:{value:null},snowH:{value:44},mapN:{value:null}};
if(R4.ok){U4.dirt.value=new THREE.Color(.2,.15,.09);U4.camo.value=new THREE.Color(.5,.55,.45);U4.world.value=new THREE.Vector2(1,1);U4.mapN.value=new THREE.Vector2(1,1)}
// ---------- Rauschen und Detailtexturen ----------
function t4noise(n,seed,oct){const h=new Float32Array(n*n);let mn=9,mx=-9;for(const[fx,a,fy0]of oct){const fy=fy0||fx,g=new Float32Array(fx*fy);for(let i=0;i<g.length;i++)g[i]=hash2(i*3+seed,fx*7+seed*5);
  for(let y=0;y<n;y++){const py=y/n*fy,iy=py|0,ay=py-iy,sy=ay*ay*(3-2*ay),r0=iy*fx,r1=((iy+1)%fy)*fx;for(let x=0;x<n;x++){const px=x/n*fx,ix=px|0,ax=px-ix,sx=ax*ax*(3-2*ax),x1=(ix+1)%fx;h[y*n+x]+=a*((g[r0+ix]*(1-sx)+g[r0+x1]*sx)*(1-sy)+(g[r1+ix]*(1-sx)+g[r1+x1]*sx)*sy)}}}
 for(let i=0;i<h.length;i++){if(h[i]<mn)mn=h[i];if(h[i]>mx)mx=h[i]}for(let i=0;i<h.length;i++)h[i]=(h[i]-mn)/(mx-mn);return h}
function t4voro(n,cells,seed){const o=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const px=x/n*cells,py=y/n*cells,ix=px|0,iy=py|0;let d1=9,d2=9;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const cx=(ix+i+cells)%cells,cy=(iy+j+cells)%cells,dx=ix+i+hash2(cx+seed,cy)-px,dy=iy+j+hash2(cy,cx+seed*3)-py,d=dx*dx+dy*dy;if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}o[y*n+x]=Math.min(1,(Math.sqrt(d2)-Math.sqrt(d1))*2.2)}return o}
function t4canvas(n,draw){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});draw(x,n);const d=x.getImageData(0,0,n,n).data,o=new Float32Array(n*n);for(let i=0;i<o.length;i++)o[i]=d[i*4]/255;return o}
function t4tex(n,ch,srgb,near){const d=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++)for(let k=0;k<4;k++)d[i*4+k]=ch[k]?clamp(ch[k][i],0,1)*255:255;const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
function t4nrm(h,n,amp){const X=new Float32Array(n*n),Y=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;X[i]=.5-(h[y*n+(x+1)%n]-h[y*n+(x-1+n)%n])*amp;Y[i]=.5-(h[((y+1)%n)*n+x]-h[((y-1+n)%n)*n+x])*amp}return[X,Y]}
function mean4(h){let s=0;for(let i=0;i<h.length;i+=7)s+=h[i];s/=Math.ceil(h.length/7);for(let i=0;i<h.length;i++)h[i]=clamp(h[i]*.5/s,0,1);return h}
function r4Textures(){if(U4.tD.value)return;const n=512,N=n*n;
 const grass=t4canvas(n,(c)=>{c.fillStyle='#2c2c2c';c.fillRect(0,0,n,n);c.lineCap='round';for(let i=0;i<15000;i++){const x=hash2(i,1)*n,y=hash2(i,2)*n,a=hash2(i,3)*6.283,l=7+hash2(i,4)*17,k=i/15000,g=(38+k*120+hash2(i,5)*80)|0;c.strokeStyle=`rgb(${g},${g},${g})`;c.lineWidth=.9+hash2(i,6)*1.3;const dx=Math.cos(a)*l,dy=Math.sin(a)*l;for(const ox of x<26?[0,n]:x>n-26?[0,-n]:[0])for(const oy of y<26?[0,n]:y>n-26?[0,-n]:[0]){c.beginPath();c.moveTo(x+ox,y+oy);c.quadraticCurveTo(x+ox+dx*.6,y+oy+dy*.5,x+ox+dx,y+oy+dy+(hash2(i,7)-.5)*8);c.stroke()}}});
 const cl=t4noise(n,3,[[5,.5],[11,.3],[23,.2]]);for(let i=0;i<N;i++)grass[i]=grass[i]*(.55+.9*cl[i]);
 const f1=t4noise(n,17,[[4,.4],[9,.28],[18,.18],[40,.1],[90,.07]]),f2=t4noise(n,23,[[9,.36],[21,.27],[46,.2],[95,.12],[190,.06]]),v1=t4voro(n,6,3),v2=t4voro(n,26,8),rk=new Float32Array(N);for(let i=0;i<N;i++)rk[i]=clamp((1-Math.abs(f1[i]*2-1))*.62+f2[i]*.42+.13*Math.min(1,v1[i]*2.2+f2[i]*.9)+.06*Math.min(1,v2[i]*3)-.3,0,1);
 const fine=t4noise(n,29,[[64,.4],[128,.35],[250,.3]]),wv=t4noise(n,31,[[4,.6],[9,.4]]),sd=new Float32Array(N);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;sd[i]=.42+.13*Math.sin((y/n*22+wv[i]*2.6+x/n*4)*6.283)+.34*(fine[i]-.5)+.25*(wv[i]-.5)+(v2[i]<.16&&f1[i]>.6?.22:0)}
 const sn=t4noise(n,41,[[3,.5],[7,.3],[15,.15],[120,.08]]);
 mean4(grass);mean4(rk);mean4(sd);mean4(sn);
 U4.tD.value=t4tex(n,[grass,rk,sd,sn]);const a=t4nrm(grass,n,1.05),b=t4nrm(rk,n,3.2),c=t4nrm(sd,n,1.7),d=t4nrm(sn,n,1.8);U4.tN1.value=t4tex(n,[a[0],a[1],b[0],b[1]]);U4.tN2.value=t4tex(n,[c[0],c[1],d[0],d[1]]);
 const m=256;U4.tDet.value=t4tex(m,[mean4(t4noise(m,51,[[4,.4],[8,.3],[17,.2],[36,.15]])),t4noise(m,61,[[48,.4],[90,.3],[127,.35]]),t4voro(m,7,21),t4noise(m,71,[[60,.6,3],[120,.4,7]])]);
 const w=t4noise(m,81,[[5,.42],[10,.3],[21,.18],[43,.1]]),wn=t4nrm(w,m,3.4);U4.tW.value=t4tex(m,[wn[0],wn[1],w,t4voro(m,8,5)]);
 U4.tLeaf.value=r4LeafTex()}
// Blattwerk: 4 Felder – Laub, Nadelzweig, Palmwedel, Grasbüschel; unten rechts Rinde
function r4LeafTex(){const n=256,cv2=document.createElement('canvas');cv2.width=n*4;cv2.height=n;const c=cv2.getContext('2d');let k=1;const r=()=>{k=(k*16807)%2147483647;return k/2147483647};
 for(let i=0;i<340;i++){const a=r()*6.283,d=Math.sqrt(r())*96,x=128+Math.cos(a)*d*(1+.12*Math.sin(a*5)),y=128+Math.sin(a)*d,l=9+r()*9,g=r();c.save();c.translate(x,y);c.rotate(r()*6.283);const v=118+i/340*75+g*52;c.fillStyle=`rgb(${v*.93|0},${v|0},${v*.8|0})`;c.beginPath();c.moveTo(-l,0);c.quadraticCurveTo(0,-l*.62,l,0);c.quadraticCurveTo(0,l*.62,-l,0);c.fill();c.strokeStyle='rgba(40,50,25,.35)';c.lineWidth=1;c.beginPath();c.moveTo(-l,0);c.lineTo(l,0);c.stroke();c.restore()}
 c.save();c.translate(n,0);c.strokeStyle='#6b5236';c.lineWidth=5;c.beginPath();c.moveTo(8,128);c.lineTo(236,128);c.stroke();for(let i=0;i<620;i++){const x=10+r()*236,w=(1-x/262)*112+6,s=r()<.5?-1:1,o=r()*w,v=95+r()*125;c.strokeStyle=`rgb(${v*.82|0},${v|0},${v*.82|0})`;c.lineWidth=2+r()*1.4;c.beginPath();const y=128+s*o*.9;c.moveTo(x,y);c.lineTo(x+10+r()*13,y+s*(5+r()*10));c.stroke()}for(let i=0;i<16;i++){const x=12+i*14,w=(1-x/262)*104;c.strokeStyle='#6e6a4a';c.lineWidth=2.4;for(const s of[-1,1]){c.beginPath();c.moveTo(x,128);c.lineTo(x+w*.35,128+s*w*.9);c.stroke()}}c.restore();
 c.save();c.translate(n*2,0);c.strokeStyle='#a39a5e';c.lineWidth=5;c.beginPath();c.moveTo(4,128);c.lineTo(250,128);c.stroke();for(let i=0;i<64;i++){const x=10+i*3.7,w=Math.sin(Math.min(1,(i+5)/58)*3.0)*92+12;for(const s of[-1,1]){const v=120+r()*105;c.fillStyle=`rgb(${v*.9|0},${v|0},${v*.62|0})`;c.beginPath();c.moveTo(x,128);c.lineTo(x+w*.42,128+s*w);c.lineTo(x+6,128);c.fill()}}c.restore();
 c.save();c.translate(n*3,0);for(let i=0;i<74;i++){const x=128+(r()-.5)*150,h=90+r()*150,b=(x-128)*.5+(r()-.5)*70,v=105+r()*140,w=3+r()*4;c.fillStyle=`rgb(${v*.97|0},${v|0},${v*.76|0})`;c.beginPath();c.moveTo(x-w,256);c.quadraticCurveTo(x+b*.25-w*.6,256-h*.6,x+b,256-h);c.quadraticCurveTo(x+b*.25+w*.6,256-h*.6,x+w,256);c.fill()}c.restore();
 // Ränder mit Laubfarbe füllen, damit keine schwarzen Säume entstehen
 const im=c.getImageData(0,0,n*4,n),d=im.data,o=new Uint8Array(d.length);for(let i=0;i<d.length;i+=4){const a=d[i+3];if(a<8){o[i]=132;o[i+1]=142;o[i+2]=108}else{o[i]=d[i];o[i+1]=d[i+1];o[i+2]=d[i+2]}o[i+3]=a}
 const t=new THREE.DataTexture(o,n*4,n,THREE.RGBAFormat,THREE.UnsignedByteType);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.flipY=false;t.needsUpdate=true;return t}
// ---------- Himmel als Lichtquelle ----------
function r4Env(cl){if(R4.envK===cl)return;R4.envK=cl;const C={desert:[[.32,.52,.95],[1.25,1.05,.78],[.42,.31,.19]],arctic:[[.45,.62,.95],[.95,1.02,1.12],[.62,.68,.76]]}[cl]||[[.28,.48,.95],[.98,1.02,1.05],[.16,.15,.1]];
 const sc=new THREE.Scene(),m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{a:{value:new THREE.Vector3(...C[0])},b:{value:new THREE.Vector3(...C[1])},g:{value:new THREE.Vector3(...C[2])},s:{value:new THREE.Vector3(-520,430,170).normalize()}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 a,b,g,s;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){vec3 d=normalize(v);vec3 c=d.y>0.?mix(b,a,pow(d.y,.55)):mix(b*.7,g,smoothstep(0.,-.12,d.y));if(d.y>.02){vec2 q=d.xz/(d.y+.25)*2.2;float k=n(q)*.55+n(q*2.3)*.3+n(q*5.)*.15;c=mix(c,vec3(1.25,1.22,1.18),smoothstep(.5,.75,k)*.75);}float t=max(0.,dot(d,s));c+=vec3(1.,.82,.55)*(pow(t,220.)*22.+pow(t,9.)*.5);gl_FragColor=vec4(c,1.);}`});
 sc.add(new THREE.Mesh(new THREE.SphereGeometry(50,48,32),m));const pm=new THREE.PMREMGenerator(R3.rd),tm=R3.rd.toneMapping,oe=R3.rd.outputEncoding;R3.rd.toneMapping=THREE.NoToneMapping;const rt=pm.fromScene(sc,0,.1,100);R3.rd.toneMapping=tm;R3.rd.outputEncoding=oe;pm.dispose();if(R4.envRT)R4.envRT.dispose();R4.envRT=rt;R3.scene.environment=rt.texture;m.dispose()}
// ---------- Material für Fahrzeuge und Gebäude ----------
const G4V=`attribute vec4 aM;varying vec4 vM;varying vec3 vOP;varying vec3 vON;`;
const G4F=`varying vec4 vM;varying vec3 vOP;varying vec3 vON;uniform sampler2D tDet;uniform vec3 uDirt,uCamo;uniform float uNight,uSnow;float g4h;float g4r;float g4m;vec3 g4e;
vec3 g4bump(vec3 p,vec3 N,float h,float s){vec3 a=dFdx(p),b=dFdy(p);vec3 r1=cross(b,N),r2=cross(N,a);float det=dot(a,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*N-s*g);}
float g4hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float g4line(float x,float w){float f=fwidth(x);x=abs(fract(x-.5)-.5);return 1.-smoothstep(w,w+f*1.3,x);}`;
const G4C=`{vec3 an=abs(vON);vec2 uv=an.y>.62?vOP.xz:(an.x>an.z?vOP.zy:vOP.xy);float hz=an.x>an.z?vOP.z:vOP.x;vec4 d1=texture2D(tDet,uv*.0173+vM.z*3.),d2=texture2D(tDet,uv*.093);vec3 c=diffuseColor.rgb;float k=floor(vM.z*16.+.5);g4r=vM.x;g4m=vM.y;g4h=0.;g4e=vec3(0.);float up=smoothstep(.55,.9,vON.y);
 if(k<.5){c*=.82+.36*d1.r;g4h=d2.g*.05;}
 else if(k<1.5){float n1=d1.r+(d2.r-.5)*.22,n2=texture2D(tDet,uv*.0131+.37).r+(d2.r-.5)*.2;c=mix(c,c*uCamo,smoothstep(.505,.525,n1));c=mix(c,c*vec3(1.14,1.1,.98),smoothstep(.6,.62,n2)*.8);float ch=smoothstep(.74,.8,d2.g*.62+d1.g*.45);c=mix(c,vec3(.2,.19,.18),ch*.55);g4r=mix(g4r,.42,ch);g4m=mix(g4m,.6,ch);c*=.84+.32*d2.r;g4h=d2.g*.05;}
 else if(k<2.5){float cr=1.-smoothstep(.0,.05,d1.b);c*=.78+.44*d1.r;c*=.9+.2*d2.g;c=mix(c,c*.55,cr*.5*step(.52,d1.r));if(up>.5){float g=max(g4line(vOP.x/16.,.012),g4line(vOP.z/16.,.012));c*=1.-.42*g;g4h-=g*.25;}else{c*=mix(1.,.72+.4*d1.a,.7);c*=1.-.35*g4line(vOP.y/9.,.018);}g4h+=d2.g*.1;}
 else if(k<3.5){float st=texture2D(tDet,vec2(hz*.05,vOP.y*.012)).a;c*=.8+.38*st;c*=.88+.24*d1.r;c=mix(c,c*vec3(.62,.56,.48),smoothstep(5.,0.,vOP.y)*.7*d1.r*1.6);g4h=d2.g*.09;g4r=.9;}
 else if(k<4.5){float y=vOP.y/1.05,row=floor(y),x=hz/1.5+mod(row,2.)*.5,t=g4hash(vec2(floor(x),row));float e=fract(y);c*=.66+.5*t;c*=.62+.5*e;c*=1.-.4*g4line(x,.05);c=mix(c,vec3(.13,.15,.08),smoothstep(.6,.72,d1.r)*.45);g4h=-e*.6;g4r=.82;}
 else if(k<5.5){float s=sin((an.y>.62?vOP.x:hz)*3.4);c*=.86+.16*s;float st=texture2D(tDet,vec2(hz*.06,vOP.y*.01)).a;c=mix(c,vec3(.22,.11,.055),smoothstep(.62,.86,st*.6+d1.r*.5)*.6);g4h=s*.16;g4r=.52;g4m=.35;c*=.88+.24*d1.r;}
 else if(k<6.5){float y=vOP.y/.72,row=floor(y),x=hz/1.6+mod(row,2.)*.5,t=g4hash(vec2(floor(x),row));float m=max(g4line(y,.09),g4line(x,.05));c=mix(c*(.72+.5*t),vec3(.42,.4,.36),m*.8);g4h=-m*.2;g4r=.9;}
 else if(k<7.5){c*=.75+.5*d1.r;g4r=.06+.1*d2.g*d1.r;g4e=vec3(1.,.68,.3)*uNight*(.25+.75*step(.4,g4hash(vec2(floor(vOP.x/15.),floor(vOP.y/9.)))))*1.3;}
 else if(k<8.5){if(an.y<.5){vec2 q=vec2(hz/6.,vOP.y/7.8),f=fract(q),id=floor(q);vec2 fw=fwidth(q);float wx=smoothstep(.2-fw.x,.2+fw.x,f.x)*smoothstep(.2-fw.x,.2+fw.x,1.-f.x),wy=smoothstep(.3-fw.y,.3+fw.y,f.y)*smoothstep(.14-fw.y,.14+fw.y,1.-f.y),w=wx*wy;float t=g4hash(id+floor(vON.xz*3.));float mu=max(1.-smoothstep(.0,.03+fw.x,abs(f.x-.5)),1.-smoothstep(.0,.03+fw.y,abs(f.y-.62)));c*=.78+.4*d1.r;c*=.72+.45*texture2D(tDet,vec2(hz*.05,vOP.y*.012)).a;c=mix(c,vec3(.72,.7,.66)*c*1.2,g4line(q.y,.05));vec3 gl=mix(vec3(.035,.055,.07),vec3(.3,.27,.22),step(.72,t)*.6);gl=mix(gl,vec3(.6,.58,.54),mu*.8);c=mix(c,gl,w);g4r=mix(.88,mix(.08,.6,mu),w);g4e=vec3(1.,.7,.34)*w*(1.-mu)*uNight*step(.5,t)*1.9;g4h=-w*.5;}else{c*=.6+.6*d1.r;g4h=d2.g*.12;}}
 else if(k<9.5){float x=(an.y>.62||an.z>an.x?vOP.x:vOP.y)/1.35;float g=smoothstep(.1,.3,abs(fract(x)-.5));c*=.55+.7*g;c=mix(c,uDirt*.8,.45*d1.r+.2*d2.g);g4h=g*.5;g4r=.88;}
 else if(k<10.5){c*=.85+.3*d1.r;c*=1.-.45*g4line(vOP.x/1.6,.1);g4h=d2.r*.1;}
 else if(k<11.5){vec2 q=vOP.xz/5.;float l=max(g4line(q.x,.04),g4line(q.y,.03));c=mix(c*(.8+.3*d1.r),vec3(.55,.58,.62),l*.7);g4r=.12;}
 else{c*=.7+.6*d1.r;c=mix(c,vec3(.03),smoothstep(.45,.7,d1.r)*.7);g4h=d2.g*.2;}
 if((k>.5&&k<3.5&&abs(vM.z*16.-1.3)>.15)||k==9.||k==5.){float lo=smoothstep(5.5,0.,vOP.y)*(k==1.||k==9.?1.:.5);c=mix(c,uDirt*(.7+.6*d2.r),clamp(lo*(.2+d1.r*.9),0.,.72));}
 float sw=uSnow*smoothstep(.75,.95,vON.y)*smoothstep(.3,.6,d1.r+d2.r*.3)*(k==7.||k==9.?0.:k==1.?.38:1.);c=mix(c,vec3(.78,.82,.88),sw*.8);g4r=mix(g4r,.7,sw);g4m*=1.-sw;
 diffuseColor.rgb=c*mix(.22,1.,vM.w);}`;
function r4Uber(o){const m=new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:1,metalness:1,envMapIntensity:.85},o||{}));m.onBeforeCompile=s=>{s.uniforms.tDet=U4.tDet;s.uniforms.uDirt=U4.dirt;s.uniforms.uCamo=U4.camo;s.uniforms.uNight=U4.night;s.uniforms.uSnow=U4.snow;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+G4V).replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;vOP=position;vON=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+G4F).replace('#include <color_fragment>','#include <color_fragment>\n'+G4C).replace('#include <roughnessmap_fragment>','float roughnessFactor=g4r;').replace('#include <metalnessmap_fragment>','float metalnessFactor=g4m;')
   .replace('#include <normal_fragment_maps>','normal=g4bump(-vViewPosition,normal,g4h,1.);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=g4e;')};return m}
// ---------- Bausteine ----------
const O4={};
function m4box(sx,sy,sz,ch,cell,o){const P=[],N=[],hx=sx/2,hy=sy/2,hz=sz/2,c=Math.min(ch,hx*.45,hy*.45,hz*.45),H=[hx,hy,hz];
 const tri=(a,b,d,n)=>{P.push(...a,...b,...d);N.push(...n,...n,...n)};
 for(let ax=0;ax<3;ax++)for(const s of[-1,1]){const u=(ax+1)%3,v=(ax+2)%3,U=H[u]-c,V=H[v]-c,nu=Math.max(1,Math.min(8,Math.ceil(U*2/cell))),nv=Math.max(1,Math.min(8,Math.ceil(V*2/cell))),n=[0,0,0];n[ax]=s;
  const pt=(i,j)=>{const p=[0,0,0];p[ax]=s*H[ax];p[u]=-U+2*U*i/nu;p[v]=-V+2*V*j/nv;return p};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=pt(i,j),b=pt(i+1,j),d=pt(i+1,j+1),e=pt(i,j+1);if(s>0){tri(a,b,d,n);tri(a,d,e,n)}else{tri(a,d,b,n);tri(a,e,d,n)}}}
 // Fasen
 for(let ax=0;ax<3;ax++){const u=(ax+1)%3,v=(ax+2)%3,A=H[ax]-c;for(const su of[-1,1])for(const sv of[-1,1]){const n=[0,0,0];n[u]=su*.7071;n[v]=sv*.7071;const q=(e,k)=>{const p=[0,0,0];p[ax]=e*A;p[u]=su*(H[u]-(k?c:0));p[v]=sv*(H[v]-(k?0:c));return p};const a=q(-1,0),b=q(1,0),d=q(1,1),e=q(-1,1);if(su*sv>0){tri(a,b,d,n);tri(a,d,e,n)}else{tri(a,d,b,n);tri(a,e,d,n)}}}
 for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const n=[x*.577,y*.577,z*.577],a=[x*hx,y*(hy-c),z*(hz-c)],b=[x*(hx-c),y*hy,z*(hz-c)],d=[x*(hx-c),y*(hy-c),z*hz];if(x*y*z>0)tri(a,b,d,n);else tri(a,d,b,n)}
 return{P,N}}
function m4lathe(sx,sy,sz,prof,seg,cell){const P=[],N=[],R=prof;for(let i=0;i<R.length-1;i++){const a=R[i],b=R[i+1],dr=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dr,dy)||1,nr=dy/l,ny=-dr/l,na=a[2]||[nr,ny],nb=b[3]||[nr,ny];
  for(let k=0;k<seg;k++){const t0=(k+(R.off||0))/seg*6.28318,t1=(k+1+(R.off||0))/seg*6.28318,c0=Math.cos(t0),s0=Math.sin(t0),c1=Math.cos(t1),s1=Math.sin(t1),tm=(t0+t1)/2;const f=R.flat,cn=(c,s)=>f?[Math.cos(tm),Math.sin(tm)]:[c,s],q0=cn(c0,s0),q1=cn(c1,s1);
   const V=[[a[0]*c0,a[1],a[0]*s0],[a[0]*c1,a[1],a[0]*s1],[b[0]*c1,b[1],b[0]*s1],[b[0]*c0,b[1],b[0]*s0]],M=[[na[0]*q0[0],na[1],na[0]*q0[1]],[na[0]*q1[0],na[1],na[0]*q1[1]],[nb[0]*q1[0],nb[1],nb[0]*q1[1]],[nb[0]*q0[0],nb[1],nb[0]*q0[1]]];
   const put=j=>{P.push(V[j][0]*sx,V[j][1]*sy,V[j][2]*sz);N.push(M[j][0]/sx,M[j][1]/sy,M[j][2]/sz)};if(a[0]>1e-5){put(0);put(2);put(1)}if(b[0]>1e-5){put(0);put(3);put(2)}}}
 return{P,N}}
function m4part(p,ch,cell,seg){const f=p[0],sx=p[4],sy=p[5],sz=p[6],o=p[11]||{};if(o.ch!==undefined)ch=o.ch;
 if(f==='b')return m4box(sx,sy,sz,ch,cell,o);
 const bx=Math.min(.14,ch/Math.min(sx,sz)),by=Math.min(.4,ch/sy);let pr;
 const cyl=(r1,off,flat)=>{const q=[[0,-.5],[.5-bx,-.5],[.5,-.5+by],[r1,.5-by],[r1-bx*(r1*2),.5],[0,.5]];if(o.open){q.length=5;q.push([r1*.8,.5],[r1*.76,.5-o.open/sy],[0,.5-o.open/sy])}q.off=off;q.flat=flat;return q};
 switch(f){case'c':return m4lathe(sx,sy,sz,cyl(o.r1===undefined?.5:.5*o.r1),o.seg||seg);case'c6':return m4lathe(sx,sy,sz,cyl(o.r1===undefined?.5:.5*o.r1,.5,true),o.seg||8);case'f':{const q=[];for(let i=0;i<=8;i++){const y=i/8,r=.5-.2*Math.sin(Math.min(1,y*1.25)*1.57)+.035*Math.max(0,y-.75)*4;q.push([r,-.5+y])}q.push([q[8][0]-.05,.5],[.24,.3],[0,.3]);return m4lathe(sx,sy,sz,q,seg+6)}
  case'o':return m4lathe(sx,sy,sz,[[0,-.5],[.5,-.5],[0,.5]],o.seg||seg);case'o4':{const q=[[0,-.5],[.5,-.5],[0,.5]];q.off=.5;q.flat=true;return m4lathe(sx*1.3,sy,sz*1.3,q,4)}
  case's':case'd':{const n=f==='s'?9:6,q=[],full=f==='s';for(let i=0;i<=n;i++){const a=full?-1.5708+i/n*3.14159:i/n*1.5708,r=Math.cos(a),y=Math.sin(a);q.push([r*.5<1e-4?0:r*.5,y*.5,[r,y],[r,y]])}return m4lathe(sx,sy,sz,q,o.seg||seg)}
  case'p':{const P=[],N=[],h=[sx/2,sy/2,sz/2],n=Math.max(1,Math.min(6,Math.ceil(sx/cell))),l=Math.hypot(sy,sz/2),ny=sz/2/l,nz=sy/l,t=(a,b,c,m)=>{P.push(...a,...b,...c);N.push(...m,...m,...m)};for(let i=0;i<n;i++){const x0=-h[0]+sx*i/n,x1=-h[0]+sx*(i+1)/n;for(const s of[-1,1]){const a=[x0,-h[1],s*h[2]],b=[x1,-h[1],s*h[2]],c=[x1,h[1],0],d=[x0,h[1],0],m=[0,ny,s*nz];if(s>0){t(a,b,c,m);t(a,c,d,m)}else{t(a,c,b,m);t(a,d,c,m)}}const a=[x0,-h[1],-h[2]],b=[x1,-h[1],-h[2]],c=[x1,-h[1],h[2]],d=[x0,-h[1],h[2]];t(a,b,c,[0,-1,0]);t(a,c,d,[0,-1,0])}t([-h[0],-h[1],-h[2]],[-h[0],-h[1],h[2]],[-h[0],h[1],0],[-1,0,0]);t([h[0],-h[1],-h[2]],[h[0],h[1],0],[h[0],-h[1],h[2]],[1,0,0]);return{P,N}}
  case'w':{const P=[],N=[],A=[-.5,-.5],B=[.5,0],C=[-.5,.5],M=[-.22,0],q=(p,y)=>[p[0]*sx,y*sy,p[1]*sz];for(const s of[-1,1])for(const[e,g]of[[A,B],[B,C],[C,A]]){let a=q(e,0),b=q(g,0),c=q(M,s*.5);const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...m)||1;m=m.map(z=>z/l);if(m[1]*s<0){[b,c]=[c,b];m=m.map(z=>-z)}P.push(...a,...b,...c);N.push(...m,...m,...m)}return{P,N}}}
 return m4box(sx,sy,sz,ch,cell,o)}
// Materialeigenschaften aus der Farbkennung: [Rauheit, Metall, Art]
function m4mat(cl,md,o){if(o.k!==undefined)return[o.r===undefined?.8:o.r,o.m===undefined?0:o.m,o.k];if(o.r!==undefined)return[o.r,o.m||0,0];
 if(cl===GLS)return[.06,0,7];if(cl===TRK)return[.9,0,0];if(cl===MET)return[.34,.85,0];if(cl===DRK)return[.5,.55,0];if(cl===GRY)return[.5,.4,0];if(cl===LGT)return[.55,.15,0];if(cl===CON)return[.9,0,2];
 if(cl==='T'||cl==='D')return md==='b'?[.6,.25,5]:md==='i'?[.92,0,1]:[.62,.12,R3.air?1.3:1];if(cl==='P'||cl==='L')return[.45,.1,0];return[.68,.12,0]}
const AO4=[];for(let i=0;i<14;i++){const y=1-(i+.5)/14*2,r=Math.sqrt(1-y*y),a=i*2.39996;AO4.push([Math.cos(a)*r,y,Math.sin(a)*r])}
const M4C={};
function m4build(parts,big,key,ground){let c=key&&M4C[key];if(c)return c;const ch=big?.55:.28,cell=big?11:9,seg=big?18:14,L=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),nm=new THREE.Matrix3(),v=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
 let n=0;for(const p of parts){const o=p[11]||{},g=m4part(p,ch,o.bow?1.6:cell,seg),P=g.P,N=g.N,cnt=P.length/3;
  if(o.bow)for(let i=0;i<cnt;i++){const t=clamp(P[i*3]/p[4]+.5,0,1);P[i*3+2]*=Math.max(.05,1-Math.pow(t,1.7))}
  if(o.tx!==undefined||o.tz!==undefined||o.dx||o.dz){const tx=o.tx===undefined?1:o.tx,tz=o.tz===undefined?1:o.tz,sy=p[5]||1;for(let i=0;i<cnt;i++){const t=clamp(P[i*3+1]/sy+.5,0,1);P[i*3]=P[i*3]*lerp(1,tx,t)+(o.dx||0)*t;P[i*3+2]=P[i*3+2]*lerp(1,tz,t)+(o.dz||0)*t}
   for(let i=0;i<cnt;i+=3){const a=i*3,ux=P[a+3]-P[a],uy=P[a+4]-P[a+1],uz=P[a+5]-P[a+2],wx=P[a+6]-P[a],wy=P[a+7]-P[a+1],wz=P[a+8]-P[a+2];let x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx;const l=Math.hypot(x,y,z);if(l<1e-6)continue;x/=l;y/=l;z/=l;if(p[0]==='b')for(let k=0;k<3;k++){N[a+k*3]=x;N[a+k*3+1]=y;N[a+k*3+2]=z}}}
  if(o.dir){v.set(...o.dir).normalize();q.setFromUnitVectors(up,v)}else{e.set(p[9]||0,p[8]||0,p[10]||0);q.setFromEuler(e)}
  m.compose(new THREE.Vector3(p[1],p[2],p[3]),q,new THREE.Vector3(1,1,1));for(let i=0;i<cnt;i++){v.set(P[i*3],P[i*3+1],P[i*3+2]).applyMatrix4(m);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;v.set(N[i*3],N[i*3+1],N[i*3+2]).normalize().applyQuaternion(q);N[i*3]=v.x;N[i*3+1]=v.y;N[i*3+2]=v.z}
  const inv=m.clone().invert(),E=inv.elements;L.push({P,N,cnt,E:Array.from(E),h:[p[4]/2,p[5]/2,p[6]/2],r:Math.hypot(p[4],p[5],p[6])/2,c:[p[1],p[2],p[3]],thin:Math.min(p[4],p[5],p[6])<.7&&Math.max(p[4],p[5],p[6])<14});n+=cnt}
 const PA=new Float32Array(n*3),NA=new Float32Array(n*3),AO=new Float32Array(n);let off=0;const R=big?20:7,cache=new Map();
 L.forEach((g,gi)=>{PA.set(g.P,off*3);NA.set(g.N,off*3);const near=L.filter((b,j)=>!b.thin&&j!==gi&&Math.hypot(b.c[0]-g.c[0],b.c[1]-g.c[1],b.c[2]-g.c[2])<b.r+g.r+R);
  for(let i=0;i<g.cnt;i++){const px=g.P[i*3],py=g.P[i*3+1],pz=g.P[i*3+2],nx=g.N[i*3],ny=g.N[i*3+1],nz=g.N[i*3+2],k=gi+'|'+Math.round(px*1.5)+'|'+Math.round(py*1.5)+'|'+Math.round(pz*1.5)+'|'+Math.round(nx*1.4)+Math.round(ny*1.4)+Math.round(nz*1.4);let ao=cache.get(k);
   if(ao===undefined){let occ=0,tot=0;const ox=px+nx*.35,oy=py+ny*.35,oz=pz+nz*.35;for(const d of AO4){const w=d[0]*nx+d[1]*ny+d[2]*nz;if(w<.08)continue;tot+=w;let hit=0;if(ground&&d[1]<0){const t=oy/-d[1];if(t<R)hit=.75*(1-t/R)+.15}
      for(let b=0;b<near.length&&hit<.95;b++){const B=near[b],E=B.E,h=B.h;const lx=E[0]*ox+E[4]*oy+E[8]*oz+E[12],ly=E[1]*ox+E[5]*oy+E[9]*oz+E[13],lz=E[2]*ox+E[6]*oy+E[10]*oz+E[14],dx=E[0]*d[0]+E[4]*d[1]+E[8]*d[2],dy=E[1]*d[0]+E[5]*d[1]+E[9]*d[2],dz=E[2]*d[0]+E[6]*d[1]+E[10]*d[2];
       let t0=0,t1=R;const A=[[lx,dx,h[0]],[ly,dy,h[1]],[lz,dz,h[2]]];let ok=true;for(const[o1,d1,h1]of A){if(Math.abs(d1)<1e-6){if(Math.abs(o1)>h1){ok=false;break}continue}let a=(-h1-o1)/d1,b2=(h1-o1)/d1;if(a>b2){const z=a;a=b2;b2=z}if(a>t0)t0=a;if(b2<t1)t1=b2;if(t0>t1){ok=false;break}}
       if(ok)hit=Math.max(hit,1-.7*t0/R)}
      occ+=w*hit}ao=tot?clamp(1-occ/tot*1.12,0,1):1;cache.set(k,ao)}AO[off+i]=ao}off+=g.cnt});
 c={P:PA,N:NA,AO,cnt:L.map(g=>g.cnt),n};if(key)M4C[key]=c;return c}
r3Merge=function(parts,T,big,key,ground){const g0=m4build(parts,big,key,ground),n=g0.n,C=new Float32Array(n*3),M=new Float32Array(n*4),md=R3.cmode;let o=0;
 parts.forEach((p,i)=>{const op=p[11]||{};_c3.set(p[7]===GLS?0x0c161d:r3Col(p[7],T));const vr=1+(((i*7919+p[4]*13+p[6]*7)%17)/17-.5)*.1;_c3.multiplyScalar(vr*(op.d||1));const mt=m4mat(p[7],md,op);for(let j=0;j<g0.cnt[i];j++){C[o*3]=_c3.r;C[o*3+1]=_c3.g;C[o*3+2]=_c3.b;M[o*4]=mt[0];M[o*4+1]=mt[1];M[o*4+2]=mt[2]/16;M[o*4+3]=g0.AO[o];o++}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(g0.P,3));g.setAttribute('normal',new THREE.BufferAttribute(g0.N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('aM',new THREE.BufferAttribute(M,4));g.computeBoundingSphere();return g};
r3Part=function(type,isB,part,T){const key=(isB?'b':'u')+type+'|'+part+'|'+T.m;
 return r3Slot(key,()=>{const md=r3Mod(type,isB)(T);let L=md[part];if(part==='r')L=md.rr||(type==='drone'||type==='ewd'?R3ROTS:R3ROT);
  const inf=!isB&&UT[type]&&UT[type].cls==='inf';R3.air=!isB&&!!UT[type]&&UT[type].mv==='A';R3.cmode=isB?(BT[type]&&BT[type].neutral||['house','house2','flat','church','camp','fuel'].includes(type)?'':'b'):inf?'i':'u';
  const g=r3Merge(L&&L.length?L:[B3(0,-999,0,.01,.01,.01,0)],T,isB,(isB?'b':'u')+type+'|'+part,part==='b'&&!(UT[type]&&UT[type].mv!=='L'&&!isB));R3.cmode='';return g},part==='g'?R3.glow:null)};
// ---------- Start ----------
{const _i=r3Init;r3Init=function(){if(R3.tried)return R3.ok;const ok=_i();if(!ok)return ok;
 try{r4Textures();const rd=R3.rd;R3.mat.dispose();R3.matT.dispose();R3.ghostMat.dispose();R3.mat=r4Uber();R3.ghostMat=r4Uber({transparent:true,opacity:.6,depthWrite:false});R3.matT=R3.mat;R3.glow=new THREE.MeshBasicMaterial({vertexColors:true});R3.glow.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=3.;')};
  rd.shadowMap.type=THREE.PCFSoftShadowMap;R3.sun.color.set(0xffe2b8);R3.hemi.intensity=.12;R4.hdr=r4HdrOk();r4PostInit();r4FxInit()}catch(e){console.warn('Grafik 5 eingeschränkt',e);R4.hdr=false}
 return ok}}
function r4HdrOk(){try{const rt=new THREE.WebGLRenderTarget(8,8,{type:THREE.HalfFloatType,samples:4});R3.rd.setRenderTarget(rt);const gl=R3.rd.getContext(),ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;R3.rd.setRenderTarget(null);rt.dispose();return ok}catch(e){return false}}
// ---------- Nachbearbeitung: Leuchten, Farbe, Schärfe ----------
const FSV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
function r4PostInit(){R4.fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);R4.fsS=new THREE.Scene();R4.fsM=new THREE.Mesh(new THREE.PlaneGeometry(2,2),null);R4.fsM.frustumCulled=false;R4.fsS.add(R4.fsM);
 const mk=(f,u)=>new THREE.ShaderMaterial({vertexShader:FSV,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
 R4.mB=mk(`varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);c+=min(texture2D(t,v+p*vec2(-1.,-1.)).rgb,vec3(14.));c+=min(texture2D(t,v+p*vec2(1.,-1.)).rgb,vec3(14.));c+=min(texture2D(t,v+p*vec2(-1.,1.)).rgb,vec3(14.));c+=min(texture2D(t,v+p*vec2(1.,1.)).rgb,vec3(14.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.5,3.6,l),1.);}`,{t:{value:null},p:{value:new THREE.Vector2()}});
 R4.mG=mk(`varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+p*1.385).rgb+texture2D(t,v-p*1.385).rgb)*.316;c+=(texture2D(t,v+p*3.231).rgb+texture2D(t,v-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{t:{value:null},p:{value:new THREE.Vector2()}});
 R4.mC=mk(`varying vec2 v;uniform sampler2D t,b1,b2;uniform vec2 p;uniform float ex,bl,nt,sh;uniform vec3 tint;
  vec3 A(vec3 x){x*=ex;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec3 c=texture2D(t,v).rgb,h=c+(texture2D(b1,v).rgb*.42+texture2D(b2,v).rgb*.34)*bl;vec3 o=A(h*tint);
   vec3 n=A(texture2D(t,v+vec2(p.x,0.)).rgb*tint)+A(texture2D(t,v-vec2(p.x,0.)).rgb*tint)+A(texture2D(t,v+vec2(0.,p.y)).rgb*tint)+A(texture2D(t,v-vec2(0.,p.y)).rgb*tint);
   vec3 d=o-n*.25;o+=clamp(d,-.12,.12)*sh;float l=dot(o,vec3(.2126,.7152,.0722));o=mix(vec3(l),o,1.06);o=mix(o,o*vec3(.55,.68,1.12)+vec3(.0,.004,.018),nt);o+=vec3(-.006,-.001,.012)*(1.-smoothstep(0.,.35,l));o=clamp(o,0.,1.);
   gl_FragColor=vec4(mix(o*12.92,1.055*pow(max(o,vec3(1e-5)),vec3(.41666))-.055,step(vec3(.0031308),o)),1.);}`,{t:{value:null},b1:{value:null},b2:{value:null},p:{value:new THREE.Vector2()},ex:{value:.9},bl:{value:1},nt:{value:0},sh:{value:.55},tint:{value:new THREE.Vector3(1,1,1)}})}
function r4RT(w,h){if(R4.rt&&R4.rw===w&&R4.rh===h)return;R4.rw=w;R4.rh=h;for(const k of['rt','b1','b1b','b2','b2b'])if(R4[k])R4[k].dispose();const o={type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:false},q=(d)=>new THREE.WebGLRenderTarget(Math.max(2,w/d|0),Math.max(2,h/d|0),o);R4.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:r4q().ms});R4.b1=q(4);R4.b1b=q(4);R4.b2=q(12);R4.b2b=q(12)}
function r4Pass(m,dst){R4.fsM.material=m;R3.rd.setRenderTarget(dst);R3.rd.render(R4.fsS,R4.fsCam)}
function r4Render(cam){const rd=R3.rd;if(!R4.hdr){rd.render(R3.scene,cam);return}
 const W=Math.max(2,Math.round(vw*R3.pr)),H=Math.max(2,Math.round(vh*R3.pr));r4RT(W,H);const tm=rd.toneMapping;rd.toneMapping=THREE.NoToneMapping;rd.info.autoReset=false;rd.info.reset();rd.setRenderTarget(R4.rt);rd.clear();rd.render(R3.scene,cam);const au=rd.shadowMap.autoUpdate;rd.shadowMap.autoUpdate=false;
 const bl=AG.tier>1?0:r4q().bloom;if(bl){const B=R4.mB.uniforms,Q=R4.mG.uniforms,g=(s,d,x,y)=>{Q.t.value=s.texture;Q.p.value.set(x/s.width,y/s.height);r4Pass(R4.mG,d)};B.t.value=R4.rt.texture;B.p.value.set(1/W,1/H);r4Pass(R4.mB,R4.b1);g(R4.b1,R4.b1b,1,0);g(R4.b1b,R4.b1,0,1);g(R4.b1,R4.b2,1.5,0);g(R4.b2,R4.b2b,0,1.3);g(R4.b2b,R4.b2,1.6,0);g(R4.b2,R4.b2b,0,1.6);g(R4.b2b,R4.b2,1,0)}
 const C=R4.mC.uniforms;C.t.value=R4.rt.texture;C.b1.value=R4.b1.texture;C.b2.value=R4.b2.texture;C.bl.value=bl;C.p.value.set(1/W,1/H);r4Pass(R4.mC,null);rd.shadowMap.autoUpdate=au;rd.toneMapping=tm}
// ---------- Partikel ----------
const FX4={smoke:0,fire:1,flash:2,dust:3,spark:4,ring:5,muzzle:6,tracer:7,splash:8,orb:9,shadow:10,wake:11,glow:12,box:13};
const FXV=`attribute vec4 iA;attribute vec4 iB;attribute vec4 iC;varying vec2 q;varying vec4 c;varying vec3 k;uniform vec3 uR,uU;uniform float uF;void main(){q=position.xy*2.;c=iC;k=vec3(iB.z,iB.w,fract(iA.x*.0137+iA.z*.0171+iA.w*.37));float a=iA.w,s=sin(a),o=cos(a);vec2 l=position.xy*iB.xy*2.;vec3 p=vec3(iA.x,iA.y,iA.z);
 if(uF>.5||(iB.z>4.5&&iB.z<7.5)){vec2 r=vec2(l.x*o-l.y*s,l.x*s+l.y*o);p+=vec3(r.x,0.,r.y);}else{vec2 r=vec2(l.x*o-l.y*s,l.x*s+l.y*o);p+=uR*r.x+uU*r.y;}gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const FXF=`varying vec2 q;varying vec4 c;varying vec3 k;uniform sampler2D tDet;uniform float uT,uL;
vec3 ramp(float t){return vec3(1.,.34,.06)*smoothstep(0.,.35,t)*1.5+vec3(1.,.72,.3)*smoothstep(.3,.7,t)*2.6+vec3(1.,.95,.8)*smoothstep(.7,1.,t)*4.;}
void main(){float r=length(q),T=k.x,f=k.y;vec4 o=vec4(0.);
 if(T<.5||(T>2.5&&T<3.5)){if(r>1.)discard;vec2 u=q*.19+vec2(k.z*3.1,k.z*7.3);float n=texture2D(tDet,u).r*.62+texture2D(tDet,u*2.7+uT*.012).r*.38;float d=smoothstep(1.,.25,r)+(n-.5)*1.7-(1.-f)*.55;float a=smoothstep(.12,.62,d)*c.a;vec2 g=vec2(texture2D(tDet,u+vec2(.03,0.)).r-texture2D(tDet,u-vec2(.03,0.)).r,texture2D(tDet,u+vec2(0.,.03)).r-texture2D(tDet,u-vec2(0.,.03)).r)*1.1;float L=clamp(.52+dot(normalize(vec3(q*.75+g*1.4,.75)),normalize(vec3(-.62,.62,.35)))*.55,0.,1.3);vec3 col=c.rgb*mix(.34,1.25,L)*uL;o=vec4(col*a,a);}
 else if(T<1.5){if(r>1.)discard;vec2 u=q*.24+vec2(k.z*5.1,k.z*2.3-uT*.05);float n=texture2D(tDet,u).r*.6+texture2D(tDet,u*2.9-vec2(0.,uT*.1)).r*.4;float t=(1.-r)*1.15+(n-.5)*1.9-(1.-f)*.62;t=clamp(t,0.,1.);float a=smoothstep(.05,.4,t);o=vec4(ramp(t)*a*c.a,a*.55*c.a);}
 else if(T<2.5){if(r>1.)discard;float g=exp(-r*r*5.)-.0067;o=vec4(c.rgb*g*c.a,0.);}
 else if(T<4.5){float g=smoothstep(1.,0.,abs(q.y))*smoothstep(1.,.2,abs(q.x));o=vec4(c.rgb*g*c.a,0.);}
 else if(T<5.5){float g=smoothstep(.62,.93,r)*smoothstep(1.,.95,r);o=vec4(c.rgb*g*c.a,g*c.a*.3);}
 else if(T<6.5){float x=q.x*.5+.5;float w=(1.-x)*.55*smoothstep(0.,.12,x)+.05;float n=texture2D(tDet,vec2(q.x*.3+k.z*9.,q.y*.3)).r;float g=smoothstep(w,w*.15,abs(q.y)-n*.12)*smoothstep(1.,.55,x);o=vec4(mix(vec3(1.,.45,.1)*3.,vec3(1.,.9,.65)*9.,g*g)*g*c.a,g*.4);}
 else if(T<7.5){float g=smoothstep(1.,.1,abs(q.y))*smoothstep(1.,.6,abs(q.x));o=vec4(c.rgb*g*c.a,0.);}
 else if(T<8.5){if(r>1.)discard;float n=texture2D(tDet,q*.4+k.z).g;float a=smoothstep(1.,.2,r)*smoothstep(.25,.6,n)*c.a;o=vec4(c.rgb*a*uL,a);}
 else if(T<9.5){if(r>1.)discard;float g=exp(-r*r*4.);o=vec4(c.rgb*g*c.a*2.,0.);}
 else if(T<10.5){float a=smoothstep(1.,.45,abs(q.x))*smoothstep(1.,.45,abs(q.y))*c.a;o=vec4(0.,0.,0.,a);}
 else if(T<11.5){float x=q.x*.5+.5;float w=mix(.95,.18,x);float n=texture2D(tDet,vec2(q.x*.35-uT*.12,q.y*.5)).r;float e=smoothstep(.34,.0,abs(abs(q.y)-w*.8))+.55*smoothstep(w,0.,abs(q.y));float a=e*smoothstep(0.,.35,x)*smoothstep(1.,.9,x)*smoothstep(.35,.62,n)*c.a;o=vec4(vec3(.85,.92,.95)*a*uL,a);}
 else if(T<12.5){if(r>1.)discard;float g=pow(1.-r,2.);o=vec4(c.rgb*g*c.a,0.);}
 gl_FragColor=o;}`;
function r4FxBatch(max,flat){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3));g.setIndex([0,1,2,0,2,3]);const A=['iA','iB','iC'].map(k=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a});
 const m=new THREE.ShaderMaterial({vertexShader:FXV,fragmentShader:FXF,uniforms:{uR:{value:new THREE.Vector3(1,0,0)},uU:{value:new THREE.Vector3(0,R3C,-R3K)},uF:{value:flat?1:0},tDet:U4.tDet,uT:U4.t,uL:{value:1}},transparent:true,depthWrite:false,depthTest:flat,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,toneMapped:false});
 if(flat){m.polygonOffset=true;m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-6}const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=flat?2.5:9;R3.scene.add(me);
 return{g,A,m,me,max,n:0,put(x,h,y,rot,sx,sy,ty,f,r,gg,b,a){if(this.n>=max)return;const i=this.n++*4,P=A[0].array,B=A[1].array,C=A[2].array;P[i]=x;P[i+1]=h;P[i+2]=y;P[i+3]=rot;B[i]=sx;B[i+1]=sy;B[i+2]=ty;B[i+3]=f;C[i]=r;C[i+1]=gg;C[i+2]=b;C[i+3]=a},
  end(){g.instanceCount=this.n;me.visible=this.n>0;if(this.n)for(const a of A){a.updateRange.offset=0;a.updateRange.count=this.n*4;a.needsUpdate=true}this.n=0}}}
function r4FxInit(){R4.fx=r4FxBatch(2600,false);R4.fg=r4FxBatch(900,true)}
function r4On(){return R3D&&R4.fx&&R4.hdr}
const HEXC={};function hexc(s){let c=HEXC[s];if(!c){const q=new THREE.Color(s);c=HEXC[s]=[q.r,q.g,q.b]}return c}
function r4Fx(){const F=R4.fx,D=R4.fg,me=grpBit(G.me);
 let ar=0,sk=0;const zz=G.cam.z*G.cam.z/(vw*vh)*5;for(const p of G.parts){if(!onScreen(p.x,p.y,p.r?p.r+40:60))continue;if(p.r>8){ar+=p.r*p.r*zz;if(ar>14&&(sk++%(ar>26?4:2)))continue}const f=clamp(p.life/p.max,0,1),s=p._s||(p._s=Math.random()+.001),rot=s*6.283+(1-f)*(s-.5)*2.2,h=.5+(p.t==='mush'?0:Math.max(0,r3H(p.x,Math.min(WH,p.y))));
  switch(p.t){
   case'smoke':{const r=p.r*(1.15+(1-f)*1.15),v=p.pale?.55:.075+s*.07;F.put(p.x,h,p.y,rot,r,r,0,f,v*1.02,v,v*.97,Math.min(1,f*1.7)*Math.min(1,(1-f)*9+.25)*.82);break}
   case'steam':{const r=p.r*(1.2+(1-f));F.put(p.x,h,p.y,rot,r,r,0,f,.6,.62,.64,f*.55);break}
   case'dust':{const r=p.r*(1.1+(1-f)*1.4),q=U4.dirt.value;F.put(p.x,h,p.y,rot,r,r,3,f,q.r*1.75,q.g*1.75,q.b*1.75,f*.55);break}
   case'fire':F.put(p.x,h,p.y,rot,p.r*1.45,p.r*1.45,1,f,1,1,1,1);break;
   case'flash':F.put(p.x,h+2,p.y,0,p.r*1.35,p.r*1.35,2,f,4.2,2.7,1.2,f*f);D.put(p.x,h+.6,p.y,0,p.r*3,p.r*3,12,f,1.5,.75,.25,f);break;
   case'spark':{const v=Math.hypot(p.vx||0,(p.vy||0)*R3K),a=Math.atan2(-(p.vy||0)*R3K,p.vx||0),c=p.green?[1,5,2]:p.blue?[1.6,3.6,7]:[7,3.4,1];F.put(p.x,h,p.y,a,1.2+Math.min(9,v*.045),.55,4,f,c[0],c[1],c[2],f);break}
   case'ring':D.put(p.x,h+1,p.y,0,p.r*(1.15-f*.8),p.r*(1.15-f*.8),5,f,p.blue?.6:1.1,p.blue?1.4:.8,p.blue?3:.5,f*.7);break;
   case'orb':F.put(p.x,h,p.y,0,p.r,p.r,9,f,1.1,.6,2.2,f);break;
   case'tracer':{const dx=p.x2-p.x,dy=p.y2-p.y,l=Math.hypot(dx,dy);F.put((p.x+p.x2)/2,h+7,(p.y+p.y2)/2,Math.atan2(dy,dx),l/2,.75,7,f,7,4.4,1.5,.85);break}
   case'splash':F.put(p.x,h,p.y,rot,p.r*(1.9-f*.6),p.r*(1.9-f*.6),8,f,.8,.88,.92,f*.95);break;
   case'mush':{const r=p.r*1.2;F.put(p.x,h,p.y,rot,r,r,0,f,.16,.13,.115,Math.min(1,f*1.6)*.92);F.put(p.x,h,p.y,rot+1,r*.72,r*.72,1,f*.92,1,1,1,f*f*.8);break}}}
 for(const p of G.projs){if(!onScreen(p.x,p.y,60))continue;const h=Math.max(0,r3H(p.x,p.y))+8;
  if(p.k==='arc'||p.k==='bomb'){const hh=p.k==='bomb'?(1-p.t)*p.h:Math.sin(PI*p.t)*p.h;D.put(p.x,h-7.4,p.y,0,3.4,2,10,1,0,0,0,.45);F.put(p.x,h-6,p.y-hh,0,1.6,1.6,0,1,.05,.05,.05,1);F.put(p.x,h-6,p.y-hh,0,4,4,2,1,3,1.4,.4,.7)}
  else if(p.k==='rk'||p.k==='cr'){const a=p.a||0,l=p.k==='cr'?1.5:1;R4.msl=r3Slot('msl',()=>r3Merge([BR3(-4,0,0,.9,7,LGT),['o',4.2,0,0,1.8,2.4,1.8,0xb8382a,0,0,-PI/2],B3(-3.6,0,0,1.6,.25,4,DRK),B3(-3.6,0,0,1.6,4,.25,DRK)],TEAMCOL[0]));r3Put(R4.msl,p.x,h,p.y,-a,l,l);F.put(p.x-Math.cos(a)*9*l,h,p.y-Math.sin(a)*9*l,a+PI,6*l,2.2,6,1,1,1,1,1);F.put(p.x-Math.cos(a)*6*l,h,p.y-Math.sin(a)*6*l,0,5,5,2,1,3,1.4,.4,.8)}
  else if(p.k==='torp')D.put(p.x-Math.cos(p.a)*16,-.9,p.y-Math.sin(p.a)*16,p.a,20,4,11,1,1,1,1,.9);
  else{const a=p.a!==undefined?p.a:p.vx!==undefined?Math.atan2(p.vy,p.vx):0;F.put(p.x,h,p.y,a,6,.9,7,1,9,5.6,2.2,1);F.put(p.x,h,p.y,0,5,5,2,1,3.4,1.8,.6,.8)}}
 // Mündungsfeuer
 const mz=(x,y,h,a,s)=>{const c=Math.cos(a),n=Math.sin(a);F.put(x+c*7*s,h,y+n*7*s,a,8.5*s,5*s,6,1,1,1,1,1);F.put(x,h,y,0,9*s,9*s,2,1,3.4,1.8,.6,.6);D.put(x,h-7,y,0,34*s,34*s,12,1,1.3,.65,.2,.75)};
 for(const u of G.units){if(!(u.flash>0)||!onScreen(u.x,u.y,60)||!isVis(u))continue;const inf=u.d.cls==='inf',a=inf?u.a:u.ta!=null?u.ta:u.a;if(inf&&u._sq){sqMuzzle(u,mz);continue}const bl=inf?11:(u.d.ws[0]&&u.d.ws[0].bl||10)+3,h=(u.d.mv==='A'?(u.alt||0)*R3AH:0)+Math.max(0,r3H(u.x,u.y))+(inf?10:u.type==='heavy'?13:10.5);mz(u.x+Math.cos(a)*bl,u.y+Math.sin(a)*bl,h,a,inf?.42:u.type==='heavy'?1.25:1)}
 for(const b of G.blds){if(!(b.flash>0)||b.type==='tesla'||(!allyOfMe(b.team)&&!(b.seen&me))||!onScreen(b.x,b.y,80))continue;const a=b.ta||0,r=b.w*TILE*.5+6;mz(b.x+Math.cos(a)*r,b.y+Math.sin(a)*r,Math.max(0,r3H(b.x,b.y))+(b.type==='flakt'?22:b.type==='mg'?8.5:11),a,b.type==='mg'?.5:1)}
 // Atomraketen als Modell
 for(const n of G.nukes){const W=WHD[n.wh||'nuke'];if(W&&W.drop)continue}
 // Lichter der Gebäude bei Nacht
 const nt=U4.night.value;if(nt>.05)for(const b of G.blds){if((!allyOfMe(b.team)&&!(b.seen&me))||b.build<1||!onScreen(b.x,b.y,90))continue;const r=Math.max(b.w,b.h)*TILE*.95;D.put(b.x,Math.max(0,r3H(b.x,b.y))+4,b.y,0,r,r,12,1,1,.55,.2,nt*.55)}
 const L=1-U4.night.value*.55;F.m.uniforms.uL.value=L;D.m.uniforms.uL.value=L;F.end();D.end()}
// Mehr Wucht bei Explosionen
{const _ex=explode;explode=function(x,y,s){_ex.apply(this,arguments);if(!r4On()||S.gfx==='low')return;const n=S.gfx==='ultra'?1:.6,Rn=Math.random,q=o=>{if(G.parts.length<PMAX)G.parts.push(o)};
 for(let i=0;i<7*s*n;i++){const a=Rn()*6.283,v=30+Rn()*70*s;q({t:'dust',x:x+Math.cos(a)*6*s,y:y+Math.sin(a)*4*s,vx:Math.cos(a)*v*.55,vy:Math.sin(a)*v*.4-4,life:1.1+Rn()*.8,max:1.9,r:(6+Rn()*7)*s})}
 for(let i=0;i<9*s*n;i++){const a=Rn()*6.283,v=120+Rn()*220*s;q({t:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-60,life:.3+Rn()*.55,max:.85,r:1})}}}
// 2D-Ebene: was jetzt die Grafikkarte zeichnet, dort weglassen
{const _dp=drawParts;drawParts=function(c,top){if(!r4On())return _dp(c,top);const P=G.parts;G.parts=P.filter(p=>p.t==='gib'||p.t==='chute');try{_dp(c,top)}finally{G.parts=P}};
 const _uo=unitOv;unitOv=function(c,u){if(!r4On())_uo(c,u)};
 const _bo=drawBldOv;drawBldOv=function(c,b){if(!r4On())return _bo(c,b);const f=b.flash;if(b.type!=='tesla')b.flash=0;_bo(c,b);b.flash=f};
 const _nn=drawNight;drawNight=function(c){if(!r4On())return _nn(c);const _dn=dayDark;dayDark=()=>0;try{_nn(c)}finally{dayDark=_dn}};
 const _re=render;render=function(){R4.prj=null;return _re.apply(this,arguments)}}

// Gemalte Pflanzen nur für die 2D-Ansicht; in 3D stehen dort echte Bäume
{const _pl=plant,_gw=genWorld,_h=r3Hide;let Q=[];plant=function(cx){if(S.r3d!==false&&r3Init()){Q.push([].slice.call(arguments,1));return}return _pl.apply(this,arguments)};genWorld=function(){Q=[];return _gw.apply(this,arguments)};
 r3Hide=function(){_h();if(Q.length&&G&&terrainCv){const c=terrainCv.getContext('2d');c.save();c.scale(TS,TS);for(const a of Q)_pl(c,...a);c.restore();Q=[]}}}
