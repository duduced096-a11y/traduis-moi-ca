/* Le jeu : monde 3D, combats, capture, gardiens, arène. L'interface est dans index.html (objet UI). */
const Jeu=(()=>{
const D=Donnees,M=Modeles,V=THREE,U=1.5,TAU=Math.PI*2,PVM=1.55;
const rnd=(a,b)=>a+Math.random()*(b-a),pris=l=>l[Math.floor(Math.random()*l.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;
const ecart=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
let S,UI,ren,scene,cam,soleil,hemi,monde=null,mode='ile',ents=[],J=null,tirs=[],zones=[],taches=[],textes=[],duel=null,ar=null,pause=true,T=0,secousse=0,calme=9,capt=null,dpr=1,vw=1,vh=1,camD=30,camP=new V.Vector3(),membres=[],recharge=0,prep=null;

/* ---------- Rendu ---------- */
function initRendu(cv){
  ren=new V.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=V.PCFShadowMap;
  scene=new V.Scene();cam=new V.PerspectiveCamera(36,1,1,160);hemi=new V.HemisphereLight('#ffffff','#9a8fc4',.62);scene.add(hemi);
  soleil=new V.DirectionalLight('#fff1d4',.52);soleil.castShadow=true;soleil.shadow.mapSize.set(1024,1024);const c=soleil.shadow.camera;c.left=c.bottom=-19;c.right=c.top=19;c.near=1;c.far=70;soleil.shadow.bias=-.002;soleil.shadow.normalBias=.04;scene.add(soleil,soleil.target);
  initFx();taille();addEventListener('resize',taille)}
let qualite=2;
function taille(){vw=innerWidth;vh=innerHeight;dpr=Math.min(qualite,devicePixelRatio||1);ren.setPixelRatio(dpr);ren.setSize(vw,vh,false);cam.aspect=vw/vh;cam.updateProjectionMatrix();const t=Math.tan(18*Math.PI/180);camD=clamp(6.9/(t*cam.aspect),25,46);UI?.taille?.(vw,vh)}

const O=new V.Object3D(),C=new V.Color(),v3=new V.Vector3();
const matSol=new V.MeshLambertMaterial({vertexColors:true}),matEau=new V.MeshBasicMaterial({vertexColors:true});
const EAU=['#37a9e0','#2f8f95','#2fc0d8','#5fb4e8','#ff6a1f','#6f8cf0'],EAU2=['#5cc0ee','#46a5a5','#5fd8e6','#8ccdf5','#ffa32e','#93a9ff'];
const dec={};const decor=(n,z)=>dec[n+z]??=M.fondre(typeof M.DEC[n]=='function'?M.DEC[n]():M.DEC[n][z](),0,true);
/* Construit toute une carte par morceaux de 16 cases, affichés seulement s'ils sont proches */
function construire(c){
  const g=new V.Group(),R=D.hasard(3),mc=[],{w,h,t,z}=c,at=(i,j)=>i<0||j<0||i>=w||j>=h?-1:j*w+i;
  c.gros=new Map();// position des buissons, pour les aplatir près du joueur
  for(let cj=0;cj<h;cj+=16)for(let ci=0;ci<w;ci+=16){
    const G=new V.Group(),pos=[],nor=[],col=[],ep=[],ec=[],inst={};
    const quad=(P,K,a,b,d,e,c1,n)=>{for(const p of[a,b,d,a,d,e]){P.push(...p);K.push(c1.r,c1.g,c1.b);if(n)nor.push(...n)}};
    const add=(n,zz,x,y,q,s,r)=>{(inst[n+'|'+zz]??=[]).push([x,y,q,s,r])};
    for(let j=cj;j<Math.min(h,cj+16);j++)for(let i=ci;i<Math.min(w,ci+16);i++){
      const k=j*w+i,ty=t[k],zz=z[k]<0?-1:z[k],x=i*U,y=j*U,cx=x+U/2,cz=y+U/2;
      if(ty==2){const q=zz<0?0:zz;C.set((i+j)%2?EAU[q]:EAU2[q]).lerp(new V.Color(EAU[q]),.55);quad(ep,ec,[x,-.42,y],[x,-.42,y+U],[x+U,-.42,y+U],[x+U,-.42,y],C);continue}
      const Z=D.ZONES[zz];C.set(ty==4?['#ecd59a','#c9b27c','#fff0c4','#c3dcea','#a37a63','#bcaee6'][zz]:Z.sol[(i+j)%2]);const n=R()*.035-.017;C.offsetHSL(0,0,n);quad(pos,col,[x,0,y],[x,0,y+U],[x+U,0,y+U],[x+U,0,y],C,[0,1,0]);
      const bord=C.clone().multiplyScalar(.72);for(const[a,b,p,q,no]of[[0,1,[x,0,y+U],[x+U,0,y+U],[0,0,1]],[1,0,[x+U,0,y+U],[x+U,0,y],[1,0,0]],[-1,0,[x,0,y],[x,0,y+U],[-1,0,0]]]){const m=at(i+a,j+b);if(m>=0&&t[m]==2)quad(pos,col,p,[p[0],-.6,p[2]],[q[0],-.6,q[2]],q,bord,no)}
      if(ty==1){if(R()<.3)add('arbre',zz,cx,0,cz,U*rnd2(R,.8,1),R()*6);else add('mur',zz,cx,0,cz,U,Math.floor(R()*4)*Math.PI/2)}
      if(ty==5)add('falaise',zz,cx,0,cz,U*[1,1.12][(i*7+j*3)%2],0);
      if(ty==3){add('buisson',zz,cx,0,cz,U,R()*.3);const l=inst['buisson|'+zz];c.gros.set(k,{n:'buisson|'+zz,i:l.length-1,g:G})}
      if(ty==0&&R()<.1)add('fleur',zz,cx+rnd2(R,-.5,.5),0,cz+rnd2(R,-.5,.5),1,R()*6)}
    const faire=(P,K,N,mat)=>{if(!P.length)return;const b=new V.BufferGeometry();b.setAttribute('position',new V.Float32BufferAttribute(P,3));b.setAttribute('color',new V.Float32BufferAttribute(K,3));if(N)b.setAttribute('normal',new V.Float32BufferAttribute(N,3));const m=new V.Mesh(b,mat);m.receiveShadow=!!N;G.add(m)};
    faire(pos,col,nor,matSol);faire(ep,ec,null,matEau);G.userData.m={};
    for(const n in inst){const[a,b]=n.split('|'),m=new V.InstancedMesh(decor(a,+b),M.toon,inst[n].length);inst[n].forEach((q,i)=>{O.position.set(q[0],q[1],q[2]);O.rotation.set(0,q[4],0);O.scale.setScalar(q[3]);O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.frustumCulled=false;m.castShadow=a!='fleur'&&a!='buisson';m.receiveShadow=false;m.userData.q=inst[n];G.userData.m[n]=m;G.add(m)}
    G.userData.c=[(ci+8)*U,(cj+8)*U];mc.push(G);g.add(G)}
  const mer=new V.Mesh(new V.PlaneGeometry(600,600),new V.MeshBasicMaterial({color:'#37a9e0'}));mer.rotation.x=-Math.PI/2;mer.position.set(w*U/2,-.55,h*U/2);g.add(mer);
  c.groupe=g;c.mc=mc;c.objets=new V.Group();g.add(c.objets);return c}
const rnd2=(R,a,b)=>a+R()*(b-a);
const poserObj=(n,x,z,s=1,arg)=>{const m=new V.Mesh(arg?M.fondre(M.DEC[n](arg)):decor(n,''),M.toon);m.position.set(x,0,z);m.scale.setScalar(s);m.castShadow=true;monde.objets.add(m);return m};
const cx=i=>(i+.5)*U;
const type=(x,z)=>{const i=Math.floor(x/U),j=Math.floor(z/U);return i<0||j<0||i>=monde.w||j>=monde.h?5:monde.t[j*monde.w+i]};
const zoneA=(x,z)=>{const i=clamp(Math.floor(x/U),0,monde.w-1),j=clamp(Math.floor(z/U),0,monde.h-1),q=monde.z[j*monde.w+i];return q<0?0:q};
const plein=(x,z)=>{const t=type(x,z);return t==1||t==2||t==5||t==6},opaque=(x,z)=>{const t=type(x,z);return t==1||t==5||t==6};
const vue=(ax,az,bx,bz)=>{const d=hyp(bx-ax,bz-az),n=Math.ceil(d/.6);for(let i=1;i<n;i++)if(opaque(ax+(bx-ax)*i/n,az+(bz-az)*i/n))return false;return true};
const buisson=(x,z)=>type(x,z)==3;

/* ---------- Effets ---------- */
let pts,PT=[],anneaux=[],matC={},viseur;const NP=280;
const mat=(c,o=1)=>matC[c+o]??=new V.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o==1,side:V.DoubleSide});
const gCercle=new V.CircleGeometry(1,32).rotateX(-Math.PI/2),gAnneau=new V.RingGeometry(.8,1,36).rotateX(-Math.PI/2);
const GT={balle:new V.SphereGeometry(1,10,8),plume:new V.ConeGeometry(.55,2.6,5).rotateX(Math.PI/2),lune:new V.TorusGeometry(.8,.28,6,12,3.8).rotateX(Math.PI/2),etoile:new V.IcosahedronGeometry(1.1,0),vague:new V.TorusGeometry(1,.4,6,14,Math.PI).rotateX(-.5),roc:new V.DodecahedronGeometry(1,0)};
function initFx(){pts=new V.InstancedMesh(new V.IcosahedronGeometry(1,0),new V.MeshBasicMaterial({color:'#ffffff'}),NP);pts.frustumCulled=false;for(let i=0;i<NP;i++){O.scale.setScalar(0);O.updateMatrix();pts.setMatrixAt(i,O.matrix);pts.setColorAt(i,C.set('#fff'))}scene.add(pts);viseur=new V.Group();viseur.visible=false;scene.add(viseur)}
let pi=0;
function eclat(x,y,z,c,n=6,f=3,r=.13){for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.3,1)*f;PT[pi=(pi+1)%NP]={x,y,z,vx:Math.cos(a)*v,vy:rnd(1,3.5)*f/3,vz:Math.sin(a)*v,l:rnd(.3,.6),r:r*rnd(.6,1.3),c}}}
function anneau(x,z,r,c,d=.35,plein){const m=new V.Mesh(plein?gCercle:gAnneau,new V.MeshBasicMaterial({color:c,transparent:true,opacity:.8,depthWrite:false,side:V.DoubleSide}));m.position.set(x,.09,z);scene.add(m);anneaux.push({m,t:0,d,r})}
function dire(x,y,z,s,c='#fff',t=20){textes.push({x,y,z,s,c,t,l:.9,dx:rnd(-.3,.3)});if(textes.length>40)textes.shift()}
function menace(x,z,r,d,c='#ff2f4a'){const a=new V.Mesh(gCercle,mat(c,.22)),b=new V.Mesh(gCercle,mat(c,.4));a.position.set(x,.06,z);b.position.set(x,.075,z);a.scale.setScalar(r);b.scale.setScalar(.01);scene.add(a,b);zones.push({x,z,r,t:d,d,menace:1,m:a,m2:b})}

/* ---------- Combattants ---------- */
function creer(o){
  const evo=o.niv>=D.NIVEVO&&o.sp!='astralion',s=D.SP[o.sp],e={sp:o.sp,niv:o.niv,ch:!!o.ch,el:s.el,att:{...s.att},sup:s.sup,x:o.x,z:o.z,a:rnd(0,TAU),mun:3,jauge:0,eq:o.eq,vit:s.v,rech:s.rech,cad:0,etourdi:0,lent:0,racine:0,bouclier:0,poison:null,vu:0,flash:0,calme:9,mult:o.mult||1,force:D.force(o.niv)*(o.mult||1),bonus:1,taille:o.taille||1,y:0,kx:0,kz:0,ia:o.ia,...o.plus};
  e.max=Math.round(D.pvDe(o.sp,o.niv)*PVM*(o.pvx||1));e.pv=o.pv??e.max;e.r=.52*(evo?1.12:1)*e.taille;e.mod=M.creature(o.sp,evo,o.ch);e.mod.racine.scale.setScalar(e.taille*.98);e.mod.racine.position.set(e.x,0,e.z);scene.add(e.mod.racine);
  if(e.ch){e.brille=0}ents.push(e);return e}
function retirer(e){e.mort=true;scene.remove(e.mod?.racine||e.m);const i=ents.indexOf(e);if(i>=0)ents.splice(i,1)}
function bouge(e,dx,dz){const r=Math.min(.45,e.r*.8),ok=(x,z)=>!plein(x-r,z-r)&&!plein(x+r,z-r)&&!plein(x-r,z+r)&&!plein(x+r,z+r);let b=false;if(ok(e.x+dx,e.z))e.x+=dx;else b=true;if(ok(e.x,e.z+dz))e.z+=dz;else b=true;return b}
const vivants=()=>ents.filter(e=>!e.mort);
const cache=(e,par)=>e.vu<=0&&buisson(e.x,e.z)&&hyp(e.x-par.x,e.z-par.z)>3;
function plusProche(e,max,f){let c=null,m=max;for(const o of ents){if(o.mort||o.eq==e.eq||o.piege||(f&&!f(o))||cache(o,e))continue;const d=hyp(o.x-e.x,o.z-e.z)-o.r;if(d<m){m=d;c=o}}return c}

function toucher(e,deg,src,el,o={}){
  if(e.mort||e.piege||e.invul>0||(src&&src.eq==e.eq))return 0;
  if(e.caisse){e.pv-=deg;e.vu=1;eclat(e.x,.9,e.z,'#c98a4a',4);if(e.pv<=0)casserCaisse(e);return 0}
  const ef=el?D.effet(el,e.el):1;let d=deg*ef*rnd(.93,1.07);if(e.bouclier>0)d*=.22;if(src?.ia&&e==J&&mode=='ile')d*=.62;if(src==J&&mode=='ile')d*=1.08;d=Math.max(1,Math.round(d));
  e.pv-=d;e.flash=.08;e.calme=0;e.vu=Math.max(e.vu,.8);if(e==J){calme=0;secousse=Math.max(secousse,.18);UI.vibre(12)}if(src==J)calme=0;
  if(src&&!src.mort&&!o.sansJauge)src.jauge=Math.min(100,src.jauge+100*d/ef/(165*src.force));
  if(!o.muet||Math.random()<.4)dire(e.x,2.1*e.taille,e.z,String(d),ef>1?'#ffd23f':ef<1?'#b8c4d6':e==J?'#ff8a8a':'#fff',ef>1?25:19);
  if(ef>1&&!o.muet&&Math.random()<.35)dire(e.x,2.9*e.taille,e.z,'Efficace !','#ffd23f',15);
  eclat(e.x,.9*e.taille,e.z,D.ELEM[el||e.el].c,o.muet?1:4);if(o.lent)e.lent=Math.max(e.lent,1.3);if(o.etourdi)e.etourdi=Math.max(e.etourdi,o.etourdi*(e.boss?.35:1));
  if(o.pousse&&!e.boss){e.kx+=Math.cos(o.ang)*o.pousse;e.kz+=Math.sin(o.ang)*o.pousse}
  if(e.ia&&src&&!e.cible)e.cible=src;if(!o.muet)UI.son('touche');if(e.pv<=0)ko(e,src);return d}
function ko(e,src){
  if(e.mort)return;e.pv=0;eclat(e.x,1,e.z,'#ffffff',14,5,.2);eclat(e.x,1,e.z,D.ELEM[e.el].c,14,5,.2);anneau(e.x,e.z,2.2*e.taille,'#ffffff',.4);UI.son('ko');retirer(e);
  if(mode=='arene')return koArene(e,src);
  if(e==J)return koJoueur();
  if(e.boss||e.eq=='ennemi')gagnerXp(e,e.boss?4:1.25);if(e.nid){e.nid.e=null;e.nid.repos=22}
  if(e.eq=='sauvage'){gagnerXp(e,1);const g=3+e.niv;S.or+=g;dire(e.x,1.4,e.z,'+'+g,'#ffe27a',16)}
  if(duel&&e==duel.e)suiteDuel()}

/* ---------- Attaques ---------- */
function tir(e,ang,o){const g=GT[o.g||'balle'],m=new V.Mesh(g,mat(o.c||D.ELEM[e.el].c)),r=o.r||.24;m.scale.setScalar(r*(o.gs||1));m.position.set(e.x+Math.cos(ang)*.5,.85*Math.min(1.5,e.taille),e.z+Math.sin(ang)*.5);m.rotation.y=Math.PI/2-ang;scene.add(m);
  const q={x:m.position.x,z:m.position.z,y:m.position.y,vx:Math.cos(ang)*o.vit,vz:Math.sin(ang)*o.vit,ang,reste:o.por,r,deg:o.deg*e.force*e.bonus,el:e.el,src:e,m,vus:new Set(),...o.q};q.r=r;tirs.push(q);return q}
function lob(e,x,z,o){const m=new V.Mesh(GT[o.g||'balle'],mat(o.c||D.ELEM[e.el].c));m.scale.setScalar(o.r||.36);scene.add(m);tirs.push({lob:1,x0:e.x,z0:e.z,x1:x,z1:z,t:0,dur:o.dur,h:o.h||3.4,m,f:o.f,src:e});if(e!=J)menace(x,z,o.zone,o.dur)}
function exploser(x,z,r,deg,src,el,o={}){anneau(x,z,r,o.c||D.ELEM[el].c,.32,true);anneau(x,z,r*1.1,'#ffffff',.3);eclat(x,.4,z,o.c||D.ELEM[el].c,Math.min(18,6+r*4),4,.17);let s=0;for(const e of[...ents]){const d=hyp(e.x-x,e.z-z);if(d<r+e.r*.6)s+=toucher(e,deg,src,el,{...o,ang:Math.atan2(e.z-z,e.x-x)})}if(src==J)secousse=Math.max(secousse,.14);return s}
function flaque(x,z,r,d,dps,src,el,c){const m=new V.Mesh(gCercle,mat(c||D.ELEM[el].c,.42));m.position.set(x,.05+zones.length*.0006,z);m.scale.setScalar(.1);scene.add(m);zones.push({x,z,r,t:d,d,dps,src,el,m,tic:0})}
const plus=(t,f)=>taches.push({t,f});
function attaquer(e,ang,dist){
  if(e.mun<1||e.cad>0||e.etourdi>0||e.mort||e.dash||e.saut)return false;const a=e.att;e.mun--;e.cad=a.t=='rafale'?.34:.24;e.a=ang;e.vise=.4;e.vu=1.3;e.mod.taper();const F=e.force*e.bonus;UI.son(a.t=='griffe'?'griffe':a.t=='lobe'?'lobe':'tir',e==J);
  dist=clamp(dist||a.por,.8,a.por);
  if(a.t=='eventail')for(let i=0;i<a.n;i++)tir(e,ang+(i/(a.n-1)-.5)*a.ang,{deg:a.deg,por:a.por,vit:a.vit*rnd(.94,1.06),g:e.sp=='astralion'?'etoile':e.sp=='glaglon'?'plume':'balle',gs:e.sp=='glaglon'?.8:1,q:{lent:a.lent}});
  if(a.t=='rafale')for(let i=0;i<a.n;i++)plus(i*.07,()=>{if(!e.mort)tir(e,(e==J||!e.cible?ang:e.a)+rnd(-.04,.04),{deg:a.deg,por:a.por,vit:a.vit,r:.26})});
  if(a.t=='tir')tir(e,ang,{deg:a.deg,por:a.por,vit:a.vit,g:'plume',r:.26,q:{perce:1}});
  if(a.t=='boomer')tir(e,ang,{deg:a.deg,por:a.por,vit:a.vit,g:'lune',r:.42,q:{boomer:1,perce:1}});
  if(a.t=='chaine')tir(e,ang,{deg:a.deg,por:a.por,vit:a.vit,g:'etoile',r:.24,q:{chaine:2}});
  if(a.t=='griffe'){const d=Math.min(1.1,dist*.35);for(let i=0;i<5;i++)plus(i*.014,()=>bouge(e,Math.cos(ang)*d/5,Math.sin(ang)*d/5));plus(.06,()=>{if(e.mort)return;const q=new V.Mesh(new V.RingGeometry(a.por*.45,a.por*e.taille,18,1,-ang-a.ang/2,a.ang).rotateX(-Math.PI/2),new V.MeshBasicMaterial({color:D.ELEM[e.el].c,transparent:true,opacity:.75,depthWrite:false,side:V.DoubleSide}));q.position.set(e.x,.5,e.z);scene.add(q);anneaux.push({m:q,t:0,d:.17,fixe:1});for(const o of[...ents]){const x=o.x-e.x,z=o.z-e.z,h=hyp(x,z);if(h<a.por*e.taille+o.r&&(h<1||Math.abs(ecart(ang,Math.atan2(z,x)))<a.ang/2+.15))toucher(o,a.deg*F,e,e.el,{pousse:3,ang})}})}
  if(a.t=='lobe'){const x=e.x+Math.cos(ang)*dist,z=e.z+Math.sin(ang)*dist;lob(e,x,z,{dur:a.vit,zone:a.zone,c:e.sp=='champy'?'#c77bff':undefined,f:()=>{exploser(x,z,a.zone,a.deg*F,e,e.el,{c:e.sp=='champy'?'#c77bff':undefined});if(a.flaque)flaque(x,z,a.zone,a.flaque.d,a.flaque.dps*F,e,e.el,e.sp=='champy'?'#a24be0':'#ff5a14')}})}
  if(e.boss&&e.pv<e.max*.5&&a.t!='griffe')plus(.3,()=>{if(!e.mort)for(let i=0;i<8;i++)tir(e,i/8*TAU+T,{deg:a.t=='lobe'?a.deg*.35:a.deg*.8,por:9,vit:9,r:.28})});
  return true}
function superAtt(e,ang,dist){
  if(e.jauge<100||e.etourdi>0||e.mort||e.dash||e.saut)return false;e.jauge=0;e.a=ang;e.vise=.5;e.vu=1.5;e.mod.taper();UI.son('super');dire(e.x,2.8*e.taille,e.z,e.sup.nom,'#ffe27a',19);anneau(e.x,e.z,2.4,'#ffe27a',.4);const F=e.force*e.bonus,t=e.sup.t,el=e.el;const pt=m=>{const d=clamp(dist??m,.5,m);return[e.x+Math.cos(ang)*d,e.z+Math.sin(ang)*d]};if(e==J)secousse=.25;
  if(t=='ruee')e.dash={ang,vit:25,t:.34,deg:34*F,vus:new Set(),feu:1};
  if(t=='vague')tir(e,ang,{deg:32,por:13,vit:14,g:'vague',r:1.45,gs:1,q:{perce:1,pousse:13,fantome:1}});
  if(t=='racines'){const[x,z]=pt(8);if(e!=J)menace(x,z,3,.45);plus(e==J?.12:.45,()=>{exploser(x,z,3,26*F,e,el);for(const o of ents)if(o.eq!=e.eq&&hyp(o.x-x,o.z-z)<3.3)o.racine=o.boss?.8:2.2;soin(e,.28)})}
  if(t=='orage'){const[x,z]=pt(9);for(let i=0;i<8;i++){const a=rnd(0,TAU),r=i?rnd(0,2.7):0,q=x+Math.cos(a)*r,w=z+Math.sin(a)*r;if(e!=J)menace(q,w,1.25,.45+i*.14);plus((e==J?.08:.45)+i*.14,()=>{eclair(q,w);exploser(q,w,1.25,20*F,e,el,{etourdi:.3})})}}
  if(t=='nuage'){const[x,z]=pt(7.5);flaque(x,z,3.5,5,17*F,e,el,'#a24be0')}
  if(t=='nova'){const n=e.sp=='astralion'?20:16;for(let i=0;i<n;i++)tir(e,ang+i/n*TAU,{deg:22,por:10,vit:17,g:e.sp=='astralion'?'etoile':'plume',r:.26,q:{perce:1}})}
  if(t=='bouclier'){e.bouclier=3;soin(e,.25)}
  if(t=='meteore'){const[x,z]=pt(9);menace(x,z,2.7,.85,e==J?'#ffd23f':undefined);const m=new V.Mesh(GT.roc,mat('#ff6a1f'));m.scale.setScalar(1.1);scene.add(m);tirs.push({lob:1,x0:x-5,z0:z-5,x1:x,z1:z,t:0,dur:.85,h:0,y0:17,m,src:e,f:()=>{exploser(x,z,2.7,56*F,e,el,{etourdi:1});secousse=.45;flaque(x,z,2,2.5,12*F,e,el,'#ff5a14')}})}
  if(t=='gel'){if(e!=J)menace(e.x,e.z,4.8,.5);const q=()=>{if(!e.mort)exploser(e.x,e.z,4.8,18*F,e,el,{c:'#c9f3ff',etourdi:1.8,lent:1})};e==J?q():plus(.5,q)}
  if(t=='ombre'){const[x,z]=pt(7.5);let u=1;while(u>0&&plein(e.x+(x-e.x)*u,e.z+(z-e.z)*u))u-=.08;eclat(e.x,1,e.z,'#5b3aa8',16,4,.2);e.x+=(x-e.x)*Math.max(0,u);e.z+=(z-e.z)*Math.max(0,u);const s=exploser(e.x,e.z,2.7,38*F,e,el);e.pv=Math.min(e.max,e.pv+s*.5)}
  if(t=='seisme'){const[x,z]=pt(6.5);if(e!=J)menace(x,z,3.1,.55);e.saut={x0:e.x,z0:e.z,x1:x,z1:z,t:0,d:.55,f:()=>{exploser(e.x,e.z,3.1,38*F,e,el,{etourdi:1.1});secousse=.45}}}
  return true}
const soin=(e,q)=>{const v=Math.round(Math.min(e.max-e.pv,e.max*q));if(v>0){e.pv+=v;dire(e.x,2.2,e.z,'+'+v,'#7dff8a',20);eclat(e.x,1,e.z,'#7dff8a',8)}};
function eclair(x,z){const m=new V.Mesh(new V.CylinderGeometry(.16,.05,9,5),new V.MeshBasicMaterial({color:'#fff6b0',transparent:true,opacity:1}));m.position.set(x,4.5,z);scene.add(m);anneaux.push({m,t:0,d:.16,fixe:1});UI.son('foudre')}

/* ---------- Cerveau des ennemis ---------- */
function penser(e,dt){
  const ia=e.ia;let dx=0,dz=0,v=1;if(e.etourdi>0)return;
  if(!e.t1||(e.t1-=dt)<=0){e.t1=rnd(.25,.45);const v=ia.vision||9.5;let c=plusProche(e,e.cible?v*1.6:v);if(ia.arene&&!c)c=plusProche(e,60);e.cible=c}
  const c=e.cible&&!e.cible.mort&&!e.cible.piege?e.cible:null;
  if(ia.nid){const d=hyp(e.x-ia.nid[0],e.z-ia.nid[1]);if(d>(ia.laisse||17)){e.retour=true;e.cible=null}if(e.retour){if(d<3)e.retour=false;else{const a=Math.atan2(ia.nid[1]-e.z,ia.nid[0]-e.x);return aller(e,Math.cos(a),Math.sin(a),1.2,dt)}}}
  if(!c){if(!e.pt||(e.t2-=dt)<=0){const n=ia.nid||[e.x,e.z];e.pt=[n[0]+rnd(-4,4),n[1]+rnd(-4,4)];e.t2=rnd(2,5)}const d=hyp(e.pt[0]-e.x,e.pt[1]-e.z);if(d>.6){dx=(e.pt[0]-e.x)/d;dz=(e.pt[1]-e.z)/d;v=.38}return aller(e,dx,dz,v,dt)}
  const d=hyp(c.x-e.x,c.z-e.z)||.01,ax=(c.x-e.x)/d,az=(c.z-e.z)/d,a=e.att,por=a.por*(a.t=='griffe'?e.taille:1),voit=vue(e.x,e.z,c.x,c.z),lobe=a.t=='lobe';
  if(e.arme>0){e.arme-=dt;if(e.arme<=0){const p=ia.vise??.35,tv=a.t=='lobe'?a.vit:d/(a.vit||20),q=[c.x+(c.vx||0)*tv*p,c.z+(c.vz||0)*tv*p],er=rnd(-1,1)*(ia.erreur??.14);attaquer(e,Math.atan2(q[1]-e.z,q[0]-e.x)+er,hyp(q[0]-e.x,q[1]-e.z))}return aller(e,0,0,0,dt,Math.atan2(az,ax))}
  if((e.t3=(e.t3||rnd(.4,1.1))-dt)<=0){const ok=d<por*.96&&(voit||lobe);if(ok&&e.jauge>=100&&d<8.5){e.t3=1;superAtt(e,Math.atan2(az,ax),d);return}if(ok&&e.mun>=1){e.arme=ia.arme??.34;e.t3=(ia.cd??1.5)*rnd(.75,1.25);return}e.t3=.12}
  if(!e.t4||(e.t4-=dt)<=0){e.t4=rnd(.7,1.8);e.cote=Math.random()<.5?1:-1}
  const id=a.t=='griffe'?por*.55:por*(ia.ideal||.68),fuite=ia.arene&&e.pv<e.max*.3&&e.calme<3;
  let k=fuite?-1:d>id+.8||!voit?1:d<id-1.3?-.8:0;dx=ax*k-az*e.cote*(k==1&&a.t!='griffe'?.35:.8);dz=az*k+ax*e.cote*(k==1&&a.t!='griffe'?.35:.8);
  if(a.t=='griffe'&&k==1){dx=ax-az*e.cote*.25;dz=az+ax*e.cote*.25}
  // les adversaires dressés esquivent
  if(ia.esquive)for(const t of tirs){if(t.src.eq==e.eq||t.lob)continue;const x=e.x-t.x,z=e.z-t.z,h=hyp(x,z);if(h<4&&(x*t.vx+z*t.vz)>0&&Math.random()<ia.esquive){const s=Math.sign(x*t.vz-z*t.vx)||1;dx=t.vz*s;dz=-t.vx*s;break}}
  for(const z of zones){if((z.menace||z.dps)&&hyp(z.x-e.x,z.z-e.z)<z.r+.4&&(z.menace?ia.arene:z.src?.eq!=e.eq)){const h=hyp(e.x-z.x,e.z-z.z)||1;dx=(e.x-z.x)/h;dz=(e.z-z.z)/h}}
  if(ar&&ar.gaz){const q=hyp(e.x-ar.cx,e.z-ar.cz);if(q>ar.r-2){dx=(ar.cx-e.x)/q;dz=(ar.cz-e.z)/q}}
  aller(e,dx,dz,1,dt,Math.atan2(az,ax))}
function aller(e,dx,dz,v,dt,regard){const h=hyp(dx,dz);if(e.racine>0||h<.05){e.vx=e.vz=0;if(regard!=null)e.a+=ecart(e.a,regard)*Math.min(1,dt*10);e.alt=0;return}
  dx/=h;dz/=h;if(e.detour>0){e.detour-=dt;const c=Math.cos(e.dc),s=Math.sin(e.dc);[dx,dz]=[dx*c-dz*s,dx*s+dz*c]}
  const V=e.vit*v*(e.lent>0?.55:1)*(e.ia&&mode=='ile'&&!e.ia.vif?.72:.95),x=e.x,z=e.z;bouge(e,dx*V*dt,dz*V*dt);e.vx=(e.x-x)/dt;e.vz=(e.z-z)/dt;e.alt=hyp(e.vx,e.vz);if(e.alt<V*.45&&!(e.detour>0)){e.detour=rnd(.35,.8);e.dc=(Math.random()<.5?1:-1)*rnd(1.2,1.9)}
  e.a+=ecart(e.a,regard!=null&&e.cible?regard:Math.atan2(dz,dx))*Math.min(1,dt*9)}

/* ---------- Boucle de combat ---------- */
const ctl={dx:0,dz:0};
function pas(dt){
  T+=dt;calme+=dt;for(let i=taches.length-1;i>=0;i--)if(taches[i]&&(taches[i].t-=dt)<=0){const f=taches[i].f;taches.splice(i,1);f()}
  for(const e of[...ents]){if(e.mort)continue;if(e.caisse){e.vu-=dt;continue}
    for(const k of['cad','etourdi','lent','racine','bouclier','vu','vise','invul'])if(e[k]>0)e[k]-=dt;e.calme+=dt;e.mun=Math.min(3,e.mun+dt/e.rech/(e.ia&&mode=='ile'?1.5:1));
    if(e.poison){e.poison.t-=dt;if((e.poison.tic-=dt)<=0){e.poison.tic=.5;toucher(e,e.poison.dps*.5,e.poison.src,null,{muet:1,sansJauge:1})}if(e.poison&&e.poison.t<=0)e.poison=null;if(e.mort)continue}
    if(e.kx||e.kz){bouge(e,e.kx*dt,e.kz*dt);const f=Math.exp(-dt*7);e.kx*=f;e.kz*=f;if(hyp(e.kx,e.kz)<.3)e.kx=e.kz=0}
    if(e.dash){const q=e.dash;q.t-=dt;const b=bouge(e,Math.cos(q.ang)*q.vit*dt,Math.sin(q.ang)*q.vit*dt);if((q.p=(q.p||0)-dt)<=0){q.p=.06;flaque(e.x,e.z,.85,1.8,14*e.force,e,e.el,'#ff5a14')}for(const o of[...ents])if(!q.vus.has(o)&&o.eq!=e.eq&&hyp(o.x-e.x,o.z-e.z)<1.1+o.r){q.vus.add(o);toucher(o,q.deg,e,e.el,{pousse:8,ang:q.ang})}if(q.t<=0||b)e.dash=null;e.alt=12}
    else if(e.saut){const q=e.saut;q.t+=dt;const k=Math.min(1,q.t/q.d),x=q.x0+(q.x1-q.x0)*k,z=q.z0+(q.z1-q.z0)*k;if(!plein(x,z)){e.x=x;e.z=z}e.y=Math.sin(k*Math.PI)*3.2;if(k>=1){e.y=0;e.saut=null;q.f()}}
    else if(e.piege){}
    else if(e==J)joueur(dt);else penser(e,dt);
    if(e.mort)continue;
    if(e.ia&&e.calme>4&&!e.cible&&e.pv<e.max&&!e.boss)e.pv=Math.min(e.max,e.pv+e.max*.12*dt);
    if(mode=='arene'&&e.calme>3.2&&e.pv<e.max)e.pv=Math.min(e.max,e.pv+e.max*.12*dt);
    for(const o of ents)if(o!==e&&!o.mort&&!e.saut&&!o.saut){const x=e.x-o.x,z=e.z-o.z,h=hyp(x,z),r=(e.r+o.r)*.85;if(h<r&&h>.001&&!(e.caisse))bouge(e,x/h*(r-h)*.5,z/h*(r-h)*.5)}
    if(e.boss)patron(e,dt)}
  for(const q of tirs){
    if(q.lob){q.t+=dt;const k=Math.min(1,q.t/q.dur),x=q.x0+(q.x1-q.x0)*k,z=q.z0+(q.z1-q.z0)*k;q.m.position.set(x,(q.y0?q.y0*(1-k):.9*(1-k)+Math.sin(k*Math.PI)*q.h)+.2,z);q.m.rotation.x+=dt*9;if(q.src&&Math.random()<dt*30)eclat(x,q.m.position.y,z,q.m.material.color.getStyle(),1,.6,.11);if(k>=1){q.fin=true;q.f()}continue}
    const pasD=hyp(q.vx,q.vz)*dt;
    if(q.boomer&&!q.ret&&q.reste<=0){q.ret=true;q.vus.clear();q.reste=30}
    if(q.ret){const s=q.src,a=Math.atan2(s.z-q.z,s.x-q.x),v=hyp(q.vx,q.vz);q.vx=Math.cos(a)*v;q.vz=Math.sin(a)*v;if(s.mort||hyp(s.x-q.x,s.z-q.z)<.8)q.fin=true}
    q.x+=q.vx*dt;q.z+=q.vz*dt;q.reste-=pasD;if(q.reste<=0&&!q.boomer)q.fin=true;if(!q.fantome&&!q.ret&&opaque(q.x,q.z)){if(q.boomer)q.reste=0;else{q.fin=true;eclat(q.x,q.y,q.z,'#ffffff',3,2,.09)}}
    q.m.position.set(q.x,q.y,q.z);if(q.boomer)q.m.rotation.y+=dt*16;if(Math.random()<dt*24)eclat(q.x,q.y,q.z,q.m.material.color.getStyle(),1,.5,.09);
    for(const e of[...ents]){if(e.mort||e.eq==q.src.eq||q.vus.has(e)||e.piege)continue;if(hyp(e.x-q.x,e.z-q.z)<e.r+q.r*.9+.08){q.vus.add(e);toucher(e,q.deg,q.src,q.el,{lent:q.lent,pousse:q.pousse,ang:q.ang});
      if(q.chaine){let u=e;for(let i=0;i<q.chaine;i++){let n=null,m=4.2;for(const o of ents)if(!o.mort&&o.eq!=q.src.eq&&!q.vus.has(o)){const d=hyp(o.x-u.x,o.z-u.z);if(d<m){m=d;n=o}}if(!n)break;q.vus.add(n);arc(u,n);toucher(n,q.deg*.7,q.src,q.el);u=n}}
      if(!q.perce){q.fin=true;break}}}}
  tirs=tirs.filter(q=>{if(q.fin)scene.remove(q.m);return!q.fin});
  for(const z of zones){z.t-=dt;if(z.menace){z.m2.scale.setScalar(Math.max(.01,z.r*(1-z.t/z.d)));continue}const k=Math.min(1,(z.d-z.t)*6,z.t*3);z.m.scale.setScalar(Math.max(.01,z.r*k));if((z.tic-=dt)<=0){z.tic=.4;for(const e of[...ents])if(!e.mort&&e.eq!=z.src.eq&&!e.caisse&&hyp(e.x-z.x,e.z-z.z)<z.r)toucher(e,z.dps*.4,z.src,z.el,{muet:1})}}
  zones=zones.filter(z=>{if(z.t<=0){scene.remove(z.m);if(z.m2)scene.remove(z.m2)}return z.t>0});
  if(capt)capture(dt);if(mode=='ile')ile(dt);else arene(dt);recharge-=dt}
function arc(a,b){const l=hyp(b.x-a.x,b.z-a.z),m=new V.Mesh(new V.BoxGeometry(.12,.12,l),new V.MeshBasicMaterial({color:'#fff0a0',transparent:true}));m.position.set((a.x+b.x)/2,.9,(a.z+b.z)/2);m.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);scene.add(m);anneaux.push({m,t:0,d:.16,fixe:1})}
function joueur(dt){const h=Math.min(1,hyp(ctl.dx,ctl.dz));if(h>.12&&J.etourdi<=0){const a=Math.atan2(ctl.dz,ctl.dx);aller(J,Math.cos(a),Math.sin(a),.45+.6*h,dt);J.detour=0;if(!(J.vise>0))J.a+=ecart(J.a,a)*Math.min(1,dt*14)}else{J.vx=J.vz=J.alt=0}}
function patron(e,dt){ // les gardiens ont une attaque spéciale annoncée au sol, et appellent du renfort
  if((e.tb=(e.tb??4)-dt)<=0&&e.cible&&e.etourdi<=0){e.tb=e.pv<e.max*.5?4.2:5.8;const c=e.cible,F=e.force;for(let i=0;i<(e.pv<e.max*.5?7:4);i++){const x=c.x+(i?rnd(-4.5,4.5):0),z=c.z+(i?rnd(-4.5,4.5):0);menace(x,z,1.7,1+i*.1);plus(1+i*.1,()=>{if(!e.mort){exploser(x,z,1.7,30*F,e,e.el);secousse=.2}})}}
  if(e.pv<e.max*.5&&!e.appel){e.appel=1;dire(e.x,4,e.z,'En colère !','#ff5a5a',26);secousse=.5;e.vit*=1.2;for(const s of[-1,1])creer({sp:pris(D.ZONES[e.z0].faune),niv:Math.max(1,e.niv-4),x:e.x+s*2.5,z:e.z+1.5,eq:'ennemi',ia:{nid:[e.x,e.z],vision:20,laisse:20,cd:1.8},plus:{renfort:1}})}}

/* ---------- Joueur : équipe, expérience ---------- */
const fiche=id=>S.cr[id];
function preparerEquipe(){membres=S.eq.map(id=>{const c=fiche(id),m=Math.round(D.pvDe(c.sp,c.niv)*PVM),a=membres.find(q=>q.id==id);return{id,pv:a&&!a.ko?Math.min(m,a.pv+Math.max(0,m-a.max)):a?.ko?0:m,max:m,ko:a?.ko||false,jauge:a?.jauge||0,mun:a?.mun??3}})}
let actif=0;
function entrer(i,x,z){const m=membres[i],c=fiche(m.id);if(J&&!J.mort){ranger();retirer(J)}actif=i;J=creer({sp:c.sp,niv:c.niv,ch:c.ch,x,z,eq:'joueur',pv:m.pv});J.jauge=m.jauge;J.mun=m.mun;J.membre=m;J.invul=.5;eclat(x,1,z,'#ffffff',12,4,.18);anneau(x,z,1.8,'#ffffff',.3);viserPour();UI.equipe(membres,actif)}
function ranger(){if(J?.membre){Object.assign(J.membre,{pv:Math.max(0,J.pv),jauge:J.jauge,mun:J.mun})}}
function changer(i){if(mode!='ile'||pause||i==actif||!membres[i]||membres[i].ko||!J||J.mort||J.dash||J.saut||recharge>0)return;const{x,z,a}=J;entrer(i,x,z);J.a=a;recharge=.8;UI.son('change')}
function koJoueur(){J.membre.ko=true;J.membre.pv=0;const{x,z}=J;UI.equipe(membres,actif);const n=membres.findIndex(m=>!m.ko);if(n>=0){plus(.55,()=>{entrer(n,x,z);J.invul=1.2;UI.info(D.nomDe(J.sp,J.niv)+' prend le relais !')})}
  else plus(1,()=>{finDuel();UI.info('Toute l’équipe est K.O. Retour à la fontaine.');soigner();const f=D.FONT[S.font||0];teleporter(cx(f.i),cx(f.j+2))})}
function soigner(){for(const m of membres){m.pv=m.max;m.ko=false}if(J&&!J.mort)J.pv=J.max;UI.equipe(membres,actif)}
function teleporter(x,z){viderEnts();entrer(Math.max(0,membres.findIndex(m=>!m.ko)),x,z);camP.set(x,0,z);UI.fondu()}
function viderEnts(){ranger();for(const e of[...ents])retirer(e);for(const q of tirs)scene.remove(q.m);for(const z of zones){scene.remove(z.m);if(z.m2)scene.remove(z.m2)}tirs=[];zones=[];taches=[];if(capt){scene.remove(capt.m);capt=null}J=null;for(const n of monde.nids){n.e=null;n.vu=0}}
function gagnerXp(e,k){const base=(10+e.niv*9)*k;membres.forEach((m,i)=>donnerXp(m.id,Math.round(base*(i==actif?1:.6)),m,i==actif))}
function donnerXp(id,n,m,visible){const c=fiche(id);if(c.niv>=D.NIVMAX)return;c.xp+=n;let monte=false;while(c.niv<D.NIVMAX&&c.xp>=D.xpPour(c.niv)){c.xp-=D.xpPour(c.niv);c.niv++;monte=true;if(c.niv==D.NIVEVO&&c.sp!='astralion')UI.evolution(c)}
  if(visible&&J)dire(J.x,2.6,J.z,'+'+n+' xp','#a8d8ff',15);if(!monte)return;const max=Math.round(D.pvDe(c.sp,c.niv)*PVM);if(m){if(m==J?.membre)ranger();if(!m.ko)m.pv=Math.min(max,m.pv+(max-m.max)+max*.35);m.max=max;m.jauge=100}
  if(visible&&J&&!J.mort){dire(J.x,3,J.z,'Niveau '+c.niv+' !','#ffe27a',28);anneau(J.x,J.z,3,'#ffe27a',.6);UI.son('niveau');const{x,z,a}=J;const h=J.invul;entrer(actif,x,z);J.a=a;J.invul=Math.max(h||0,.3)}UI.equipe(membres,actif)}
let nid=0;function ajouter(sp,niv,ch){const id='c'+(S.suite=(S.suite||0)+1);S.cr[id]={sp,niv,xp:0,ch:!!ch};S.vus[sp]=1;if(S.eq.length<3){S.eq.push(id);ranger();preparerEquipe();UI.equipe(membres,actif)}return id}

/* ---------- Capture ---------- */
const capturable=()=>{if(mode!='ile'||!J||J.mort||capt)return null;let c=null,m=9;for(const e of ents)if(e.eq=='sauvage'&&!e.mort&&e.pv<e.max*.42&&!cache(e,J)){const d=hyp(e.x-J.x,e.z-J.z);if(d<m){m=d;c=e}}return c};
function lancerPrisme(){const e=capturable();if(!e||recharge>0)return;recharge=1.2;UI.son('lobe');J.a=Math.atan2(e.z-J.z,e.x-J.x);J.vise=.4;const m=M.prisme();scene.add(m);capt={e,m,t:0,x0:J.x,z0:J.z,ph:0}}
function capture(dt){const c=capt,e=c.e;c.t+=dt;c.m.rotation.y+=dt*6;
  if(c.ph==0){if(e.mort){scene.remove(c.m);capt=null;return}const k=Math.min(1,c.t/.4);c.m.position.set(c.x0+(e.x-c.x0)*k,.9+Math.sin(k*Math.PI)*2.4,c.z0+(e.z-c.z0)*k);if(k>=1){c.ph=1;c.t=0;e.piege=true;e.poison=null;e.mod.racine.visible=false;c.x=e.x;c.z=e.z;eclat(e.x,1,e.z,'#ff8fb4',16,4,.17);anneau(e.x,e.z,2,'#ff8fb4',.4);
      const f=1-e.pv/(e.max*.42),mx=Math.max(...membres.map(m=>fiche(m.id).niv));c.ok=Math.random()<clamp(.5+f*.45-(Math.max(0,e.niv-mx-1)*.12)+(S.rate||0)*.15,.12,.98)}return}
  const k=c.t%.62;c.m.position.set(c.x+Math.sin(k*24)*.16*(k<.3?1:0),.42+Math.abs(Math.sin(Math.min(1,k/.3)*Math.PI))*.22,c.z);c.m.rotation.z=Math.sin(k*24)*.35*(k<.3?1:0);const n=Math.floor(c.t/.62);if(n!=c.n){c.n=n;if(n<3)UI.son('tic')}
  if(!c.ok&&c.t>(c.dur??=pris([.62,1.24,1.86]))){scene.remove(c.m);capt=null;e.piege=false;e.mod.racine.visible=true;e.pv=Math.min(e.max,e.pv+e.max*.12);e.cible=J;S.rate=(S.rate||0)+1;dire(e.x,2.4,e.z,'Raté !','#ff8a8a',24);eclat(e.x,1,e.z,'#ffffff',12);return}
  if(c.ok&&c.t>1.95){scene.remove(c.m);capt=null;S.rate=0;eclat(c.x,1,c.z,'#ffe27a',24,5,.18);anneau(c.x,c.z,3,'#ffe27a',.6);if(e.nid){e.nid.e=null;e.nid.repos=30}retirer(e);const neuf=!S.vus[e.sp];gagnerXp(e,1.2);ajouter(e.sp,e.niv,e.ch);UI.son('capture');UI.capture(e,neuf);UI.sauver()}}

/* ---------- L'île ---------- */
let carteIle=null,portes=[],coffres=[],gens=[],fonts=[];
function chargerIle(){
  mode='ile';ar=null;if(monde){viderEnts();scene.remove(monde.groupe)}
  if(!carteIle){carteIle=construire(D.carte());monde=carteIle;const o=monde.objets;
    fonts=D.FONT.map(f=>poserObj('fontaine',cx(f.i),cx(f.j)));for(const f of D.FONT)monde.t[f.j*monde.w+f.i]=1;
    monde.coffres.forEach((c,i)=>{coffres[i]=poserObj('coffre',cx(c.i),cx(c.j),1.05)});
    for(const[i,j,c]of[[35,59.4,'#e8604c'],[45.4,59.4,'#4a90d9'],[36,69.6,'#f0a83a']]){poserObj('maison',cx(i),cx(j),1.05,c);for(let a=-1;a<=1;a++)for(let b=-1;b<=0;b++)monde.t[Math.round(j+b)*monde.w+Math.round(i+a)]=1}
    const pa=D.PNJ[2],po=poserObj('portail',cx(pa.i),cx(pa.j),1);poserObj('etal',cx(36),cx(61.2));monde.t[61*monde.w+36]=1;
    for(const p of D.PORTES){const l=[];for(let a=0;a<p.l;a++){const m=poserObj('porte',cx(p.i+a),cx(p.j+1),U);l.push(m)}portes.push({...p,m:l})}
    const f=(q,o2)=>{const h=M.humain(q.c,o2);h.position.set(cx(q.i),0,cx(q.j));o.add(h);gens.push({...q,h})};
    f(D.PNJ[0],{chignon:1});f(D.PNJ[1],{barbe:1});for(const d of D.DRESSEURS)f({...d,dresseur:1},d.nom=='Kaï'?{casquette:'#e8432f',cheveux:'#2b2140'}:{cheveux:pris(['#4a2f28','#d9a441','#2b2140','#a8482f']),peau:pris(['#f0bd94','#c98a5e','#8d5a3b'])});
    for(const q of D.GARDIENS){const m=M.creature(q.sp,q.sp!='astralion');m.racine.position.set(cx(q.i),0,cx(q.j));m.racine.scale.setScalar(1.9);o.add(m.racine);gens.push({...q,id:'g'+q.z,gardien:1,h:m.racine,mod:m})}}
  monde=carteIle;scene.add(monde.groupe);majIle();preparerEquipe();const p=S.pos||[cx(40),cx(67)];camP.set(p[0],0,p[1]);if(S.eq.length){const i=membres.findIndex(m=>!m.ko);if(i<0)soigner();entrer(Math.max(0,i),plein(...p)?cx(40):p[0],plein(...p)?cx(67):p[1])}}
function majIle(){for(const p of portes){const o=S.ecus.length>=p.b;for(const m of p.m)m.visible=!o;for(let a=0;a<p.l;a++)monde.t[(p.j+1)*monde.w+p.i+a]=o?4:6}coffres.forEach((m,i)=>m.visible=!S.cof[i]);for(const g of gens)if(g.gardien)g.h.visible=!S.ecus.includes(g.z)&&!(g.z==5&&S.fini)}
let act=null;
function ile(dt){
  if(!J||J.mort)return;S.pos=[J.x,J.z];
  if(calme>3)for(const m of membres){const s=m==J.membre;if(s){if(J.pv<J.max)J.pv=Math.min(J.max,J.pv+J.max*.13*dt)}else if(m.ko){if(calme>6&&!duel){m.ko=false;m.pv=m.max*.35;UI.equipe(membres,actif)}}else if(m.pv<m.max)m.pv=Math.min(m.max,m.pv+m.max*.13*dt)}
  for(const n of monde.nids){const d=hyp(cx(n.i)-J.x,cx(n.j)-J.z);if(n.repos>0)n.repos-=dt;if(!n.e&&!(n.repos>0)&&d<34&&d>(n.vu?17:6)&&!duel){n.vu=1;const ch=Math.random()<1/28;n.e=creer({sp:n.sp,niv:Math.max(1,n.niv+pris([-1,0,0,1])),ch,x:cx(n.i),z:cx(n.j),eq:'sauvage',ia:{nid:[cx(n.i),cx(n.j)],vision:7.5,cd:1.75,erreur:.17,vise:.15}});n.e.nid=n}else if(n.e&&d>44&&!n.e.piege){retirer(n.e);n.e=null;n.repos=4}}
  D.FONT.forEach((f,i)=>{if(hyp(cx(f.i)-J.x,cx(f.j)-J.z)<3){const bl=membres.some(m=>m.ko||m.pv<m.max-1)||J.pv<J.max-1;if(S.font!=i||!S.fontaines[i]||(bl&&calme>.5)){if(!S.fontaines[i])UI.info('Fontaine découverte : '+f.nom);S.fontaines[i]=1;S.font=i;if(bl&&calme>.5&&!duel){soigner();eclat(J.x,1,J.z,'#7af0ff',20,4,.16);UI.son('soin')}UI.sauver()}}});
  monde.coffres.forEach((c,i)=>{if(!S.cof[i]&&hyp(cx(c.i)-J.x,cx(c.j)-J.z)<1.5){S.cof[i]=1;coffres[i].visible=false;const g=45+c.z*45+Math.floor(rnd(0,30)),b=1+(c.z>2);S.or+=g;S.bonbons+=b;eclat(cx(c.i),.8,cx(c.j),'#ffe27a',26,5,.16);UI.son('coffre');UI.info(`Coffre : ${g} pièces et ${b} bonbon${b>1?'s':''}`);UI.sauver()}});
  act=null;let m=3.2;for(const g of gens){if(!g.h.visible)continue;const x=cx(g.i),z=cx(g.j),d=hyp(x-J.x,z-J.z);if(g.mod)g.mod.vit(dt,0);if(d<14&&!(duel&&duel.g==g))g.h.rotation.y+=ecart(g.h.rotation.y,Math.atan2(J.x-x,J.z-z))*Math.min(1,dt*4);
    if((g.dresseur&&!S.bat[g.id]||g.gardien)&&!duel&&d<(g.gardien?6.2:4.2)&&!(g.att>T)&&!capt){defier(g);return}if(d<m&&!duel&&!g.gardien){m=d;act={nom:'Parler',g}}}
  const pa=D.PNJ[2];if(!duel&&hyp(cx(pa.i)-J.x,cx(pa.j)-J.z)<3)act={nom:'Entrer dans l’arène',arene:1};
  if(duel&&hyp(J.x-duel.x,J.z-duel.z)>21){UI.info('Tu as fui le combat.');finDuel()}}
function agir(){if(!act||pause)return;if(act.arene)UI.menuArene();else UI.parler(act.g)}
function defier(g){g.att=T+8;UI.dialogue(g.nom,[g.dit],()=>{duel={g,x:cx(g.i),z:cx(g.j),n:0,eq:g.gardien?[[g.sp,g.niv]]:g.eq};for(const e of[...ents])if(e.eq=='sauvage'){if(e.nid)e.nid.e=null;retirer(e)}UI.son('defi');suiteDuel()},g)}
function suiteDuel(){const d=duel,q=d.eq[d.n++];if(!q){plus(.9,()=>victoire(d.g));return}
  plus(d.n==1?.1:.9,()=>{if(duel!=d||!J)return;const a=Math.atan2(J.z-d.z,J.x-d.x),b=!!d.g.gardien,x=b?d.x:d.x+Math.cos(a)*1.8,z=b?d.z:d.z+Math.sin(a)*1.8;if(b)d.g.h.visible=false;d.e=creer({sp:q[0],niv:q[1],x:plein(x,z)?d.x:x,z:plein(x,z)?d.z:z,eq:'ennemi',taille:b?1.9:1,pvx:b?(d.g.z==5?7.5:5):1.25,mult:b?.95:1,ia:{nid:[d.x,d.z],laisse:16,vision:24,cd:b?1.15:1.15,erreur:.1,vise:b?.5:.55,arme:b?.42:.3,esquive:b?0:.12,vif:!b}});if(b){d.e.boss=1;d.e.z0=d.g.z;d.e.nomB=d.g.nom.split(',')[0]}eclat(x,1,z,'#ffffff',16,5,.2);anneau(x,z,2.4,'#ffffff',.4);secousse=b?.4:.1;if(!b)UI.info(`${d.g.nom} envoie ${D.nomDe(q[0],q[1])} !`)})}
function finDuel(){if(!duel)return;const d=duel;duel=null;for(const e of[...ents])if(e.eq=='ennemi')retirer(e);d.g.att=T+7;majIle()}
function victoire(g){const d=duel;duel=null;for(const e of[...ents])if(e.eq=='ennemi')retirer(e);if(!J)return;UI.son('victoire');
  if(g.dresseur){S.bat[g.id]=1;S.or+=g.or;S.bonbons++;UI.sauver();UI.dialogue(g.nom,[g.perdu],()=>UI.info(`+ ${g.or} pièces et 1 bonbon`),g)}
  else{if(g.z==5)S.fini=true;else S.ecus.push(g.z);S.or+=300+g.z*150;S.bonbons+=3;majIle();const id=ajouter(g.don,Math.max(5,g.niv-3));UI.sauver();UI.gardien(g,id)}}
function objectif(){
  if(!S.eq.length)return null;const n=Object.keys(S.cr).length,g=(z)=>{const q=D.GARDIENS.find(q=>q.z==z);return q};
  if(n<2){let c=null,m=1e9;for(const q of monde.nids)if(q.z==0&&J){const d=hyp(cx(q.i)-J.x,cx(q.j)-J.z);if(d<m){m=d;c=q}}return{t:'Affaiblis une créature sauvage et capture-la',i:c?.i,j:c?.j}}
  if(!S.bat.kai1)return{t:'Ton rival Kaï t’attend au nord du village',i:40,j:56};
  const o=[[1,'Bats Mycélor, le gardien de la forêt'],[2,'La lagune est ouverte : bats Karapax'],[3,'Le glacier est ouvert : bats Frimas'],[4,'Le volcan est ouvert : bats Ignar'],[5,'Le Sanctuaire t’attend : libère Astralion']].find(([z])=>z==5?!S.fini:!S.ecus.includes(z));
  if(o){const q=g(o[0]),l=[[13,53],[66,53],[13,26],[66,26],[39,52]][o[0]-1],zz=J?zoneA(J.x,J.z):0,la=zz==o[0];return{t:o[1],...(la?q:o[0]==3&&zz!=1?{i:13,j:53}:o[0]==4&&zz!=2?{i:66,j:53}:{i:l[0],j:l[1]})}}
  const v=Object.keys(S.vus).length;return{t:v<12?`Complète ton équipe : ${v} espèces sur 12`:'Tu as tout trouvé ! Fais grimper tes trophées à l’arène'}}

/* ---------- Arène : huit créatures, une seule reste ---------- */
function lancerArene(id){
  ranger();viderEnts();scene.remove(monde.groupe);mode='arene';duel=null;monde=construire(D.arene(Math.floor(Math.random()*1e9)));scene.add(monde.groupe);const c=fiche(id),dep=monde.dep.map(p=>[p[0]*U,p[1]*U]).sort(()=>Math.random()-.5);
  ar={cx:monde.w*U/2,cz:monde.h*U/2,r:32,gaz:false,t:0,rang:0,fini:false};J=creer({sp:c.sp,niv:10,ch:c.ch,x:dep[0][0],z:dep[0][1],eq:'joueur'});J.nomA='Toi';const noms=['Tornado','Mimi','ZeKid','Lulu','Rex','Pixel','Nono','Vega','Titou','Kiwi','Sacha','Bobo'].sort(()=>Math.random()-.5),f=clamp((S.troph||0)/260,0,1);
  for(let i=1;i<8;i++){const e=creer({sp:pris(Object.keys(D.SP).filter(s=>s!='astralion')),niv:10,x:dep[i][0],z:dep[i][1],eq:'b'+i,ch:Math.random()<.1,mult:.78+f*.3,ia:{arene:1,vision:9.5,cd:1.5-f*.75,erreur:.17-f*.1,vise:.25+f*.45,arme:.32-f*.12,esquive:f*.2,vif:1}});e.nomA=noms[i]}
  for(const[i,j]of monde.caisses){const m=poserObj('tonneau',cx(i),cx(j),1.1);ents.push({caisse:1,m,x:cx(i),z:cx(j),r:.6,pv:110,max:110,eq:'neutre',el:'roche',taille:1,vu:0,mod:null})}
  ar.anneau=new V.Mesh(new V.RingGeometry(1,1.0001,64),mat('#7a2fd0',.45));ar.anneau.rotation.x=-Math.PI/2;ar.anneau.position.set(ar.cx,.12,ar.cz);monde.groupe.add(ar.anneau);ar.cubes=[];camP.set(J.x,0,J.z);viserPour();UI.modeArene(true);UI.fondu()}
function casserCaisse(e){e.mort=true;monde.objets.remove(e.m);ents.splice(ents.indexOf(e),1);eclat(e.x,.8,e.z,'#c98a4a',16,4,.2);UI.son('coffre');cube(e.x,e.z)}
function cube(x,z){const m=new V.Mesh(new V.OctahedronGeometry(.42),mat('#5dff6a'));m.position.set(x,.8,z);monde.groupe.add(m);ar.cubes.push({x,z,m})}
function koArene(e,src){const n=ents.filter(o=>!o.caisse&&!o.mort).length;for(let i=0;i<Math.min(4,Math.round((e.bonus-1)/.12)+1);i++)cube(e.x+rnd(-.9,.9),e.z+rnd(-.9,.9));if(src==J)ar.ko=(ar.ko||0)+1;UI.fil(src==J&&src?`Tu as mis ${e.nomA} K.O. !`:e==J?`${src?.nomA||'La brume'} t’a mis K.O.`:`${src?.nomA||'La brume'} a mis ${e.nomA} K.O.`);if(e==J){ar.rang=n+1;finArene()}else if(n==1&&J&&!J.mort){ar.rang=1;finArene()}}
function finArene(){if(ar.fini)return;ar.fini=true;const g=[12,8,6,4,2,0,-2,-3][ar.rang-1]+(ar.ko||0),or=[150,100,80,60,45,35,25,20][ar.rang-1]+(ar.ko||0)*20,av=S.troph||0;S.troph=Math.max(0,av+g);S.meilleur=Math.max(S.meilleur||0,S.troph);S.or+=or;if(ar.rang==1){S.bonbons++;S.victoires=(S.victoires||0)+1}UI.sauver();UI.son(ar.rang<=3?'victoire':'ko');plus(1.1,()=>UI.finArene({rang:ar.rang,g,or,ko:ar.ko||0,bonbon:ar.rang==1}))}
function arene(dt){ar.t+=dt;if(ar.t>9){ar.gaz=true;ar.r=Math.max(2.6,29-(ar.t-9)*.36)}const o=33;if(Math.abs((ar.rg||99)-ar.r)>.12){ar.rg=ar.r;ar.anneau.geometry.dispose();ar.anneau.geometry=new V.RingGeometry(Math.min(ar.r,59),60,56)}
  if((ar.tic=(ar.tic||0)-dt)<=0){ar.tic=.6;for(const e of[...ents])if(!e.caisse&&!e.mort&&hyp(e.x-ar.cx,e.z-ar.cz)>ar.r)toucher(e,(e.max*.07)+4,null,null,{muet:1})}
  for(const c of ar.cubes){c.m.rotation.y+=dt*3;for(const e of ents)if(!c.pris&&!e.caisse&&!e.mort&&hyp(e.x-c.x,e.z-c.z)<1.1){c.pris=true;monde.groupe.remove(c.m);e.bonus+=.12;const b=e.max*.1;e.max+=b;e.pv+=b;if(e==J){UI.son('niveau');dire(e.x,2.6,e.z,'Puissance +','#5dff6a',20)}break}}ar.cubes=ar.cubes.filter(c=>!c.pris);
  UI.restants(ents.filter(e=>!e.caisse).length,ar.t<9?Math.ceil(9-ar.t):0)}
function quitterArene(){UI.modeArene(false);chargerIle();UI.fondu()}

/* ---------- Visée ---------- */
function viserPour(){for(const c of[...viseur.children])viseur.remove(c);if(!J)return;const f=(q,s)=>{const g=new V.Group(),m1=mat('#ffffff',.38),m2=mat('#ffe27a',.42),m=s?m2:m1;const t=q.t,L=s?{ruee:8.5,vague:13,racines:8,orage:9,nuage:7.5,meteore:9,ombre:7.5,seisme:6.5}[t]:q.por,Z=s?{racines:3,orage:2.9,nuage:3.5,meteore:2.7,ombre:2.7,seisme:3.1}[t]:q.zone;
    if(Z){const c=new V.Mesh(gCercle,m);c.scale.setScalar(Z);g.add(c);g.userData.pt=1;g.userData.por=L}else if(s&&(t=='nova'||t=='bouclier'||t=='gel')){const c=new V.Mesh(gCercle,m);c.scale.setScalar(t=='nova'?10:t=='gel'?4.8:1.6);g.add(c)}
    else if(t=='eventail'||t=='griffe')g.add(new V.Mesh(new V.CircleGeometry(L,20,-q.ang/2,q.ang).rotateX(-Math.PI/2),m));else{const c=new V.Mesh(new V.PlaneGeometry(L,t=='vague'?2.6:.85).rotateX(-Math.PI/2),m);c.position.x=L/2;g.add(c)}g.position.y=.1;return g};
  viseur.add(f(J.att,false),f(J.sup,true))}
function viser(quoi,ang,k){prep=quoi?{quoi,ang,k}:null}
function relacher(quoi,ang,k){prep=null;if(!J||J.mort||pause)return;const s=quoi=='super';if(s&&J.jauge<100)return;const q=viseur.children[s?1:0],por=q?.userData.por||J.att.por;
  if(ang==null){const c=plusProche(J,por+(s?2.5:1.6),o=>!o.caisse)||plusProche(J,por+1)||plusProche(J,14);let d=por*.7;if(c){const t=(J.att.t=='lobe'&&!s?J.att.vit:.18)*.55,x=c.x+(c.vx||0)*t,z=c.z+(c.vz||0)*t;ang=Math.atan2(z-J.z,x-J.x);d=hyp(x-J.x,z-J.z)}else ang=J.a;(s?superAtt:attaquer)(J,ang,d)}else(s?superAtt:attaquer)(J,ang,Math.max(.12,k)*por)}

/* ---------- Image ---------- */
let zoneVue=-1,platis=new Set(),fps=60,lentT=0;const fond=new V.Color('#9fe0f5');
function image(dt){
  for(const e of ents){if(e.caisse)continue;const r=e.mod.racine;r.position.set(e.x,e.y,e.z);r.rotation.y=Math.PI/2-e.a;e.mod.vit(e.etourdi>0?0:dt,e.alt||0);e.flash-=dt;const f=e.flash>0;if(f!=e.fl){e.fl=f;e.mod.flash(f)}if(!e.piege)r.visible=e==J||!J||!cache(e,J);if(e==J&&J.invul>0&&J.invul<9)r.visible=Math.sin(T*40)>-.3;if(e.ch&&(e.brille-=dt)<0){e.brille=.25;eclat(e.x+rnd(-.6,.6),rnd(.6,1.7),e.z+rnd(-.6,.6),'#fff6a0',1,.4,.09)}if(e.etourdi>0&&Math.random()<dt*9)eclat(e.x,2*e.taille,e.z,'#ffe27a',1,.8,.09)}
  PT.forEach((p,i)=>{if(!p)return;p.l-=dt;if(p.l<=0){O.scale.setScalar(0);PT[i]=null}else{p.vy-=9*dt;p.x+=p.vx*dt;p.y=Math.max(.05,p.y+p.vy*dt);p.z+=p.vz*dt;O.position.set(p.x,p.y,p.z);O.scale.setScalar(p.r*Math.min(1,p.l*4))}O.rotation.set(0,0,0);O.updateMatrix();pts.setMatrixAt(i,O.matrix);if(p)pts.setColorAt(i,C.set(p.c))});pts.instanceMatrix.needsUpdate=true;if(pts.instanceColor)pts.instanceColor.needsUpdate=true;
  anneaux=anneaux.filter(a=>{a.t+=dt;const k=a.t/a.d;if(k>=1){scene.remove(a.m);a.m.material.dispose();if(a.fixe)a.m.geometry.dispose();return false}if(!a.fixe)a.m.scale.setScalar(a.r*(.35+.65*Math.sqrt(k)));a.m.material.opacity=.7*(1-k);return true});
  for(const t of textes){t.l-=dt;t.y+=dt*1.6}textes=textes.filter(t=>t.l>0);
  if(J&&!J.mort){camP.x+=(J.x-camP.x)*Math.min(1,dt*7);camP.z+=(J.z-camP.z)*Math.min(1,dt*7)}secousse=Math.max(0,secousse-dt*1.6);const q=secousse*secousse*2.2;
  cam.position.set(camP.x+rnd(-q,q),camD*.82,camP.z+camD*.572+rnd(-q,q)+.6);cam.lookAt(camP.x,0,camP.z+.6);
  soleil.position.set(camP.x-11,24,camP.z+9);soleil.target.position.set(camP.x,0,camP.z-2);
  const R=camD*.62+13;for(const G of monde.mc){const[x,z]=G.userData.c;G.visible=Math.abs(x-camP.x)<Math.max(12,camD*.36*cam.aspect*1.25)+13&&z-camP.z<camD*.4+13&&camP.z-z<R+6}
  const z=mode=='arene'?monde.theme:zoneA(camP.x,camP.z);if(z!=zoneVue){zoneVue=z;fond.set(D.ZONES[z].ciel);if(mode=='ile')UI.zone(D.ZONES[z],z)}if(!scene.fog){scene.fog=new V.Fog('#9fe0f5',40,90);scene.background=fond.clone()}scene.background.lerp(fond,Math.min(1,dt*2));scene.fog.color.copy(scene.background);scene.fog.near=camD+13;scene.fog.far=camD+46;matEau.color.setScalar(.96+Math.sin(T*1.7)*.05);
  // les buissons se couchent autour du joueur
  if(J){const n=new Set(),i=Math.floor(J.x/U),j=Math.floor(J.z/U);if(buisson(J.x,J.z))for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(hyp(a,b)<2.4){const k=(j+b)*monde.w+i+a;if(monde.gros.has(k))n.add(k)}for(const k of new Set([...n,...platis])){const on=n.has(k),av=platis.has(k);if(on==av)continue;const g=monde.gros.get(k);if(!g)continue;const m=g.g.userData.m[g.n],p=m.userData.q[g.i];O.position.set(p[0],0,p[2]);O.rotation.set(0,p[4],0);O.scale.set(p[3],p[3]*(on?.34:1),p[3]);O.updateMatrix();m.setMatrixAt(g.i,O.matrix);m.instanceMatrix.needsUpdate=true}platis=n}
  viseur.visible=!!prep&&!!J&&!J.mort;if(viseur.visible){const s=prep.quoi=='super',k=s?1:0;viseur.children.forEach((c,i)=>c.visible=i==k);const c=viseur.children[k];viseur.position.set(J.x,0,J.z);viseur.rotation.y=-prep.ang;if(c?.userData.pt)c.position.x=Math.max(.12,prep.k)*c.userData.por}
  ren.render(scene,cam);
  // si le téléphone peine, on allège tout seul
  fps+=(1/Math.max(dt,.001)-fps)*.03;if(T>4&&fps<38&&(lentT+=dt)>2){lentT=0;fps=50;if(qualite>1.3){qualite=1.25;taille()}else if(ren.shadowMap.enabled){ren.shadowMap.enabled=false;soleil.castShadow=false;M.toon.needsUpdate=matSol.needsUpdate=true}}}
const ecran=(x,y,z)=>{v3.set(x,y,z).project(cam);return[(v3.x+1)/2*vw,(1-v3.y)/2*vh]};
let av=0;
function boucle(ms){const dt=Math.min(.05,(ms-av)/1000||0);av=ms;if(!pause&&dt)pas(dt);if(monde&&!UI.couvert()){image(dt);UI.dessus(dt)}requestAnimationFrame(boucle)}
const vignettes={};let rv=null;
function vignette(sp,niv,ch){const e=niv>=D.NIVEVO&&sp!='astralion',k=[sp,e,!!ch].join();if(vignettes[k])return vignettes[k];if(!rv){const r=new V.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(192,192);const s=new V.Scene();s.add(new V.HemisphereLight('#ffffff','#9a8fc4',.7));const l=new V.DirectionalLight('#fff1d4',.5);l.position.set(-3,6,5);s.add(l);const c=new V.PerspectiveCamera(26,1,.1,50);rv={r,s,c}}const m=M.creature(sp,e,ch);m.vit(.01,0);m.racine.rotation.y=.42;rv.s.add(m.racine);const h=e?2.6:2.05,L=sp=='crabulle'?1.2:sp=='rokko'?1.12:1;rv.c.position.set(0,h*.62+1.1,h*2.75*L);rv.c.lookAt(0,h*.42,0);rv.r.render(rv.s,rv.c);const u=rv.r.domElement.toDataURL();rv.s.remove(m.racine);return vignettes[k]=u}
const imageCarte=()=>{const c=document.createElement('canvas'),m=carteIle;c.width=m.w;c.height=m.h;const g=c.getContext('2d');for(let k=0;k<m.w*m.h;k++){const t=m.t[k],z=m.z[k];g.fillStyle=t==2?(z==4?'#ff7a2a':'#58b9ea'):t==5?'#5a4c4a':t==1?D.ZONES[z].mur:t==4||t==6?'#f3e3b3':t==3?'#5fae48':D.ZONES[z].sol[0];g.fillRect(k%m.w,k/m.w|0,1,1)}return c};
return{D,U,cx,init(cv,s,ui){S=s;UI=ui;initRendu(cv);taille();chargerIle();requestAnimationFrame(boucle)},etat(s){S=s;membres=[];actif=0;if(mode=='arene')UI.modeArene(false);chargerIle();UI.equipe(membres,actif)},pause(p){pause=p;ctl.dx=ctl.dz=0;prep=null},enPause:()=>pause,ctl,viser,relacher,changer,agir,lancerPrisme,capturable,ajouter,preparer(){ranger();preparerEquipe();const i=membres.findIndex(m=>!m.ko);if(J)entrer(Math.max(0,i),J.x,J.z);else if(membres.length)entrer(0,cx(40),cx(67));UI.equipe(membres,actif)},donnerXp(id,n){const i=membres.findIndex(m=>m.id==id);donnerXp(id,n,membres[i],i==actif)},teleporter,lancerArene,quitterArene,objectif,vignette,imageCarte,ecran,zoneA,
  get J(){return J},get ents(){return ents},get textes(){return textes},get act(){return act},get mode(){return mode},get duel(){return duel},get membres(){return membres},get actif(){return actif},get T(){return T},get ar(){return ar},get gens(){return gens},get monde(){return monde},get prep(){return prep},cache,hyp,ranger,avancer:pas,get capt(){return capt},get S(){return S},get fps(){return fps},infos:()=>ren.info.render,camP};
})();
