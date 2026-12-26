/* Règles du jeu : tout l'équilibrage est ici, sans rien d'affichage. */
const Regles=(()=>{
const MAX=9, PALIERS=[5,10,20,35,50,75,100,150,200];
// genre : hab = logement, biz = commerce, ser = service. `par` : hausse du prix à chaque exemplaire.
const T={
 maison:{nom:'Maison',genre:'hab',prix:15,pop:4,par:1.22,note:'Loge des habitants.'},
 boulangerie:{nom:'Boulangerie',genre:'biz',prix:20,gain:1,emplois:2,par:1.3,note:'+15 % par logement voisin.'},
 parc:{nom:'Parc',genre:'ser',prix:120,par:1.6,note:'+25 % d’habitants pour chaque logement voisin.'},
 usine:{nom:'Usine',genre:'biz',prix:400,gain:9,emplois:10,par:1.35,note:'+25 % par usine voisine, mais fait fuir 20 % des habitants d’à côté.'},
 immeuble:{nom:'Immeuble',genre:'hab',prix:1500,pop:28,par:1.3,note:'Loge beaucoup plus de monde.'},
 marche:{nom:'Supermarché',genre:'biz',prix:6000,gain:70,emplois:35,par:1.38,note:'+20 % par logement voisin.'},
 ecole:{nom:'École',genre:'ser',prix:15000,par:1.9,note:'+30 % pour les bureaux et labos voisins, +10 % d’habitants.'},
 bureaux:{nom:'Bureaux',genre:'biz',prix:110000,gain:650,emplois:120,par:1.4,note:'+15 % par immeuble de bureaux voisin.'},
 tour:{nom:'Résidence',genre:'hab',prix:180000,pop:200,par:1.35,note:'Une tour de logements.'},
 metro:{nom:'Métro',genre:'ser',prix:900000,par:2.2,note:'+25 % pour tout ce qui l’entoure.'},
 stade:{nom:'Stade',genre:'biz',prix:2.2e6,gain:6500,emplois:420,par:1.5,note:'+20 % par commerce voisin.'},
 ciel:{nom:'Gratte-ciel',genre:'hab',prix:3e7,pop:1500,par:1.4,note:'Une ville dans la ville.'},
 labo:{nom:'Laboratoire',genre:'biz',prix:4.5e7,gain:75000,emplois:1500,par:1.5,note:'+20 % par labo voisin.'},
 spatio:{nom:'Spatioport',genre:'biz',prix:1.2e9,gain:1e6,emplois:6000,par:1.6,note:'+40 % par labo voisin.'}
};
const PROJETS=[
 {id:'velo',nom:'Pistes cyclables',prix:3000,effet:'Logements : +25 % d’habitants'},
 {id:'dimanche',nom:'Marché du dimanche',prix:15000,effet:'Boulangeries et supermarchés ×2'},
 {id:'propre',nom:'Énergie propre',prix:200000,effet:'Usines ×2, elles ne gênent plus personne'},
 {id:'nuit',nom:'Équipe de nuit',prix:6e5,effet:'Gains en ton absence à 100 %, pendant 24 h'},
 {id:'fibre',nom:'Fibre partout',prix:3e6,effet:'Bureaux ×2'},
 {id:'tournoi',nom:'Grand tournoi',prix:4e7,effet:'Stades ×2'},
 {id:'tram',nom:'Tramway',prix:1.5e8,effet:'Tous les revenus : +25 %'},
 {id:'univ',nom:'Université',prix:8e8,effet:'Laboratoires ×2'},
 {id:'orbite',nom:'Programme spatial',prix:2e10,effet:'Spatioports ×2'}
];
const TERRAIN={5:2500,6:7e4,7:4e6,8:2.5e8,9:1.5e10};
const VILLES=[
 {nom:'Val-Fleuri',regle:'Une île verte, sans surprise.',mod:{}},
 {nom:'Dune-d’Or',regle:'Parcs deux fois plus efficaces, usines deux fois moins rentables.',mod:{parc:2,usine:.5}},
 {nom:'Port-Givre',regle:'Usines ×3, mais les parcs gelés ne comptent qu’à moitié.',mod:{parc:.5,usine:3}},
 {nom:'Mars-Un',regle:'Labos et spatioports ×2, logements plus petits de 30 %.',mod:{labo:2,spatio:2,hab:.7}}
];
const objectif=k=>2e9*Math.pow(30,k);          // à gagner dans la ville pour en fonder une autre
const etoiles=(gagne,k)=>gagne<objectif(k)?0:Math.floor(10*Math.pow(gagne/objectif(k),.3));
const bord=n=>Math.floor((MAX-n)/2);
const libre=(S,x,y)=>{const o=bord(S.n);return x>=o&&y>=o&&x<o+S.n&&y<o+S.n};
const palier=l=>PALIERS.filter(p=>l>=p).length;
const force=l=>l*Math.pow(1.6,palier(l));
const compte=(S,t)=>Object.values(S.b).filter(b=>b[0]==t).length;
const prix=(S,t)=>T[t].prix*Math.pow(T[t].par,compte(S,t))*(S.promo?.5:1);
const montee=(t,l)=>T[t].prix*(T[t].genre=='ser'?1.5*Math.pow(2.6,l-1):.8*Math.pow(1.5,l-1));
const montees=(t,l,a)=>{let s=0;for(;l<a;l++)s+=montee(t,l);return s};
const visible=(S,t)=>S.gagne>=T[t].prix*.25||compte(S,t)>0||T[t].prix<200;
const autour=k=>{const [x,y]=k.split(',').map(Number),r=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(i||j)r.push((x+i)+','+(y+j));return r};
const neuf=()=>({v:1,ville:0,argent:60,gagne:0,total:0,n:4,b:{},proj:[],etoiles:0,q:0,qc:null,fx:[],promo:false,cadeau:{jour:'',n:0},t:0,sauve:0,son:true,sommet:0});

function calcul(S){
  const mod=VILLES[S.ville%4].mod,P=new Set(S.proj),per={};let pop=0,emplois=0,brut=0;
  for(const [k,[t,l]] of Object.entries(S.b)){
    const d=T[t],bonus=[],v={};for(const a of autour(k)){const b=S.b[a];if(b)(v[b[0]]??=[]).push(b[1])}
    const n=(...ts)=>ts.reduce((s,x)=>s+(v[x]?.length||0),0),serv=x=>(v[x]||[]).reduce((s,l)=>s+1+(l-1)*.25,0);
    const add=(nom,q)=>{if(Math.abs(q)>1e-9)bonus.push([nom,q])};
    if(d.genre=='hab'){
      add('Parc',.25*(mod.parc||1)*serv('parc'));add('École',.1*serv('ecole'));add('Métro',.25*serv('metro'));
      if(!P.has('propre'))add('Usine trop proche',-.2*n('usine'));
      const m=Math.max(.2,1+bonus.reduce((s,b)=>s+b[1],0)),p=d.pop*force(l)*m*(P.has('velo')?1.25:1)*(mod.hab||1);pop+=p;per[k]={pop:p,bonus,m};
    }else if(d.genre=='biz'){
      const log=n('maison','immeuble','tour','ciel');
      if(t=='boulangerie')add('Logements',.15*log);if(t=='marche')add('Logements',.2*log);if(t=='usine')add('Usines',.25*n('usine'));
      if(t=='bureaux')add('Bureaux',.15*n('bureaux'));if(t=='stade')add('Commerces',.2*n('boulangerie','marche'));
      if(t=='labo')add('Labos',.2*n('labo'));if(t=='spatio')add('Labos',.4*n('labo'));
      if(t=='bureaux'||t=='labo')add('École',.3*serv('ecole'));add('Métro',.25*serv('metro'));
      const m=1+bonus.reduce((s,b)=>s+b[1],0);
      const x2=({boulangerie:'dimanche',marche:'dimanche',usine:'propre',bureaux:'fibre',stade:'tournoi',labo:'univ',spatio:'orbite'})[t];
      const g=d.gain*force(l)*m*(P.has(x2)?2:1)*(mod[t]||1),e=d.emplois*Math.pow(force(l),.9);brut+=g;emplois+=e;per[k]={gain:g,emplois:e,bonus,m};
    }else per[k]={bonus,m:1,sert:autour(k).filter(a=>{const b=S.b[a];if(!b)return false;const G=T[b[0]].genre;return t=='metro'?G!='ser':t=='parc'?G=='hab':G=='hab'||b[0]=='bureaux'||b[0]=='labo'}).length};
  }
  const eff=emplois?Math.min(1,pop/emplois):1,glob=(1+S.etoiles*.1)*(P.has('tram')?1.25:1);
  for(const p of Object.values(per))if(p.gain)p.gain*=eff*glob;
  return{pop:Math.floor(pop),emplois,eff,glob,inc:brut*eff*glob,per};
}
return{MAX,PALIERS,T,PROJETS,TERRAIN,VILLES,objectif,etoiles,bord,libre,palier,force,compte,prix,montee,montees,visible,autour,neuf,calcul};
})();
if(typeof module!='undefined')module.exports=Regles;
