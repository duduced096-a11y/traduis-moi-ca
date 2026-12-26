/* Données du jeu : créatures, dresseurs, carte. Aucun affichage ici. */
const Donnees=(()=>{
const ELEM={
 feu:{nom:'Feu',c:'#ff6a2b',fort:['plante']},eau:{nom:'Eau',c:'#2c9cf2',fort:['feu','roche']},plante:{nom:'Plante',c:'#4bbd45',fort:['eau','roche']},
 foudre:{nom:'Foudre',c:'#ffc71f',fort:['eau']},roche:{nom:'Roche',c:'#b08a63',fort:['feu','foudre']},ombre:{nom:'Ombre',c:'#9a63ff',fort:[]}};
const effet=(a,b)=>ELEM[a].fort.includes(b)?1.5:ELEM[b].fort.includes(a)?.7:1;
/* att.t : eventail, rafale, tir, lobe, griffe, boomer, chaine. por = portée, n = nombre de tirs.
   rech = secondes pour récupérer une munition (3 au maximum). */
const SP={
 braisou:{nom:'Braisou',evo:'Braisardent',el:'feu',pv:112,v:6.9,rech:1.25,att:{t:'eventail',nom:'Souffle de braise',deg:8,n:5,ang:.62,por:6,vit:17},sup:{t:'ruee',nom:'Ruée ardente',txt:'Fonce tout droit et laisse une traînée de feu.'},txt:'Dévastateur de près.'},
 goutti:{nom:'Goutti',evo:'Torrentix',el:'eau',pv:104,v:6.7,rech:1.15,att:{t:'rafale',nom:'Rafale de bulles',deg:9,n:4,por:9,vit:19},sup:{t:'vague',nom:'Grande vague',txt:'Une vague qui traverse et repousse tout.'},txt:'Tire en rafale à bonne distance.'},
 pousso:{nom:'Pousso',evo:'Chênosaure',el:'plante',pv:120,v:6.3,rech:1.35,att:{t:'lobe',nom:'Graine-bombe',deg:32,zone:1.7,por:8.5,vit:.62},sup:{t:'racines',nom:'Racines',txt:'Bloque les ennemis au sol et te soigne.'},txt:'Lance par-dessus les murs.'},
 zapik:{nom:'Zapik',evo:'Voltépik',el:'foudre',pv:90,v:7.3,rech:1.2,att:{t:'chaine',nom:'Étincelle',deg:25,por:8,vit:22},sup:{t:'orage',nom:'Orage',txt:'Une pluie d’éclairs sur la zone visée.'},txt:'L’éclair rebondit sur les voisins.'},
 champy:{nom:'Champy',evo:'Champignor',el:'plante',pv:108,v:5.9,rech:1.45,att:{t:'lobe',nom:'Spores',deg:15,zone:1.6,por:7.5,vit:.6,flaque:{d:3,dps:11}},sup:{t:'nuage',nom:'Nuage toxique',txt:'Un énorme nuage qui empoisonne.'},txt:'Pose des flaques de poison.'},
 plumette:{nom:'Plumette',evo:'Aigléclair',el:'foudre',pv:78,v:7.5,rech:1.5,att:{t:'tir',nom:'Plume perçante',deg:34,por:12.5,vit:27},sup:{t:'nova',nom:'Tornade de plumes',txt:'Des plumes partent dans toutes les directions.'},txt:'Tireuse d’élite, fragile.'},
 crabulle:{nom:'Crabulle',evo:'Crabastion',el:'eau',pv:155,v:6.4,rech:.95,att:{t:'griffe',nom:'Pince-mi',deg:30,por:3.1,ang:1.9},sup:{t:'bouclier',nom:'Carapace',txt:'Presque invincible pendant 3 s, et ça te soigne.'},txt:'Un tank au corps à corps.'},
 lavix:{nom:'Lavix',evo:'Magmagor',el:'feu',pv:118,v:5.8,rech:1.5,att:{t:'lobe',nom:'Crachat de lave',deg:22,zone:1.5,por:8,vit:.65,flaque:{d:2.4,dps:13}},sup:{t:'meteore',nom:'Météore',txt:'Un rocher en feu tombe du ciel et assomme.'},txt:'Couvre le sol de lave.'},
 glaglon:{nom:'Glaglon',evo:'Banquizor',el:'eau',pv:116,v:6.3,rech:1.2,att:{t:'eventail',nom:'Éclats de glace',deg:12,n:3,ang:.34,por:8.5,vit:18,lent:1},sup:{t:'gel',nom:'Blizzard',txt:'Gèle tous les ennemis autour de toi.'},txt:'Ralentit tout ce qu’il touche.'},
 nocturo:{nom:'Nocturo',evo:'Nyctérion',el:'ombre',pv:96,v:7.4,rech:1.2,att:{t:'boomer',nom:'Croissant de nuit',deg:20,por:7.5,vit:16},sup:{t:'ombre',nom:'Pas de l’ombre',txt:'Se téléporte, frappe tout autour et vole de la vie.'},txt:'Son tir revient et touche deux fois.'},
 rokko:{nom:'Rokko',evo:'Montagnar',el:'roche',pv:168,v:5.7,rech:1.25,att:{t:'griffe',nom:'Poing de pierre',deg:38,por:2.9,ang:1.5},sup:{t:'seisme',nom:'Séisme',txt:'Bondit et écrase le sol : tout le monde est sonné.'},txt:'Lent, mais il cogne.'},
 astralion:{nom:'Astralion',evo:'Astralion',el:'ombre',pv:140,v:7,rech:1.1,att:{t:'eventail',nom:'Pluie d’étoiles',deg:11,n:5,ang:.5,por:9,vit:18},sup:{t:'nova',nom:'Supernova',txt:'Une explosion d’étoiles dans toutes les directions.'},txt:'Le gardien des gardiens.'}
};
const NIVEVO=8,NIVMAX=20,xpPour=l=>Math.round(22+l*l*5.5+l*10);
const pvDe=(sp,l)=>Math.round(SP[sp].pv*(1+.11*(l-1))*(l>=NIVEVO&&sp!='astralion'?1.15:1));
const force=l=>(1+.095*(l-1))*(l>=NIVEVO?1.12:1);
const nomDe=(sp,l)=>l>=NIVEVO?SP[sp].evo:SP[sp].nom;

const ZONES=[
 {nom:'Prairie des vents',sol:['#8fd45f','#84c955'],mur:'#5f9f47',ciel:'#9fe0f5',niv:[1,4],faune:['champy','plumette','rokko','champy','plumette','zapik']},
 {nom:'Forêt murmurante',sol:['#5fae58','#57a251'],mur:'#3d7a48',ciel:'#7fc9b4',niv:[4,7],faune:['champy','pousso','nocturo','champy','zapik']},
 {nom:'Lagune aux éclairs',sol:['#f3dc9b','#ecd08a'],mur:'#d9a869',ciel:'#8fe3ee',niv:[7,10],faune:['crabulle','goutti','zapik','crabulle']},
 {nom:'Glacier endormi',sol:['#e6f3fb','#d7eaf6'],mur:'#a5cfe8',ciel:'#c9e6f7',niv:[10,13],faune:['glaglon','plumette','rokko','glaglon']},
 {nom:'Volcan rugissant',sol:['#7d5650','#734d48'],mur:'#4a3638',ciel:'#f2a27e',niv:[13,16],faune:['braisou','lavix','rokko','lavix']},
 {nom:'Sanctuaire',sol:['#8a7bc0','#7f70b5'],mur:'#5a4a94',ciel:'#b9a5ee',niv:[15,17],faune:['nocturo','zapik','glaglon']}
];
const W=80,H=80;
/* Points fixes, en cases (i vers l'est, j vers le sud) */
const FONT=[{z:0,i:40,j:63,nom:'Village'},{z:1,i:13,j:47,nom:'Forêt'},{z:2,i:66,j:47,nom:'Lagune'},{z:3,i:13,j:21,nom:'Glacier'},{z:4,i:66,j:21,nom:'Volcan'},{z:5,i:40,j:47,nom:'Sanctuaire'}];
const PORTES=[{i:65,j:50,l:3,b:1},{i:12,j:24,l:3,b:2},{i:65,j:24,l:3,b:3},{i:38,j:50,l:4,b:4}];
const PASSAGE={i:12,j:50,l:3};
const GARDIENS=[
 {z:1,i:13,j:32,sp:'champy',niv:8,nom:'Mycélor, gardien de la forêt',don:'nocturo',dit:'Qui réveille la forêt ? Montre-moi ce que valent tes créatures !'},
 {z:2,i:66,j:32,sp:'crabulle',niv:11,nom:'Karapax, gardien de la lagune',don:'goutti',dit:'Clac clac ! Personne ne passe sans tremper ses bottes !'},
 {z:3,i:29,j:11,sp:'glaglon',niv:14,nom:'Frimas, gardien du glacier',don:'glaglon',dit:'Tu as froid ? Ça ne fait que commencer.'},
 {z:4,i:50,j:11,sp:'lavix',niv:17,nom:'Ignar, gardien du volcan',don:'braisou',dit:'Encore un curieux. Je vais te faire fondre.'},
 {z:5,i:40,j:33,sp:'astralion',niv:20,nom:'Astralion',don:'astralion',dit:'Quatre écussons… La Brume parle à travers moi. Libère-moi, si tu peux !'}
];
const DRESSEURS=[
 {id:'kai1',i:40,j:56,nom:'Kaï',c:'#e8432f',eq:[['rokko',3]],dit:'Alors c’est toi, le chouchou de Mamie Colette ? Voyons ça !',perdu:'Pfff, j’avais le soleil dans les yeux.',or:80},
 {id:'lea',i:22,j:61,nom:'Léa',c:'#ff9d2e',eq:[['plumette',3],['champy',3]],dit:'Je m’entraîne ici tous les matins. Un petit duel ?',perdu:'Bien joué ! Vise bien quand elles s’arrêtent.',or:70},
 {id:'hugo',i:59,j:62,nom:'Hugo',c:'#3f8fe0',eq:[['zapik',4]],dit:'Mon Zapik est le plus rapide de la prairie !',perdu:'Le deuxième plus rapide, apparemment.',or:80},
 {id:'ines',i:21,j:41,nom:'Inès',c:'#7a4fd0',eq:[['nocturo',6],['pousso',6]],dit:'Chut… Tu entends la forêt respirer ?',perdu:'La forêt t’aime bien.',or:140},
 {id:'kai2',i:67,j:55,nom:'Kaï',c:'#e8432f',eq:[['rokko',8],['braisou',8]],dit:'Encore toi ! Cette fois j’ai deux créatures.',perdu:'Tu triches. Forcément, tu triches.',or:220},
 {id:'marin',i:58,j:41,nom:'Marin',c:'#1f9d8f',eq:[['goutti',9],['crabulle',9]],dit:'La mer monte, moussaillon !',perdu:'Et me voilà à sec.',or:240},
 {id:'nour',i:8,j:14,nom:'Nour',c:'#4aa8d8',eq:[['glaglon',12],['plumette',12]],dit:'Bats-toi, ça réchauffe.',perdu:'J’ai les doigts gelés, voilà tout.',or:320},
 {id:'kai3',i:60,j:15,nom:'Kaï',c:'#e8432f',eq:[['braisou',14],['rokko',14],['zapik',15]],dit:'J’ai tout donné pour arriver ici avant toi. On règle ça maintenant.',perdu:'D’accord. Va libérer Astralion. Tu es prêt.',or:500}
];
const PNJ=[{id:'mamie',i:43,j:62,nom:'Mamie Colette',c:'#c05fa8'},{id:'marchand',i:36,j:62,nom:'Balthazar',c:'#d98a2b'},{id:'arene',i:47,j:66,nom:'Portail de l’arène',c:'#9a63ff',portail:1}];

function hasard(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* t : 0 sol, 1 mur, 2 eau (ou lave), 3 buisson, 4 chemin, 5 haute falaise. z : zone, -1 = mer */
function zoneDe(i,j,b=0){if(i<3+b||j<3+b||i>W-4-b||j>H-4-b)return-1;if(j>=53)return 0;if(j>=27&&j<=50){if(i<=25)return 1;if(i>=54)return 2;if(i>=29&&i<=50)return 5}if(j<=24){if(i<=38)return 3;if(i>=41)return 4}return-2}
function carte(){
  const R=hasard(77),t=new Uint8Array(W*H),z=new Int8Array(W*H),at=(i,j)=>j*W+i,ri=(a,b)=>a+Math.floor(R()*(b-a+1));
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=Math.sin(i*.7)*.8+Math.sin(j*.55+i*.2)*.9,q=zoneDe(i,j,Math.max(0,Math.round(o)));z[at(i,j)]=q;if(q==-1)t[at(i,j)]=2;if(q==-2){t[at(i,j)]=5;let m=99,k=0;for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const y=zoneDe(i+a,j+b);if(y>=0&&Math.abs(a)+Math.abs(b)<m){m=Math.abs(a)+Math.abs(b);k=y}}z[at(i,j)]=k}}
  const poi=[...FONT,...GARDIENS.map(g=>({...g,r:6})),...DRESSEURS.map(d=>({...d,r:3})),...PNJ,{i:40,j:67,r:4}],loin=(i,j)=>poi.every(p=>Math.hypot(p.i-i,p.j-j)>(p.r||3.2))&&!(i>=33&&i<=49&&j>=59&&j<=71);
  const pose=(i,j,v)=>{if(i>3&&j>3&&i<W-4&&j<H-4&&z[at(i,j)]>=0&&t[at(i,j)]==0&&loin(i,j))t[at(i,j)]=v};
  const FORMES=[[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[2,1],[2,2]],[[0,0],[2,0],[0,2],[2,2]]];
  for(let n=0;n<330;n++){const i=ri(4,W-6),j=ri(4,H-6),f=FORMES[ri(0,FORMES.length-1)];for(const[a,b]of f)pose(i+a,j+b,1)}
  for(let n=0;n<150;n++){const i=ri(4,W-6),j=ri(4,H-6),r=R()*1.3+1;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(Math.hypot(a,b*1.2)<r+R()*.5)pose(i+a,j+b,3)}
  for(let n=0;n<34;n++){const i=ri(7,W-9),j=ri(7,H-9),r=R()*1.6+1.2;for(let a=-4;a<=4;a++)for(let b=-3;b<=3;b++)if(Math.hypot(a*.8,b)<r)pose(i+a,j+b,2)}
  // village : quelques haies, une place
  for(const[i,j]of[[33,60],[33,61],[33,62],[34,60],[48,60],[49,60],[49,61],[49,62],[33,70],[34,71],[35,71],[33,71],[48,71],[49,71],[49,70]])t[at(i,j)]=1;
  // chemins, creusés à travers tout
  const creuse=(a,b,c,d)=>{let i=a,j=b;while(i!=c||j!=d){if(i!=c&&(j==d||R()<.5))i+=Math.sign(c-i);else j+=Math.sign(d-j);for(const[x,y]of[[0,0],[1,0],[0,1]]){const k=at(i+x,j+y);if(z[k]>=0&&t[k]!=4&&(t[k]!=5))t[k]=4}}};
  const trou=p=>{for(let a=0;a<p.l;a++)for(let b=0;b<3;b++)t[at(p.i+a,p.j+b)]=4};[...PORTES,PASSAGE].forEach(trou);
  creuse(40,67,40,56);creuse(40,56,39,53);creuse(40,56,13,56);creuse(13,56,13,53);creuse(40,58,66,56);creuse(66,56,66,53);creuse(13,49,13,34);creuse(66,49,66,34);creuse(13,30,13,27);creuse(66,30,66,27);creuse(13,23,13,17);creuse(13,17,27,11);creuse(66,23,66,17);creuse(66,17,52,11);creuse(39,49,40,36);
  for(const d of DRESSEURS){const f=FONT.find(f=>f.z==zoneDe(d.i,d.j));creuse(f.i,f.j+1,d.i,d.j)}
  // tout doit rester accessible : on remplit les poches fermées
  const vu=new Uint8Array(W*H),q=[at(40,67)];vu[q[0]]=1;while(q.length){const k=q.pop();for(const d of[1,-1,W,-W]){const m=k+d;if(!vu[m]&&t[m]!=1&&t[m]!=2&&t[m]!=5){vu[m]=1;q.push(m)}}}
  for(let k=0;k<W*H;k++)if(!vu[k]&&(t[k]==0||t[k]==3||t[k]==4))t[k]=1;
  const libres=v=>{const l=[];for(let k=0;k<W*H;k++)if((t[k]==0||t[k]==3)&&vu[k]&&z[k]==v){const i=k%W,j=k/W|0;if(poi.every(p=>Math.hypot(p.i-i,p.j-j)>(p.r||5)+1)&&!(i>=31&&i<=50&&j>=57&&j<=73))l.push([i,j])}return l};
  const nids=[],coffres=[];ZONES.forEach((Z,v)=>{const l=libres(v),pris=[];const n=v==5?7:v?15:19;let g=0;while(pris.length<n&&g++<900){const p=l[Math.floor(R()*l.length)];if(pris.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>4.6)){pris.push(p);const sp=Z.faune[Math.floor(R()*Z.faune.length)],pr=v==0?Math.min(1,Math.hypot(p[0]-40,p[1]-64)/30):R();nids.push({i:p[0],j:p[1],z:v,sp,niv:Z.niv[0]+Math.round(pr*(Z.niv[1]-Z.niv[0]))})}}
    let c=0;g=0;while(c<(v==5?2:5)&&g++<500){const p=l[Math.floor(R()*l.length)];if(t[at(...p)]==0&&coffres.every(q=>Math.hypot(q.i-p[0],q.j-p[1])>9)){coffres.push({i:p[0],j:p[1],z:v});c++}}});
  return{w:W,h:H,t,z,nids,coffres,vu};
}
/* Arène : petite carte symétrique, différente à chaque partie */
function arene(s){const R=hasard(s),w=36,h=36,t=new Uint8Array(w*h),z=new Int8Array(w*h),th=Math.floor(R()*6),m=(i,j,v)=>{for(const[a,b]of[[i,j],[w-1-i,j],[i,h-1-j],[w-1-i,h-1-j]])if(t[b*w+a]==0)t[b*w+a]=v};
  z.fill(th);for(let k=0;k<w*h;k++){const i=k%w,j=k/w|0;if(i<2||j<2||i>w-3||j>h-3)t[k]=5}
  for(let n=0;n<11;n++){const i=4+Math.floor(R()*12),j=4+Math.floor(R()*12),d=R()<.5;for(let a=0;a<2+R()*3;a++)m(i+(d?a:0),j+(d?0:a),1)}
  for(let n=0;n<8;n++){const i=3+Math.floor(R()*14),j=3+Math.floor(R()*14);for(let a=0;a<3;a++)for(let b=0;b<2;b++)m(i+a,j+b,3)}
  for(let n=0;n<2;n++){const i=6+Math.floor(R()*10),j=6+Math.floor(R()*10);for(let a=0;a<2;a++)for(let b=0;b<2;b++)m(i+a,j+b,2)}
  const dep=[];for(let n=0;n<8;n++){const a=n/8*Math.PI*2+.39;dep.push([w/2+Math.cos(a)*13.2,h/2+Math.sin(a)*13.2])}
  const net=(x,y,r)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(Math.hypot(i+.5-x,j+.5-y)<r&&t[j*w+i]!=5&&t[j*w+i]!=3)t[j*w+i]=0};dep.forEach(d=>net(d[0],d[1],1.8));net(w/2,h/2,2.4);
  // pas de poche fermée
  const vu=new Uint8Array(w*h),q=[(h/2|0)*w+(w/2|0)];vu[q[0]]=1;while(q.length){const k=q.pop();for(const d of[1,-1,w,-w]){const n=k+d;if(!vu[n]&&![1,2,5].includes(t[n])){vu[n]=1;q.push(n)}}}for(const[x,y]of dep)if(!vu[(y|0)*w+(x|0)]){let a=x,b=y;while(Math.hypot(a-w/2,b-h/2)>1){a+=(w/2-a)*.05;b+=(h/2-b)*.05;net(a,b,.9)}}
  const caisses=[];let g=0;while(caisses.length<10&&g++<400){const i=4+Math.floor(R()*28),j=4+Math.floor(R()*28);if(t[j*w+i]==0&&dep.every(d=>Math.hypot(d[0]-i,d[1]-j)>3)&&caisses.every(c=>Math.hypot(c[0]-i,c[1]-j)>4))caisses.push([i,j])}
  return{w,h,t,z,dep,caisses,theme:th,nids:[],coffres:[]}}
return{ELEM,effet,SP,NIVEVO,NIVMAX,xpPour,pvDe,force,nomDe,ZONES,FONT,PORTES,GARDIENS,DRESSEURS,PNJ,carte,arene,hasard};
})();
if(typeof module!='undefined')module.exports=Donnees;
