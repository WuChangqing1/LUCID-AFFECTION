// Ballistic sparks with quadratic fall, air drag, fading wakes and broken reflections.
function fireworkShow(o,X,Y,R){
 const {w,h,slim,compact,top,H,unit:u,ctx:c,rand,full,glow,circle,star}=o;
 const palette=[
  ['#ff9b36','#ffe581','#fffbce'],['#ff3542','#ff8365','#fff6b5'],
  ['#ffb954','#ffefa9','#ffffff'],['#eb536f','#ffa9ad','#fff0dd']
 ];
 const custom=[],score=[];
 function shell(x,y,r,hue,type){
  const points=[],count=Math.round((slim?58:98)*(type===1?.78:1));
  for(let i=0;i<count;i++){
   const a=(i+rand()*.58)/count*full,v=(.78+rand()*.31)*(i%6?1:.49);
   const depth=type===2?.5+rand()*.55:1;
   points.push([Math.cos(a)*v*depth,Math.sin(a)*v*depth,.72+rand()*.35,rand()*full,.48+rand()*.82]);
  }
  return {x,y,r,pal:palette[hue],points,willow:type===1};
 }
 // The large and small blooms are offset so the skyline can go quiet between volleys.
 function cue(time,x,y,r,hue,type=0){
  const spot=compact?x[0]:x[1],elevation=compact?y[0]:y[1];
  score.push([time,shell(w*spot,top+u*elevation,Math.min(u*r,w*r*.66),hue,type)]);
 }
 cue(-.71,[.196,.556],[.313,.24],.29,0,1);
 cue(-.51,[.883,.914],[.213,.099],.243,1);
 cue(-.43,[.298,.402],[.55,.008],.155,2,2);
 cue(1.21,[.85,.939],[.55,.479],.19,2);
 cue(2.33,[.235,.606],[.189,.005],.204,3,2);
 cue(3.87,[.808,.855],[.121,.038],.288,0,1);
 cue(4.21,[.15,.502],[.466,.373],.157,1);
 cue(6.44,[.264,.551],[.383,.24],.218,2);
 cue(7.49,[.564,.745],[.365,.36],.605,0,1);
 cue(7.58,[.932,.967],[.28,.395],.294,3);
 cue(7.86,[.096,.497],[.55,.072],.19,1);
 cue(9.33,[.212,.599],[.32,.515],.14,0,2);
 cue(10.97,[.899,.905],[.13,.2],.279,2,1);
 cue(11.67,[.144,.525],[.34,.087],.196,3);
 cue(13.82,[.26,.579],[.58,.405],.176,1);
 cue(14.35,[.892,.958],[.571,.357],.138,0);
 function touch(x,y,t){
  const distance=Math.hypot(x-X,y-Y);
  const r=distance<R?R*1.76:Math.min(.29*u,.167*w),hue=Math.floor(rand()*palette.length);
  custom.push([t,shell(x,Math.min(y,H-r*.7),r,hue,Math.floor(rand()*3))]);
  if(custom.length>4)custom.shift();
 }
 function draw(s,age,power,mx){
  const {x,y,r,pal,points,willow}=s;
  const unit=Math.min(1.35,Math.max(.72,r/113));
  if(age<-.76||age>3.12)return;
  if(age<0){
   const t=1+age/.76;
   const head=H-(H-y)*(1-(1-t)**2),tx=x+r*(1-t)*.14;
   const g=c.createLinearGradient(tx,head,tx,head+.32*r);
   g.addColorStop(0,pal[2]);g.addColorStop(1,pal[0]+'00');
   c.globalAlpha=.8;c.strokeStyle=g;c.lineWidth=1.37*unit;
   c.beginPath();c.moveTo(tx,head);c.lineTo(tx+.02*r,head+.32*r);c.stroke();
   glow(c,tx,head,11*unit,pal[0],1);circle(c,tx,head,1.6*unit,pal[2]);
   return;
  }
  const q=willow?1.68:2.31,fall=willow?.237:.182;
  const tail=willow?.63:.38,life=willow?2.76:2.05;
  const flash=Math.exp(-age*4.8);
  c.globalAlpha=1;
  glow(c,x,y,r*1.45,pal[0],.24*Math.max(0,1-age/2)+flash*.36);
  glow(c,x,y,r*(.13+flash*.5),pal[1],.2*Math.max(0,1-age)+flash*.67);
  c.globalAlpha=flash;star(c,x,y,r*.28,pal[2]);
  const air=mx*.036;
  for(let i=0;i<points.length;i++){
   const [vx,vy,span,p,weight]=points[i],f=age/(life*span);
   if(f>=1)continue;
   const strength=Math.min(1,1.45*(1-f))*(.78+.21*Math.cos(p+age*14));
   const sweep=tail*(.38+span*.87)*Math.min(1,.38+age);
   let px,py;
   for(let j=0;j<=6;j++){
    const t=Math.max(.001,age-sweep*(j/6)**1.28);
    const scale=(1-Math.exp(-q*t))*r;
    const nx=x+vx*scale+r*t*t*(air+.018*Math.cos(p));
    const ny=y+vy*scale+r*fall*t*t;
    if(j===0){
     c.globalAlpha=strength;
     if(i%4===0)glow(c,nx,ny,unit*6.2,pal[0],.83);
     circle(c,nx,ny,unit*(weight+.34+power*.22),pal[2]);
    }else{
     c.globalAlpha=strength*(1-j*.135);
     c.strokeStyle=pal[j<2?2:j<4?1:0];
     c.lineWidth=unit*weight*(1.63-j*.18);
     c.beginPath();c.moveTo(px,py);c.lineTo(nx,ny);c.stroke();
     if(j%2&&Math.sin(t*17+p)>.05)circle(c,nx,ny,unit*.835,pal[2]);
    }
    px=nx;py=ny;
    if(t<=.001)break;
   }
  }
  c.globalAlpha=1;
 }
 function paint(t,power,mx){
  const active=[];
  for(const [start,shell] of score){
   const age=((t-start+18)%17)-1;
   if(age>=-.76&&age<=3.12)active.push([shell,age]);
  }
  for(let i=custom.length-1;i>=0;i--){
   const [start,shell]=custom[i];if(t-start>3.12)custom.splice(i,1);else active.push([shell,t-start]);
  }
  c.save();c.globalCompositeOperation='lighter';
  c.beginPath();c.rect(0,0,w,H);c.moveTo(X+R,Y);c.arc(X,Y,R,0,full);c.clip('evenodd');
  for(const [s,age] of active)draw(s,age,power,mx);
  c.restore();
  c.save();c.globalCompositeOperation='lighter';
  for(const [s,age] of active){
   if(age<0||age>2.25)continue;
   const brightness=Math.min(1,age*6)*(1-age/2.25);
   c.globalAlpha=brightness;
   glow(c,s.x,H+(h-H)*.19,s.r*1.14,s.pal[0],.34,.64);
   for(const [vx,vy,span,p] of s.points){
    const v=Math.abs(vy)*.73,px=s.x+s.r*vx*(.12+v)*Math.min(1,age*1.26);
    c.globalAlpha=brightness*(.54+.4*Math.sin(p+t*4));
    c.fillStyle=s.pal[p>4?1:0];c.fillRect(px+Math.sin(p+t)*5,H+(h-H)*v,4+span*v*15,.72);
   }
  }
  c.restore();
 }
 return {paint,touch};
}
