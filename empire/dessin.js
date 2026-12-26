/* Dessin isométrique de chaque bâtiment. Une case va de (0,0) à (1,1) ; z est en pixels. */
const Dessin=(()=>{
const TAU=Math.PI*2,HW=50,HH=25;
const PAL=[
 {sol:'#8ccf6e',sol2:'#7bc160',mer:'#2fa9b5',mer2:'#53c3c6',sable:'#f4dfa3',dalle:'#dcd8cf',route:'#6d7180',arbre:'#3f9a55',arbre2:'#5cb866'},
 {sol:'#efc987',sol2:'#e6b96f',mer:'#26a6a0',mer2:'#56c7bb',sable:'#fae4b0',dalle:'#eadcc4',route:'#8c7768',arbre:'#4f9a5a',arbre2:'#79b86a'},
 {sol:'#edf4f8',sol2:'#dce9f0',mer:'#3a7da3',mer2:'#6aa6c2',sable:'#c6d8e2',dalle:'#cfd6de',route:'#69768a',arbre:'#2f7a6b',arbre2:'#e9f4f7'},
 {sol:'#cc6a44',sol2:'#bd5a37',mer:'#5b2438',mer2:'#74324a',sable:'#e08a5e',dalle:'#c9b3ab',route:'#6b4a4c',arbre:'#a24a30',arbre2:'#d98358'}
];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const NUIT=[.30,.36,.62];
const teinte=(h,f=1,n=0)=>{const a=rgb(h);return`rgb(${a.map((v,i)=>Math.min(255,Math.round(v*f*(1+(NUIT[i]-1)*n)))).join()})`};
const P=(x,y,z=0)=>[(x-y)*HW,(x+y)*HH-z];

function outils(c,nuit,graine){
  let s=graine*9301+7;const R=()=>(s=(s*16807+11)%2147483647)/2147483647;
  const C=(h,f)=>teinte(h,f,nuit);
  const poly=(f,...p)=>{c.fillStyle=f;c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.closePath();c.fill()};
  const box=(x0,y0,x1,y1,z,h,col,top=col)=>{
    poly(C(col,.92),P(x0,y1,z),P(x1,y1,z),P(x1,y1,z+h),P(x0,y1,z+h));
    poly(C(col,.68),P(x1,y0,z),P(x1,y1,z),P(x1,y1,z+h),P(x1,y0,z+h));
    poly(C(top,1.08),P(x0,y0,z+h),P(x1,y0,z+h),P(x1,y1,z+h),P(x0,y1,z+h))};
  // fenêtres sur les deux façades visibles ; la nuit, une partie s'allume
  const win=(x0,y0,x1,y1,z,h,nu,nv,o={})=>{const {g='#a9dbea',mu=.24,mv=.28,lit=.55,faces='LR',lum='#ffdf94'}=o;
    for(const F of faces)for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
      const on=nuit&&R()<lit,q=(u,v)=>F=='L'?P(x0+(x1-x0)*u,y1,z+h*v):P(x1,y1-(y1-y0)*u,z+h*v);
      const a=(i+mu)/nu,b=(i+1-mu)/nu,d=(j+mv)/nv,e=(j+1-mv)/nv;
      poly(on?(F=='L'?lum:'#f2b95e'):C(g,F=='L'?1:.78),q(a,d),q(b,d),q(b,e),q(a,e))}};
  const face=(F,x0,y0,x1,y1,z0,z1,u0,u1,col,brut)=>{const q=(u,v)=>F=='L'?P(x0+(x1-x0)*u,y1,v):P(x1,y1-(y1-y0)*u,v);poly(brut?col:C(col,F=='L'?.95:.72),q(u0,z0),q(u1,z0),q(u1,z1),q(u0,z1))};
  const toit=(x0,y0,x1,y1,z,h,col,mur,e=.05)=>{const m=(y0+y1)/2,a=x0-e,b=x1+e,f=y1+e,k=y0-e;
    poly(C(col,1.05),P(a,k,z),P(b,k,z),P(b,m,z+h),P(a,m,z+h));poly(C(mur,.68),P(x1,y0,z),P(x1,y1,z),P(x1,m,z+h));
    poly(C(col,.86),P(a,f,z-1),P(b,f,z-1),P(b,m,z+h),P(a,m,z+h));poly(C(col,.6),P(b,f,z-1),P(b,f,z+2),P(b,m,z+h+2),P(b,m,z+h-1));poly(C(col,.6),P(b,k,z-1),P(b,k,z+2),P(b,m,z+h+2),P(b,m,z+h-1))};
  const pyr=(x0,y0,x1,y1,z,h,col)=>{const s=P((x0+x1)/2,(y0+y1)/2,z+h);poly(C(col,.95),P(x0,y1,z),P(x1,y1,z),s);poly(C(col,.66),P(x1,y0,z),P(x1,y1,z),s)};
  const ell=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
  const cyl=(x,y,r,z,h,col,top=col)=>{const [a,b]=P(x,y,z),w=r*HW*1.41,k=w/2;const g=c.createLinearGradient(a-w,0,a+w,0);g.addColorStop(0,C(col,1));g.addColorStop(.45,C(col,.88));g.addColorStop(1,C(col,.6));
    c.fillStyle=g;c.beginPath();c.ellipse(a,b,w,k,0,0,Math.PI);c.lineTo(a-w,b-h);c.ellipse(a,b-h,w,k,0,Math.PI,0,true);c.closePath();c.fill();ell(a,b-h,w,k,C(top,1.1))};
  const arbre=(x,y,r=1,ville=0)=>{const [a,b]=P(x,y);const p=PAL[ville];ell(a+4*r,b+1,8*r,3.5*r,'rgba(20,30,50,.18)');
    if(ville==1){c.strokeStyle=C('#a87a4a',.9);c.lineWidth=2.6*r;c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+3*r,b-9*r,a+1,b-18*r);c.stroke();c.strokeStyle=C(p.arbre,1);c.lineWidth=2.8*r;c.lineCap='round';for(const [u,v] of [[-9,-15],[9,-14],[-6,-23],[8,-22],[-10,-19]]){c.beginPath();c.moveTo(a+1,b-18*r);c.quadraticCurveTo(a+u*.6*r,b+(v-6)*r,a+u*r,b+v*r);c.stroke()}}
    else if(ville==2){for(const [w,z,h,k] of [[9,3,11,1],[7,9,10,1],[5,15,10,1]]){poly(C(p.arbre,.95),[a-w*r,b-z*r],[a+w*r,b-z*r],[a,b-(z+h)*r]);poly(C('#ffffff',1),[a-w*.35*r,b-(z+h*.62)*r],[a+w*.35*r,b-(z+h*.62)*r],[a,b-(z+h)*r]);poly(C(p.arbre,.7),[a+w*r,b-z*r],[a+w*.2*r,b-z*r],[a+w*.36*r,b-(z+h*.6)*r])}}
    else if(ville==3){poly(C('#a5492f',.95),[a-10*r,b],[a-5*r,b-11*r],[a+2*r,b-14*r],[a+3*r,b+2]);poly(C('#a5492f',.65),[a+2*r,b-14*r],[a+10*r,b-4*r],[a+9*r,b],[a+3*r,b+2])}
    else{c.fillStyle=C('#8a5d3b',.9);c.fillRect(a-1.4*r,b-8*r,2.8*r,8*r);ell(a,b-13*r,8*r,8.5*r,C(p.arbre,.95));ell(a-2*r,b-15.5*r,5.5*r,5.5*r,C(p.arbre2,1))}};
  const dalle=(col,z=2,m=.1)=>box(m,m,1-m,1-m,0,z,col);
  const lampe=(x,y,z,col='#ff5a4a',r=2)=>{const [a,b]=P(x,y,z);if(nuit){ell(a,b,r*3,r*3,col+'44');ell(a,b,r,r,col)}else ell(a,b,r,r,C(col,.9))};
  const trait=(col,w,...p)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.stroke()};
  return{c,nuit,R,C,poly,box,win,face,toit,pyr,ell,cyl,arbre,dalle,lampe,trait};
}

const TOITS=['#e2553f','#3f7fb0','#d9853b'],MURS=['#fff1da','#fbe3cf','#eef0e6'];
// chaque fonction reçoit : outils, étage visuel t (0 à 3), variante v (0 à 2), ville
const B={
 maison(k,t,v,w){k.dalle(w==3?'#c9b3ab':PAL[w].sol2);const m=MURS[v],r=TOITS[v];
  if(t<3){k.arbre(.22,.2,.8,w);const h=[15,27,30][t],x0=t==2?.16:.26;k.box(x0,.3,.76,.74,2,h,m);k.win(x0,.3,.76,.74,2,h,t==2?4:2,t?2:1);k.face('L',x0,.3,.76,.74,2,11,.42,.58,'#7a4a35');
   k.box(.36,.36,.44,.44,2+h,20,'#a85b48');k.toit(x0,.3,.76,.74,2+h,15,r,m);k.arbre(.84,.86,.6,w)}
  else{k.box(.15,.18,.6,.6,2,30,'#f7f4ee');k.win(.15,.18,.6,.6,2,30,3,2,{mu:.12});k.box(.12,.15,.63,.63,32,3,r);k.box(.6,.2,.86,.6,2,16,m);k.win(.6,.2,.86,.6,2,16,2,1,{mu:.12});k.poly(k.nuit?'#58d3e6':'#5cc9e0',P(.2,.7,3),P(.6,.7,3),P(.6,.86,3),P(.2,.86,3));k.arbre(.78,.8,.85,w);k.arbre(.12,.84,.6,w)}},
 immeuble(k,t,v,w){k.dalle(PAL[w].dalle);const m=['#e9a27c','#d8c08a','#c97f78'][v],n=3+t,h=n*12;k.arbre(.12,.16,.7,w);
  k.box(.17,.2,.82,.8,2,h,m);k.win(.17,.2,.82,.8,2,h,4,n);for(let j=1;j<n;j+=1)k.face('L',.17,.2,.82,.8,2+j*12-1,2+j*12+1.5,.02,.98,'#fff6e8');
  k.face('L',.17,.2,.82,.8,2,12,.44,.56,'#5b3b3b');k.box(.15,.18,.84,.82,2+h,3,'#fff1dc');k.box(.3,.3,.48,.5,5+h,9,'#d9d2c6');if(t>1){k.cyl(.66,.36,.07,5+h,11,'#9c6b4a')}if(t>2){k.box(.55,.55,.78,.76,5+h,2,'#67b55c')}k.arbre(.9,.9,.6,w)},
 tour(k,t,v,w){k.dalle(PAL[w].dalle);const m=['#49a6a6','#e98768','#6f8fd0'][v],n=7+t*2,h=n*11;k.box(.13,.13,.87,.87,2,10,'#f3ece0');k.win(.13,.13,.87,.87,2,10,5,1,{mu:.12,mv:.2,lit:.9});
  k.box(.24,.24,.78,.78,12,h,m);k.win(.24,.24,.78,.78,12,h,4,n,{g:'#d8f2f5',mu:.2});for(let j=2;j<n;j+=2)k.face('R',.24,.24,.78,.78,12+j*11-1,12+j*11+1,0,1,'#ffffff');
  k.box(.22,.22,.8,.8,12+h,3,'#fff6ea');if(t>1){k.box(.34,.34,.66,.66,15+h,13,m);k.win(.34,.34,.66,.66,15+h,13,3,1)}const z=15+h+(t>1?13:0);k.trait(k.C('#5d6470',1),2,P(.5,.5,z),P(.5,.5,z+16));k.lampe(.5,.5,z+16);k.arbre(.92,.92,.55,w)},
 ciel(k,t,v,w){k.dalle(PAL[w].dalle);const m=['#3f7fa8','#4b6fae','#3a8c93'][v],g='#a4e0ee',a=66,b=44+t*6,d=26+t*8;k.box(.13,.13,.87,.87,2,a,m);k.win(.13,.13,.87,.87,2,a,7,6,{g,mu:.13,mv:.18});
  k.box(.22,.22,.78,.78,2+a,b,m);k.win(.22,.22,.78,.78,2+a,b,5,4,{g,mu:.13,mv:.18});k.box(.32,.32,.68,.68,2+a+b,d,m);k.win(.32,.32,.68,.68,2+a+b,d,3,3,{g,mu:.13,mv:.18});
  const z=2+a+b+d;k.pyr(.32,.32,.68,.68,z,20+t*3,'#ffd15c');k.trait(k.C('#ffe9ae',1),2,P(.5,.5,z+18+t*3),P(.5,.5,z+38+t*3));k.lampe(.5,.5,z+38+t*3)},
 boulangerie(k,t,v,w){k.dalle(PAL[w].dalle);const m=['#ffd9c9','#ffe9b8','#d8ecd9'][v],h=18+t*12,s=['#e8533f','#d9772f','#2f8f7a'][v];k.box(.18,.18,.8,.74,2,h,m);k.win(.18,.18,.8,.74,2,17,3,1,{mu:.14,mv:.22,lit:1,g:'#fff3cf'});if(t)k.win(.18,.18,.8,.74,20,h-18,4,t);
  k.box(.16,.16,.82,.76,2+h,3,'#fff8ee');
  for(let i=0;i<8;i++){const a=.16+i*.0825,b=a+.0825;k.poly(k.C(i%2?'#ffffff':s,1),P(a,.74,17),P(b,.74,17),P(b,.9,10),P(a,.9,10))}
  const [x,y]=P(.5,.5,h+15);k.c.save();k.c.translate(x,y);k.c.rotate(-.42);k.ell(0,0,21,7.5,k.nuit?'#ffc069':'#d98d3f');k.ell(-1,-2,17,4,k.nuit?'#ffdf9c':'#f0b365');for(let i=-2;i<3;i++)k.trait('#9c5a22',1.8,[i*7-2,-4],[i*7+3,3]);k.c.restore();
  k.arbre(.92,.92,.45,w);k.arbre(.12,.92,.45,w)},
 marche(k,t,v,w){k.dalle('#8d93a0');const b=['#f2b630','#e8533f','#2f8f7a'][v],h=22+t*7;k.box(.1,.12,.9,.62,2,h,'#fbf7f0');k.win(.1,.12,.9,.62,2,14,6,1,{mu:.08,mv:.12,lit:1,faces:'L'});k.win(.1,.12,.9,.62,2,14,3,1,{mu:.15,lit:.8,faces:'R'});
  k.face('L',.1,.12,.9,.62,h-6,h+2,0,1,k.nuit?b:b,!!k.nuit);k.face('R',.1,.12,.9,.62,h-6,h+2,0,1,b);k.box(.36,.3,.64,.46,2+h,13,b);k.win(.36,.3,.64,.46,2+h,13,3,1,{g:'#ffffff',lum:'#ffffff',lit:1,faces:'L',mu:.2});if(t>1)k.box(.14,.16,.3,.56,2+h,3,'#67b55c');if(t>2)k.box(.7,.16,.86,.56,2+h,3,'#67b55c');
  for(let i=0;i<4;i++){const x=.16+i*.19;k.trait(k.C('#ffffff',1),1,P(x,.68,3),P(x,.88,3));if((i+v)%3)k.box(x+.04,.7,x+.13,.86,3,6,['#e8533f','#ffffff','#3f7fb0','#f2b630'][i])}},
 usine(k,t,v,w){k.dalle('#b9b2a9');const m=['#c2664e','#b8795a','#a9606a'][v],h=20+t*3;for(let i=0;i<=Math.min(2,t);i++){k.cyl(.2+i*.2,.2,.055,2,48+i*7+t*3,'#efe6da');const z=2+34+i*7+t*3;k.cyl(.2+i*.2,.2,.057,z,6,'#e2553f')}
  k.box(.12,.32,.88,.86,2,h,m);k.win(.12,.32,.88,.86,2,h-4,5,1,{mu:.16,lit:.8});
  for(let i=0;i<3;i++){const a=.12+i*.2533,b=a+.2533;k.poly(k.C('#d9d2c6',1),P(a,.32,2+h),P(b,.32,2+h),P(b,.32,16+h),P(a,.32,2+h));k.poly(k.C('#8f8a88',1),P(a,.32,2+h),P(b,.32,16+h),P(b,.86,16+h),P(a,.86,2+h));k.poly(k.C(m,.92),P(a,.86,2+h),P(b,.86,2+h),P(b,.86,16+h));k.poly(k.nuit?'#ffd27a':k.C('#a9dbea',.8),P(b,.32,2+h),P(b,.86,2+h),P(b,.86,15+h),P(b,.32,15+h))}},
 bureaux(k,t,v,w){k.dalle(PAL[w].dalle);const m=['#4f86b8','#5a9aa3','#7a76b5'][v],a=5+t*2,b=3+t;k.arbre(.9,.14,.6,w);k.box(.15,.15,.56,.85,2,a*12,m);k.win(.15,.15,.56,.85,2,a*12,1,a,{g:'#bfe6f2',mu:.06,mv:.24,lit:.7,faces:'L'});k.win(.15,.15,.56,.85,2,a*12,3,a,{g:'#bfe6f2',mu:.06,mv:.24,lit:.6,faces:'R'});k.box(.13,.13,.58,.87,2+a*12,3,'#f4f1ea');k.box(.25,.3,.42,.5,5+a*12,7,'#c8ccd2');
  k.box(.56,.32,.86,.85,2,b*12,'#f1e6d4');k.win(.56,.32,.86,.85,2,b*12,2,b,{mu:.14,mv:.22});k.box(.55,.31,.88,.87,2+b*12,2,m);if(t>1){k.trait(k.C('#5d6470',1),2,P(.3,.7,5+a*12),P(.3,.7,24+a*12));k.lampe(.3,.7,24+a*12)}},
 stade(k,t,v,w){k.dalle(PAL[w].dalle);const c=['#e8533f','#3f7fb0','#f2b630'][v],h=20+t*5,[x,y]=P(.5,.5,2);
  const mat=(a,b)=>{k.trait(k.C('#8a909a',1),2.4,P(a,b,2),P(a,b,h+30));const [u,s]=P(a,b,h+30);if(k.nuit)k.ell(u,s,13,9,'#fff6c855');k.c.fillStyle=k.nuit?'#fffbe0':'#f3f5f7';k.c.fillRect(u-6,s-4,12,7)};mat(.12,.12);mat(.88,.12);mat(.12,.88);
  k.cyl(.5,.5,.47,2,h,'#f5f0e6');for(let i=-5;i<=5;i++){const a=i*.29,px=x+Math.sin(a)*33,py=y+Math.cos(a)*16.5;k.trait(k.C(c,.9),2.6,[px,py-3],[px,py-h+3])}
  k.ell(x,y-h,33.5,17,k.C(c,1));k.ell(x,y-h+1.5,29,14,k.C(c,.72));k.ell(x,y-h+3,23.5,10.8,k.nuit?'#6fcf67':k.C('#62bb58',1));k.ell(x-6,y-h+3,8,9.6,k.nuit?'#86dd7b':k.C('#74cb68',1));k.c.strokeStyle='#ffffffcc';k.c.lineWidth=1.3;k.c.beginPath();k.c.ellipse(x,y-h+3,6,3,0,0,TAU);k.c.moveTo(x,y-h-7.6);k.c.lineTo(x,y-h+13.6);k.c.stroke();
  if(t>1){k.c.strokeStyle=k.C('#ffffff',1);k.c.lineWidth=3+t;k.c.beginPath();k.c.ellipse(x,y-h-4,33,16.5,0,0,TAU);k.c.stroke()}mat(.88,.88)},
 labo(k,t,v,w){k.dalle('#dfe5e8');const m='#f4f7f8',h=20+t*9,c=['#38b6a8','#8a6fd0','#3f8fd0'][v];k.box(.12,.14,.88,.86,2,h,m);k.win(.12,.14,.88,.86,2,h,1,1+t,{g:c,mu:.05,mv:.3,lum:'#8ff5e2',lit:1});
  const dome=(x,y,r)=>{const [a,b]=P(x,y,2+h);const g=k.c.createLinearGradient(a-r,b-r,a+r,b);if(k.nuit){g.addColorStop(0,'#bffff2');g.addColorStop(1,c)}else{g.addColorStop(0,'#e6fbff');g.addColorStop(1,c)}k.c.fillStyle=g;k.c.beginPath();k.c.arc(a,b,r,Math.PI,0);k.c.ellipse(a,b,r,r/2,0,0,Math.PI);k.c.fill();k.c.strokeStyle='#ffffff99';k.c.lineWidth=1.3;for(const q of [.35,.75]){k.c.beginPath();k.c.ellipse(a,b,r*q,r,0,Math.PI,0);k.c.stroke()}};
  if(t>1)dome(.3,.3,13);dome(.42,.56,25);k.trait(k.C('#8a909a',1),3,P(.76,.34,2+h),P(.76,.34,18+h));const [a,b]=P(.76,.34,24+h);k.c.save();k.c.translate(a,b);k.c.rotate(-.6);k.ell(0,0,12,6,k.C('#ffffff',1));k.ell(0,-1.5,9,3.8,k.C('#b9c4cc',1));k.c.restore();k.lampe(.76,.34,33+h)},
 spatio(k,t,v,w){k.dalle('#a9adb5');const [x,y]=P(.5,.56,3);k.ell(x,y,30,15,k.C('#6c717c',1));k.c.strokeStyle=k.nuit?'#ffd15c':k.C('#ffd15c',1);k.c.lineWidth=2;k.c.beginPath();k.c.ellipse(x,y,24,12,0,0,TAU);k.c.stroke();
  k.box(.68,.12,.88,.4,2,18+t*5,'#f4f1ea');k.win(.68,.12,.88,.4,2,18+t*5,2,1+t,{lit:.9});const H=78+t*8;for(const [a,b] of [[.2,.24],[.32,.24],[.32,.36],[.2,.36]])k.trait(k.C('#d9503c',.95),2.4,P(a,b,2),P(a,b,H));for(let z=2;z<H-8;z+=13)k.trait(k.C('#d9503c',.8),1.5,P(.2,.36,z),P(.32,.36,z+13),P(.32,.24,z),P(.2,.36,z));k.box(.18,.22,.34,.38,H,4,'#fff1dc');k.trait(k.C('#d9503c',1),3,P(.32,.36,H-14),P(.45,.5,H-14));k.lampe(.26,.3,H+8)},
 parc(k,t,v,w){k.dalle(w==2?'#f4f9fb':w==1?'#a9cf74':'#74c763');k.poly(k.C('#ecdcb4',1),P(.1,.44,2),P(.9,.52,2),P(.9,.62,2),P(.1,.54,2));
  k.arbre(.24,.22,.95,w==3?0:w);k.arbre(.5,.26,1.05,w==3?0:w);if(t>0)k.arbre(.78,.24,.9,w==3?0:w);const [x,y]=P(.36,.76,2);k.ell(x,y,19,9.5,k.C(w==2?'#bfe3f0':'#4fbfd6',1));k.ell(x-4,y-2,9,3,k.C('#d6f5fa',1));
  if(t>1){k.cyl(.72,.74,.09,2,4,'#efe9dc','#6fd0e2');k.trait(k.C('#e6fbff',1),2,P(.72,.74,6),P(.72,.74,20))}else k.arbre(.78,.8,.8,w==3?0:w);
  if(t>2){const [a,b]=P(.62,.4,34);k.trait(k.C('#f4f1ea',1),3,[a,b],[a-10,b+34]);k.trait(k.C('#f4f1ea',1),3,[a,b],[a+10,b+34]);k.c.strokeStyle=k.C('#ff6f91',1);k.c.lineWidth=3;k.c.beginPath();k.c.arc(a,b,25,0,TAU);k.c.stroke();for(let i=0;i<8;i++){const q=i/8*TAU,u=a+Math.cos(q)*25,s=b+Math.sin(q)*25;k.trait(k.C('#ff9db3',1),1.2,[a,b],[u,s]);k.ell(u,s,4,4,k.nuit?['#ffe27a','#7af0ff','#ff9de0','#b6ff8a'][i%4]:k.C(['#f2b630','#3fb0d0','#e8533f','#67b55c'][i%4],1))}}
  if(w==3){const [a,b]=P(.5,.5,2);k.c.fillStyle='rgba(200,240,255,.22)';k.c.strokeStyle='rgba(235,250,255,.75)';k.c.lineWidth=1.6;k.c.beginPath();k.c.arc(a,b,40,Math.PI,0);k.c.ellipse(a,b,40,20,0,0,Math.PI);k.c.fill();k.c.stroke()}},
 ecole(k,t,v,w){k.dalle(PAL[w].dalle);const m='#f3c469',h=22+t*8;k.box(.13,.24,.87,.72,2,h,m);k.win(.13,.24,.87,.72,2,h,6,1+Math.min(2,t));k.toit(.13,.24,.87,.72,2+h,11,'#a8483a',m,.03);
  k.box(.4,.5,.62,.8,2,h+18,'#fbe6b4');k.face('L',.4,.5,.62,.8,2,14,.3,.7,'#7a4a35');k.pyr(.38,.48,.64,.82,20+h,17,'#a8483a');const [a,b]=P(.51,.8,h+10);k.ell(a,b,6,6.5,k.nuit?'#fff3c4':'#ffffff');k.trait('#40302c',1.4,[a,b-4],[a,b],[a+3,b+1]);
  const q=P(.51,.65,36+h);k.trait(k.C('#5d6470',1),1.8,q,[q[0],q[1]-15]);k.poly(k.C('#3f7fb0',1),[q[0],q[1]-15],[q[0]+4,q[1]-14],[q[0]+4,q[1]-8],[q[0],q[1]-8]);k.poly(k.C('#ffffff',1),[q[0]+4,q[1]-14],[q[0]+8,q[1]-14],[q[0]+8,q[1]-7],[q[0]+4,q[1]-8]);k.poly(k.C('#e8533f',1),[q[0]+8,q[1]-14],[q[0]+12,q[1]-13],[q[0]+12,q[1]-6],[q[0]+8,q[1]-7]);k.arbre(.18,.86,.6,w);k.arbre(.86,.86,.6,w)},
 metro(k,t,v,w){k.dalle(PAL[w].dalle);k.arbre(.18,.18,.8,w);k.arbre(.84,.16,.7,w);const h=16+t*8;k.box(.2,.32,.8,.74,2,h,'#3e6f80');k.win(.2,.32,.8,.74,2,h,4,1+(t>1),{mu:.07,mv:.1,lit:1,g:'#cdeff5'});k.box(.15,.27,.85,.79,2+h,4,'#2f8f7a','#46b59b');k.poly('#1d2430',P(.38,.74,2),P(.62,.74,2),P(.62,.74,14),P(.38,.74,14));k.poly(k.C('#9aa0a8',1),P(.38,.74,2),P(.62,.74,2),P(.62,.9,2),P(.38,.9,2));
  k.trait(k.C('#5d6470',1),2.5,P(.86,.86,2),P(.86,.86,34));const [a,b]=P(.86,.86,40);k.ell(a,b,10,10,k.nuit?'#ffe27a':'#f7c531');k.c.fillStyle='#1d2f6b';k.c.font='700 14px Fredoka,sans-serif';k.c.textAlign='center';k.c.fillText('M',a,b+5)}
};
// terrain pas encore acheté
function nature(k,v,w){const p=PAL[w];
  if(v==0)for(const [x,y,r] of [[.25,.2,1],[.6,.15,.85],[.85,.4,1],[.4,.5,1.15],[.15,.65,.9],[.7,.72,1.05],[.4,.88,.8]])k.arbre(x,y,r,w);
  if(v==1){k.arbre(.3,.3,1.1,w);k.arbre(.75,.55,.9,w);k.arbre(.35,.8,.75,w)}
  if(v==2){const [x,y]=P(.5,.5);if(w!=3){k.ell(x,y,30,14,k.C(p.sable,1));k.ell(x,y,25,11,k.C(w==2?'#bfe3f0':'#4fbfd6',1));k.ell(x-6,y-3,10,3,k.C('#d6f5fa',1))}else{k.ell(x,y,30,14,k.C(p.sable,1));k.ell(x,y+1,24,10,k.C('#8f3f28',1))}k.arbre(.2,.18,.9,w)}
  if(v==3){const [x,y]=P(.5,.6);k.c.fillStyle=k.C(p.sol2,.86);k.c.beginPath();k.c.moveTo(x-40,y);k.c.quadraticCurveTo(x-14,y-46,x,y-40);k.c.quadraticCurveTo(x+22,y-34,x+40,y);k.c.quadraticCurveTo(x,y+18,x-40,y);k.c.fill();k.c.fillStyle=k.C(w==0?'#a5dc84':p.sol,1.03);k.c.beginPath();k.c.moveTo(x-40,y);k.c.quadraticCurveTo(x-14,y-46,x,y-40);k.c.quadraticCurveTo(x-2,y-12,x-8,y+8);k.c.quadraticCurveTo(x-28,y+7,x-40,y);k.c.fill();k.arbre(.75,.88,.75,w)}
  if(v==4){for(let i=0;i<9;i++){const [x,y]=P(.12+k.R()*.76,.12+k.R()*.76);k.ell(x,y,2.2,1.6,k.C(['#ffffff','#ffd84f','#ff8fa3'][i%3],w==3?.6:1))}k.arbre(.7,.3,1,w)}
}
// image en cache : (type, étage, variante, ville, nuit)
const cache=new Map();let echelle=2;
const L=116,H=300,BAS=62;
function image(type,t,v,w,nuit){
  const cle=[type,t,v,w,nuit].join();let m=cache.get(cle);if(m)return m;
  m=document.createElement('canvas');m.width=L*echelle;m.height=H*echelle;const c=m.getContext('2d');c.scale(echelle,echelle);c.translate(L/2,H-BAS);
  const k=outils(c,nuit,(v+1)*31+t*7+type.length);type=='nature'?nature(k,v,w):B[type](k,t,v,w);cache.set(cle,m);return m;
}
const reglerEchelle=e=>{e=Math.max(1,Math.min(3,Math.ceil(e*2)/2));if(e!=echelle){echelle=e;cache.clear()}};
const poser=(c,type,t,v,w,x,y,nuit)=>{c.drawImage(image(type,t,v,w,0),x-L/2,y-H+BAS,L,H);if(nuit>.01){const a=c.globalAlpha;c.globalAlpha=a*nuit;c.drawImage(image(type,t,v,w,1),x-L/2,y-H+BAS,L,H);c.globalAlpha=a}};
const HAUT={maison:[34,46,50,40],immeuble:[56,68,80,92],tour:[108,130,165,187],ciel:[178,195,212,229],boulangerie:[40,52,64,76],marche:[40,47,54,61],usine:[52,58,66,74],bureaux:[72,96,140,164],stade:[34,40,46,52],labo:[46,56,66,76],spatio:[92,100,108,116],parc:[30,30,30,62],ecole:[62,70,78,86],metro:[40,46,54,62]};
const vignette=(type,t=0,v=0,w=0,taille=64)=>{const m=document.createElement('canvas'),d=2;m.width=m.height=taille*d;const c=m.getContext('2d'),h=HAUT[type][t]+54,s=Math.min(taille/104,taille/h)*d;c.translate(taille*d/2,taille*d-4*d);c.scale(s,s);c.translate(0,-50);const k=outils(c,0,(v+1)*31+t*7+type.length);B[type](k,t,v,w);if(type=='spatio')fusee(c,...P(.5,.56,3),0,0);return m};
function fusee(c,x,y,n,feu){const C=h=>teinte(h,1,n);c.save();c.translate(x,y);if(feu){c.fillStyle='#ffb23e';c.beginPath();c.moveTo(-7,-6);c.quadraticCurveTo(0,30+Math.random()*16,7,-6);c.fill();c.fillStyle='#fff2b0';c.beginPath();c.moveTo(-3.5,-6);c.quadraticCurveTo(0,16+Math.random()*8,3.5,-6);c.fill()}
  c.fillStyle=C('#e2553f');c.beginPath();c.moveTo(-9,-26);c.lineTo(-18,-3);c.lineTo(-8,-8);c.lineTo(8,-8);c.lineTo(18,-3);c.lineTo(9,-26);c.fill();c.fillStyle=C('#fbf7f0');c.beginPath();c.moveTo(-10,-8);c.lineTo(-10,-48);c.quadraticCurveTo(-8,-66,0,-76);c.quadraticCurveTo(8,-66,10,-48);c.lineTo(10,-8);c.fill();c.fillStyle='rgba(40,40,90,.18)';c.beginPath();c.moveTo(3,-8);c.lineTo(3,-72);c.quadraticCurveTo(9,-62,10,-48);c.lineTo(10,-8);c.fill();
  c.fillStyle=C('#e2553f');c.beginPath();c.moveTo(-8.6,-56);c.quadraticCurveTo(-5,-69,0,-76);c.quadraticCurveTo(5,-69,8.6,-56);c.fill();c.fillStyle=n>.5?'#ffe27a':C('#4fbfd6');c.beginPath();c.arc(0,-42,4.5,0,TAU);c.fill();c.restore()}
return{PAL,P,HW,HH,teinte,image,poser,reglerEchelle,vignette,fusee,HAUT,outils};
})();
