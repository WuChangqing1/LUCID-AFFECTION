// Christmas at the frozen inlet. Paint branches back to front, then string their lights.
function winterPines(o){
 const {w,h,slim,compact,X,H,top,unit:u,ctx:c,b,rand,noise,pi,full,grad,glow,circle,star,skyDust,ridge}=o;
 const halo=[],lights=[],flakes=[],mist=[],bands=[],sparks=[];
 function polygon(points,fill){
  b.beginPath();points.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y));b.closePath();b.fillStyle=fill;b.fill();
 }
 // Aurora curtains fold back over themselves near the peaks.
 function arc(k,f){
  return top+u*((k?.002:.13)+.16*Math.cos(f*8.1-1.6+k*.91)+.046*Math.sin(f*19+k*1.8)+.016*Math.sin(41*f+k));
 }
 b.save();b.globalCompositeOperation='screen';
 for(let k=0;k<2;k++){
  const color=k?'#5ac4ea':'#5bffb0';
  for(let x=0;x<=w;x+=1.3){
   const f=x/w,end=arc(k,f),a=1.1+noise(32*f+k)*.65+noise(166*f)*.23;
   const len=u*(.25+.22*Math.cos(f*11.7)**2)*a,off=(f-.39)*u*.38;
   b.globalAlpha=Math.min(1,(.2+.3*rand())*a*(k?.55:.94))*(.35+.65*Math.sin(f*4.9+1)**2);
   b.fillStyle=grad(b,end-len,end+u*.08,[[0,color+'00'],[.73,color+'6e'],[.84,color+'a2'],[1,color+'00']]);
   polygon([[x,end+u*.08],[x+1.9,end+u*.08],[x+off+1.7,end-len],[x+off,end-len]],b.fillStyle);
   if(Math.round(x/1.3)%9===0)bands.push([x,end,rand()*full,k]);
  }
 }
 b.restore();skyDust();
 const moonX=X-u*.42,moonY=top+u*.128,moonR=u*.05;
 glow(b,moonX,moonY,moonR*4,'#e8ffc8',.3);
 b.save();b.translate(moonX,moonY);b.rotate(-.66);
 b.shadowColor='#ffffbf';b.shadowBlur=13;
 b.beginPath();b.arc(0,0,moonR,-pi/2,pi/2,true);
 b.bezierCurveTo(-moonR*1.01,moonR*.56,-moonR*.46,-moonR*.75,0,-moonR);
 b.fillStyle='#fff6c9';b.fill();b.restore();
 ridge(1,.35,.26,slim?.21:.086,['#6e9ca6','#e9c9a0'],true);
 ridge(2,.28,.24,slim?.16:.092,['#3a7180','#73989d'],true);
 ridge(3,.21,.16,slim?.18:.105,['#1a4b5c','#46727a'],true);
 glow(b,X,H-u*.1,w*.38,'#ffe3a2',.48,.16);
 function fir(x,y,size,light,dark){
  b.fillStyle=dark;b.fillRect(x-size*.028,y-size*.79,size*.056,size*.8);
  for(let i=0;i<6;i++){
   let t=i/6,r=size*(.045+t*.217),z=y-size*(1-t*.81);
   polygon([[x,z],[x-r,z+size*.3],[x-r*.57,z+size*.28],[x,z+size*.33],
            [x+r,z+size*.296],[x+r*.53,z+size*.16]],dark);
   polygon([[x,z],[x-r*.91,z+size*.25],[x-r*.57,z+size*.21],[x-r*.26,z+size*.24],[x+r*.59,z+size*.18]],light);
  }
 }
 for(let i=0;i<3;i++){
  const colors=[['#285366','#416a78'],['#194456','#2b5963'],['#0c303b','#1d404b']][i];
  const bank=ridge(5+i,.148-.05*i,.079,.145-.019*i,colors,false);
  for(let x=0;x<w;x+=1+rand()*2.4){
   const size=u*(.013+rand()**2*.041)*(1+i*.57);
   fir(x,bank[x|0]+size*.1,size,'#b8f6ea30',colors[0]);
  }
 }
 function cabin(x,y,z,steeple){
  glow(b,x,y,z*1.57,'#ff932e',.23);
  b.fillStyle='#472f30';b.fillRect(x-z*.54,y-z*.53,z*.98,z*.54);
  b.fillStyle='#231e27';b.fillRect(x-z*.54,y-z*.51,z*.37,z*.51);
  b.fillRect(x-z*.3,y-z*.92,z*.115,z*.45);
  if(steeple){
   b.fillStyle='#422c35';b.fillRect(x+.2*z,y-1.27*z,.34*z,1.22*z);
   polygon([[x+.13*z,y-1.2*z],[x+.37*z,y-2*z],[x+.61*z,y-1.2*z]],'#182433');
   polygon([[x+.13*z,y-1.2*z],[x+.37*z,y-2*z],[x+.31*z,y-1.2*z]],'#b9e0e7');
   glow(b,x+.37*z,y-z,z*.25,'#ffb84e',.87);
   circle(b,x+.37*z,y-z,.065*z,'#fff1b6');star(b,x+.37*z,y-2*z,2,'#ffe297');
  }
  polygon([[x-z*.65,y-z*.4],[x-z*.27,y-z*.88],[x+z*.22,y-z*.88],[x+z*.53,y-z*.4]],'#163643');
  polygon([[x-z*.65,y-z*.41],[x-z*.28,y-z*.94],[x+z*.22,y-z*.94],[x-z*.14,y-z*.46]],'#c3e3eb');
  polygon([[x-z*.13,y-z*.47],[x+z*.22,y-z*.94],[x+z*.53,y-z*.42],[x+z*.23,y-z*.74]],'#8ea9bc');
  for(let i=0;i<3;i++){
   const px=x+(-.43+.34*i)*z,py=y-.24*z;
   glow(b,px,py,z*.33,'#ff9d37',.73);b.fillStyle='#ffda82';b.fillRect(px-.055*z,py-.098*z,z*.11,z*.2);
   lights.push([px,py,rand()*full,.75,'#ffb656']);
  }
  if(z>u*.05)mist.push([x-z*.26,y-z*.91,z]);
 }
 for(let i=0;i<61;i++){
  const x=rand()*w,y=H-u*(.01+rand()*.036);
  if(Math.abs(x-X)<u*.24)continue;
  cabin(x,y,(.012+rand()*.034)*u,false);
 }
 cabin(X-u*.488,H-u*.027,u*.079,true);cabin(X-u*.59,H-u*.016,u*.054,false);
 cabin(X+u*.386,H-u*.01,u*.066,false);
 for(let j=0;j<27;j++){
  const x=w*(j%2?1-rand()**2*.19:rand()*.36);
  if(Math.abs(x-X)<.345*u)continue;
  fir(x,H-.01*u,(.05+rand()*.22)*u,'#689cab','#0c2b34');
 }
 // Snow bank, shadows and scattered lanterns.
 if(!slim){
  glow(b,w*.25,H-u*.4,w*.44,'#052131',.69,.55);
  glow(b,w*.27,H-u*.17,w*.33,'#031c29',.55,.38);
 }
 const Y=H-u*.046;
 glow(b,X,H-u*.02,u*.65,'#fdd88a',.49,.092);
 b.fillStyle=grad(b,Y,H,[[0,'#fff4cc'],[.36,'#c2d8ce'],[.86,'#42707c'],[1,'#183848']]);
 b.beginPath();b.ellipse(X,H,u*.516,u*.054,0,pi,full);b.fill();
 for(let i=0;i<96;i++){
  let x=(rand()-.5)*u*.95;
  b.fillStyle=rand()>.5?'#ffffea81':'#28456155';
  b.fillRect(X+x,Y+u*(.02*rand()+.043*Math.abs(x/u)),u*rand()*.027,.6);
 }
 glow(b,X,Y,u*.352,'#001f24',.92,.105);
 function bulb(x,y,r,col){
  glow(b,x,y,6.7*r,col,.48);glow(b,x,y,2.65*r,col,.86);
  circle(b,x,y,r,'#ffefb1');circle(b,x-r*.12,y-r*.23,r*.55,'#fffff3');
  lights.push([x,y,rand()*full,r,col]);
 }
 for(const sign of [-1,1]){
  for(let j=0;j<4;j++){
   let x=X+sign*u*(.284+j*.055),y=Y+u*(.018+.002*j);
   b.fillStyle='#352125';b.fillRect(x-.008*u,y-.032*u,u*.016,u*.032);
   b.fillStyle='#ffb54b';b.fillRect(x-.006*u,y-.027*u,.012*u,.021*u);
   bulb(x,y-.017*u,u*.0042,'#ffa334');
  }
 }
 // Individual sprays of pine needles with snow picked up on their upper edges.
 const T=.876*u,L=Y-T;
 b.fillStyle='#251a19';b.fillRect(X-u*.021,L+T*.74,.042*u,.265*T);
 glow(b,X,L+T*.47,T*.56,'#a9e5b3',.35,1.4);
 for(let j=15;j>=0;j--){
  const f=j/16,r=T*(.031+.343*f**.89),z=L+f*T*.892;
  const phase=rand()*full;
  for(let k=0;k<19;k++){
   const branch=k/18,angle=phase+k*2.4;
   const spread=Math.sin(angle)*r*(.83+.18*rand());
   const base=z+(branch*.046+.014)*T;
   const dip=(.075+.031*rand()-.033*Math.abs(spread/r))*T;
   const tipX=X+spread,tipY=base+dip;
   const green=['#051e23','#0b3533','#0d3f3a','#164a40','#0b3130'][k%5];
   polygon([[X,base-T*.036],[tipX,tipY],[X+spread*.66,tipY+.016*T],[X,tipY+.04*T]],green);
   b.lineWidth=Math.max(.5,T*.002);
   for(let a=0;a<18;a++){
    const v=rand(),x=X+spread*v,y=base+dip*(.56*v+v*v*.44);
    const m=T*(.004+.018*rand())*(1.44-v*.55),dir=Math.sign(spread);
    const snow=(k%5===1||k%7===0)&&rand()>.14;
    b.strokeStyle=snow?'#c6e5de':rand()>.44?'#367365':'#0f4037';
    b.beginPath();b.moveTo(x,y);b.lineTo(x+dir*m*1.3,y-m*.43);
    b.moveTo(x,y);b.lineTo(x+dir*m,y+m*.86);b.stroke();
    if(snow)circle(b,x,y-m*.26,m*.28,'#cfe2d5bf');
   }
  }
 }
 // Ruby and champagne glass decorations.
 for(let i=0;i<100;i++){
  const f=.105+.88*Math.sqrt(rand()),x=X+(rand()*2-1)*f*T*.309,y=L+T*f,r=T*(.004+rand()**2*.011);
  let g=b.createRadialGradient(x-r*.44,y-r*.47,0,x,y,r*1.09);
  g.addColorStop(0,'#fff4dc');g.addColorStop(.32,i%3?'#ff6451':'#ffdc66');g.addColorStop(.69,i%3?'#b41219':'#bf7224');g.addColorStop(1,'#491e1c');
  circle(b,x,y,r,g);
 }
 for(let j=0;j<8;j++){
  const f=.108+j*.114,r=f*T*.344,N=Math.floor(7+40*f);
  const point=i=>{
   const v=i/N*2-1;
   return [X+v*r,L+T*(f+.053*(1-v*v)+.02*v*(j%2===0?-1:1)+Math.sin(7*v+j)*.007)];
  };
  b.lineWidth=Math.max(.58,T*.002);b.beginPath();b.moveTo(...point(0));
  for(let i=1;i<=N;i++)b.lineTo(...point(i));
  b.strokeStyle='#ffcf6ed1';b.stroke();
  for(let i=0;i<=N;i++){
   const [x,y]=point(i);
   bulb(x,y,Math.max(.74,T*(.002+rand()*.0027)),i%5===1?'#ff732d':'#ffbb38');
  }
 }
 for(let i=0;i<190;i++){
  const f=.06+.91*Math.sqrt(rand());
  bulb(X+(rand()*2-1)*f*T*.327,L+f*T,Math.max(.51,rand()**3*T*.0047),i%4?'#ffbd56':'#ff4a39');
 }
 // A spiral of loose gold dust drifts beyond the branches.
 for(let i=0;i<600;i++){
  const f=rand(),angle=f*full*3.34+.51;
  if(Math.cos(angle)<-.15)continue;
  const x=X+Math.sin(angle)*T*(.082+.352*f)+(rand()+rand()-1)*T*.044;
  const y=L+T*(.013+f*.96+Math.cos(angle)*.015+.032*(rand()-.5));
  halo.push([x,y,rand()*full,.26+rand()**3*1.6]);
 }
 // Faceted star and its rays.
 const apex=L-.014*T,s=T*.074;
 glow(b,X,apex,s*4.9,'#ffae31',.54);glow(b,X,apex,s*2.26,'#ffdc59',.86);
 for(let j=0;j<10;j++){
  function point(i){let a=i/10*full-pi/2,r=i%2?.447*s:s;return [X+Math.cos(a)*r,apex+Math.sin(a)*r]}
  polygon([[X,apex],point(j),point(j+1)],['#fffacd','#ffb83b','#fff2ab','#f99626'][j%4]);
 }
 star(b,X,apex,.61*s,'#fffce7');
 for(let i=0;i<(slim?172:438);i++){
  const z=rand()**2;flakes.push([rand()*w,rand()*(h+40),rand()*full,z,.48+z*(slim?1.84:2.52)]);
 }
 function touch(x,y,t){
  for(let i=0;i<24;i++){
   const a=rand()*full,v=(.03+.15*rand())*u;
   sparks.push([x,y,t,v*Math.cos(a),v*Math.sin(a),rand()*3+1.4]);
  }
  if(sparks.length>120)sparks.splice(0,sparks.length-120);
 }
 function paint(t,power,mx,my){
  c.save();c.globalCompositeOperation='lighter';
  for(const [x,y,p,k] of bands){
   const a=.5+.5*Math.sin(x/w*16+t*.42+k*3+p*.19);
   glow(c,x+Math.sin(t*.4+k)*w*.012+mx*10,y-u*.021,w*.036,k?'#2774ac':'#41ea9a',a*.047,1.4);
  }
  c.restore();
  for(const [x,y,r] of mist){
   for(let j=0;j<6;j++){
    let v=(j/6+t*.19)%1;
    glow(c,x+r*(v*.51+Math.sin(t+v*6)*.05),y-v*r*1.14,r*(.18+v*.56),'#fff1d4',.19*(1-v));
   }
  }
  for(const [x,y,p,r,col] of lights){
   const a=.5+.5*Math.sin(t*2.3+p+x*.05);
   if(a>.52)glow(c,x,y,r*(6+a*4+power*3),col,(a-.52)*.97);
   if(a>.93&&r>.85){c.globalAlpha=(a-.93)*13;star(c,x,y,r*(2.3+power),'#fff8c2');c.globalAlpha=1}
  }
  glow(c,X,apex,s*2.8,'#ffef9b',.3+.19*Math.cos(t*1.7)+power*.12);
  star(c,X,apex,s*(.52+.12*Math.sin(t*1.7)+.16*power),'#ffffdc');
  glow(c,X,apex,s*3.6,'#fff9dc',.43,.021);
  for(const [x,y,p,r] of halo){
   const a=.47+.39*Math.cos(t*1.53+p);
   c.globalAlpha=a;const xx=x+Math.sin(p+t*.42)*5,yy=y+Math.cos(p+t*.58)*6;
   if(r>1.26){glow(c,xx,yy,r*6,'#ffc256',a*.8);star(c,xx,yy,r*(1.3+power),'#ffe693')}
   else circle(c,xx,yy,r,'#ffeb9a');
  }
  for(const [x,y,p,z,r] of flakes){
   const dx=(x+w+Math.cos(p+t*.54)*(6+z*16)+mx*z*27+t*(3+z*4))%w;
   const dy=(y+t*(11+z*41)+my*z*14+40)%(h+40)-20;
   c.globalAlpha=(.34+.34*z+.18*Math.sin(t+p))*(dy<top&&slim?.66:1);
   if(z>.855)glow(c,dx,dy,r*2.5,'#cbffff',.55);
   circle(c,dx,dy,r*(z>.855?.52:.72),'#f4ffff');
  }
  for(let i=sparks.length-1;i>=0;i--){
   const [x,y,start,vx,vy,r]=sparks[i],a=(t-start)/1.7;
   if(a>1){sparks.splice(i,1);continue}
   c.globalAlpha=(1-a)**1.4;star(c,x+vx*a,y+vy*a+u*.16*a*a,r,'#fff6c0');
  }
 }
 return {paint,touch};
}
