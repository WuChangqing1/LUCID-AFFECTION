// The moonlit cover uses the score already loaded by the player. No second audio clock.
function moonlitLake(o){
 const {w,h,d,X,Y,H,R,slim,b,back,c,glow,star,ellipse,circle,rand,noise,pi,full}=o;
 const clamp=x=>Math.min(1,Math.max(0,x));
 const fade=x=>{const v=clamp(x);return v*v*(3-2*v)};
 const mix=(a,b,f)=>a+(b-a)*f;
 const M=Math.min(w,h),depth=h-H;
 const marks=DB.piece.line.filter(e=>e[3]);
 const phrases=DB.piece.hooks.map(at=>marks.filter(e=>e[0]>=at-.05&&e[0]<at+6).slice(0,positions.length)).filter(notes=>notes.length===positions.length);
 const pitches=phrases[0]?.map(e=>e[1])||positions.map((_,i)=>Math.sin(i*2.1));
 const peak=Math.max(...pitches),span=Math.max(1,peak-Math.min(...pitches));
 const actions=$('.act'),buttonEdge=actions.offsetTop+actions.offsetHeight+actions.offsetParent.offsetTop;
 const layout=slim?
  {left:w*.089,width:w*.431,ceiling:Math.max(buttonEdge+17,h*.52),rise:Math.min(h*.055,w*.09)}:
  {left:w*.327,width:w*.211,ceiling:Math.max(99,h*.19),rise:Math.min(55,h*.071)};
 const points=pitches.map((n,i)=>[layout.left+layout.width*i/Math.max(1,pitches.length-1),layout.ceiling+layout.rise*(peak-n)/span]);
 const dust=[],falling=[],rings=[],glints=[];
 const spriteScale=Math.min(1.25,Math.max(.7,M/740));
 const drawLine=(x,y,x1,y1,width,col)=>{
  c.lineWidth=width;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke();
 };
 // Fine, curved filaments in the Milky Way are baked into the sky. Only the brighter
 // grains move. The middle of the arc passes behind the five lights.
 function stream(f,j){
  const mid=slim?.31:.437,m=f-mid;
  const bend=slim?(.083*m*m-.165*m):(.039*m*m-.222*m);
  return layout.ceiling+layout.rise*.53+h*bend+M*(.026*Math.sin(10*m+.08*j)+j*.0017*Math.cos(7*m-1.4));
 }
 b.save();
 b.beginPath();b.rect(0,0,w,H);b.moveTo(X+R*1.02,Y);b.arc(X,Y,R*1.02,0,full);b.clip('evenodd');
 b.globalCompositeOperation='screen';
 for(let j=-15;j<=15;j++){
  const color=b.createLinearGradient(0,0,w,0);
  color.addColorStop(0,'#779ccc00');color.addColorStop(.21,'#9dbff9');
  color.addColorStop(.48,'#ffda98');color.addColorStop(.65,'#ffd6a160');color.addColorStop(.84,'#ffeed000');
  b.globalAlpha=(j===1?.39:j%6===0?.12:.048);
  b.strokeStyle=color;b.lineWidth=(.47+rand()*.53)*spriteScale;
  b.beginPath();
  for(let i=0;i<=120;i++){
   const f=i/120,y=stream(f,j)+Math.sin(j*6.2+f*9)*M*.009;
   if(i===0)b.moveTo(f*w,y);else b.lineTo(f*w,y);
  }
  b.stroke();
 }
 for(let i=0;i<(slim?1160:3050);i++){
  const f=rand()*.875,y=stream(f,0)+(rand()+rand()+rand()-1.5)*M*(.016+.102*rand()**1.6);
  const alpha=Math.sin(f*pi/.875)**1.27;
  const color=rand()<.49?'#ffe5ae':'#b8dbff';
  if(i%38===0)glow(b,f*w,y,M*(.067+.093*rand()),color,.059*alpha,.15);
  b.globalAlpha=rand()**1.5*alpha*.73;
  circle(b,f*w,y,(.23+rand()**4*.91)*spriteScale,color);
  if(i%13===0)dust.push([f,y,rand()*full,rand()*.95+.55,color]);
 }
 b.restore();
 // Pre-composite a few long, soft wisps, with warm rims where moonlight reaches them.
 const veil=document.createElement('canvas');
 veil.width=640;veil.height=96;
 const fog=veil.getContext('2d');
 for(let i=0;i<132;i++){
  const x=rand()*640,y=44+noise(x*.014)*22+rand()*19;
  const radius=11+rand()*96,opacity=Math.sin(pi*x/640)**1.5;
  glow(fog,x,y,radius,'#a18a86',.118*opacity,.22);
  glow(fog,x,y-7,radius,'#ffecbe',.11*opacity,.105);
 }
 function wisps(t,mx){
  c.save();
  const s=Math.sin(t*.165),center=X-R*(1.02+.46*s)+mx*7;
  c.globalAlpha=.46;
  c.drawImage(veil,center-1.77*R,Y+R*.075,3.54*R,R*.48);
  c.globalAlpha=.34;
  c.drawImage(veil,X+R*(.08+.49*Math.cos(t*.108)),Y-R*.38,2.06*R,.26*R);
  c.globalAlpha=.42;
  c.drawImage(veil,X-w*.4+w*.055*s,H-M*.103,w*.64,M*.099);
  c.restore();
 }
 function dustLight(t,power,mx,my){
  c.save();c.globalCompositeOperation='lighter';
  for(const [f,y,p,r,col] of dust){
   const phase=t*.42+p;
   const x=f*w+Math.sin(phase)*9+mx*9,py=y+Math.cos(phase*1.26)*5+my*7;
   if(Math.hypot(x-X,py-Y)<1.05*R)continue;
   const v=.5+.5*Math.cos(t*1.56+p+f*8);
   c.globalAlpha=(.2+v*.54)*Math.sin(f*pi/.875);
   if(v>.77){glow(c,x,py,r*6,col,.45);star(c,x,py,r*(1.23+power*.5),col)}
   else circle(c,x,py,r*.52,col);
  }
  c.restore();
 }
 function notes(t,power,mx,my){
  // During playback the original snippet and both masters use their own onsets.
  const seconds=a.currentTime||0;
  let times=null;
  if(!still&&!a.paused){
   if(active==='seed')times=positions;
   else if(active==='r3a'||active==='r3p'){
    const phrase=phrases.find(n=>seconds>=n[0][0]-.64&&seconds<=n[n.length-1][0]+2.32);
    if(phrase)times=phrase.map(n=>n[0]);
   }
  }
  const sweep=(t+.43)%12;
  const age=i=>times?seconds-times[i]:sweep-i*.51;
  const envelope=still?.76:times?fade((age(0)+.65)*1.7)*fade((2.32-age(points.length-1))*.85):fade(sweep*2.7)*fade((6.75-sweep)*.55);
  c.save();c.translate(mx*6,my*4);
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[x1,y1]=points[i];
   const travel=still?1:clamp(age(i-1)/Math.max(.09,age(i-1)-age(i)));
   const u=mix(x,x1,travel),v=mix(y,y1,travel);
   c.globalAlpha=.108+envelope*.53;
   drawLine(x,y,still?x1:u,still?y1:v,slim?.71:.86,'#ffe1a5');
   if(travel>0&&travel<1){
    c.globalAlpha=envelope*.87;glow(c,u,v,10,'#ffc975',.94);circle(c,u,v,1.37,'#fff8dc');
   }
  }
  for(let i=0;i<points.length;i++){
   const [x,y]=points[i],dt=age(i);
   const attack=still?0:fade((dt+.13)/.15)*Math.exp(-Math.max(0,dt)*3.8);
   const sustain=still?.72:fade(dt*6+.55)*envelope;
   const r=spriteScale*(2.62+.72*Math.sin(t*1.8+i*1.82)+sustain*2.75+attack*4.75+power*1.45);
   c.globalAlpha=clamp(.63+.29*sustain+attack);
   glow(c,x,y,5*r,'#ffc67a',.47);glow(c,x,y,2.44*r,'#ffe69a',.78);
   star(c,x,y,r,'#fff8db');circle(c,x,y,1.07+.54*attack,'#fff');
   if(attack>.05){
    c.globalAlpha=attack*.82;c.lineWidth=.77;
    const radius=(1-attack)*16+5;ellipse(c,x,y,radius,radius,0,'#fff2c7');
   }
  }
  c.restore();
 }
 // Small silhouettes glide across the moon, folding the outer primaries on upstrokes.
 const birds=[[0,0,1],[1.2,-.51,.81],[1.87,.29,.73],[2.84,-.22,.66],[3.76,.38,.52]];
 function flight(t){
  const u=((t+4.4)%25)/11.4;
  if(u>=1)return;
  const scale=slim?Math.min(.68,R/90):Math.min(1.35,R/118);
  const x=X+R*(2.07-5.04*u),y=Y+R*(.15-.56*u+.086*Math.sin(u*full));
  c.save();
  birds.forEach(([dx,dy,size],i)=>{
   const flap=t*(5.07+.28*i)+1.51*i;
   const beat=Math.sin(flap)*(.58+.42*Math.cos(.9*t+2.21*i));
   const px=x+R*(.255*dx+.042*Math.sin(t*.63+i));
   const py=y+R*(.411*dy+dx*.048+.024*Math.sin(t*1.55+i));
   const span=scale*size*(1.23-.43*u);
   c.save();c.translate(px,py);c.scale(span,span);c.rotate(.09*Math.cos(t+2*i)-.07);
   c.globalAlpha=fade(u*5)*fade((1-u)*4)*(.55+.29*fade((1.25-Math.hypot(px-X,py-Y)/R)*3));
   c.fillStyle='#182035';
   const bend=-1.4-2.15*beat,tip=1.14-6.2*beat,pin=1.6*Math.cos(flap-.5);
   c.beginPath();
   c.moveTo(-9,tip);c.quadraticCurveTo(-5.3,bend-3.57,-1.7,-1.78);
   c.lineTo(-.37,-.55);c.quadraticCurveTo(2,bend-3.8,4.7,bend-1.62);
   c.quadraticCurveTo(7.2,bend-.63,10,tip+pin);
   c.quadraticCurveTo(5.4,bend-2.38,3.3,bend+.4);
   c.lineTo(1.15,.59);c.lineTo(2.68,1.72);c.lineTo(-.34,.93);
   c.quadraticCurveTo(-2.42,.44,-3.29,-.61);c.lineTo(-2.22,-.84);
   c.quadraticCurveTo(-5.1,bend-1.75,-9,tip);c.fill();
   c.restore();
  });
  c.restore();
 }
 function meteor(x,y,endX,endY,u,size,bright){
  const head=1-(1-u)**1.36;
  const bend=(endX-x)*.081;
  const point=f=>[mix(x,endX,f)+Math.sin(f*pi)*bend,mix(y,endY,f)-Math.sin(f*pi)*size*4];
  const [px,py]=point(head);
  c.save();c.globalCompositeOperation='lighter';
  let qx=px,qy=py;
  for(let j=1;j<=23;j++){
   const v=j/23,[sx,sy]=point(Math.max(0,head*(1-v*.77)));
   c.globalAlpha=bright*(1-v)**2;
   drawLine(qx,qy,sx,sy,size*(1.49-v),j<8?'#ffeecc':'#ffa759');
   if(j%2===0)circle(c,sx+Math.sin(48*v)*size*2,sy+Math.cos(v*19+u*4)*size*3,size*.7,'#ffe599');
   qx=sx;qy=sy;
  }
  c.globalAlpha=clamp(bright);glow(c,px,py,11*size,'#ffb554',.74);
  star(c,px,py,size*3.05,'#ffedc9');c.restore();
 }
 function sky(t,power,mx,my){
  // Shift narrow bands of the actual reflected mountains and sky, leaving the shore fixed.
  if(!still){
   const height=back.height,start=Math.round(H*d);
   for(let y=start;y<height;){
    const v=(y-start)/(height-start);
    const line=Math.min(height-y,Math.max(1,Math.round((.9+v*2.5)*d)));
    const k=v*54+t*1.67;
    const dx=(.52*Math.sin(k*5.6)+.82*Math.sin(k+1.71*Math.cos(6*v))+.33*Math.cos(k*11.7))*(v*5+.35);
    c.drawImage(back,0,y,back.width,line,dx,y/d,w,line/d);
    y+=line;
   }
  }
  dustLight(t,power,mx,my);
  wisps(t,mx);notes(t,power,mx,my);
  flight(t);
  if(!still){
   const u=((t+12.1)%14.7)/1.64;
   if(u<1)meteor(w*.94,Y-R*.95,w*(slim?.56:.816),Y+R*.11,u,spriteScale*.91,.84*Math.sin(u*pi));
   const v=((t+.12)%18.7)/1.39;
   if(v<1)meteor(w*.18,h*.09,w*.337,h*.244,v,spriteScale,.85*Math.sin(v*pi));
  }
 }
 function ring(x,y,u,r,strength){
  if(u<0||u>=1)return;
  const radius=r*(1-(1-u)**1.86);
  const brightness=Math.sin(pi*Math.pow(u,.58))**1.6;
  c.save();
  for(let j=0;j<3;j++){
   const z=radius*(1-j*.177);
   c.lineWidth=(1.37-.27*j)*(1-.5*u);c.globalAlpha=brightness*strength*(1-.24*j);
   ellipse(c,x,y,z,z*.159,0,'#fff0c4',j*.82,j*.82+pi*1.63);
   c.globalAlpha*=.6;ellipse(c,x,y+.88,z,z*.159,0,'#bdeaff',j*.95,pi+j*1.56);
  }
  c.restore();
 }
 function water(t,power){
  const scale=Math.max(.64,Math.min(1.25,w/1270));
  const x=X+w*(slim?.043:.068)+Math.sin(t*.177)*(.021*w)+Math.sin(t*.37)*2;
  const y=H+(slim?.078:.092)*h+Math.cos(t*.9)*1.18;
  c.save();c.beginPath();c.rect(0,H,w,depth);c.clip();
  // The oar and the hanging lantern each leave a different trail in the water.
  for(let i=0;i<3;i++){
   const u=(t/5.3+i/3)%1;
   ring(x+25*scale-7*u,y+5*scale,u,60*scale,.47);
  }
  glow(c,x+17*scale,y+14*scale,16*scale,'#ffa33b',.31+power*.21,1.9);
  for(let i=0;i<21;i++){
   const f=i/21,len=scale*(1.7+f*13)*(.63+.36*Math.sin(7*i+t*1.4));
   const dx=scale*(Math.sin(t*1.5+i*2.87)*f*5);
   c.globalAlpha=(1-f)*(.68+.24*Math.sin(t*2.3+i*1.84));
   c.fillStyle='#ffc364';c.fillRect(x+17*scale+dx-len*.5,y+scale*(4+i*1.55),len,1.15*scale);
  }
  c.globalAlpha=1;
  for(let j=0;j<4;j++){
   const v=(j*.25+t*.12)%1;
   const px=X+Math.cos(j*2.49+t*.31)*R*(.31+v*.57),py=H+depth*(.044+v*.72);
   const k=Math.max(0,Math.sin(13*v+j))**4;
   c.globalAlpha=k*.84;
   glow(c,px,py,14,'#ffe194',.66);star(c,px,py,2.79+power,'#fff4d5');
  }
  for(let i=rings.length-1;i>=0;i--){
   const [px,py,start]=rings[i],u=(t-start)/3.32;
   if(u<0)continue;
   if(u>=1){rings.splice(i,1);continue}
   ring(px,py,u,Math.min(w*.203,114),.94);
   c.globalAlpha=Math.exp(-u*7);
   glow(c,px,py,33,'#ffbb5d',.91,.68);
   for(let j=0;j<13;j++){
    const f=clamp(u*4),radius=(.34+.57*Math.cos(j*8))*M*.063;
    star(c,px+radius*f,py-38*f*(1-f)*(1+.67*Math.sin(j*9)),2,'#ffecae');
   }
  }
  c.restore();
  return {x,y,scale};
 }
 function touch(x,y,t){
  const splash=y>=H,landingX=clamp(x/w+(splash?0:x<X?.106:-.105))*w;
  const landingY=splash?y:H+depth*(.235+(x/w)*.24);
  const travel=splash?0:.56+.66*(H-y)/H;
  if(!splash)falling.push([x,y,landingX,landingY,t,travel]);
  rings.push([landingX,landingY,t+travel]);
  if(falling.length>6)falling.shift();
  if(rings.length>9)rings.shift();
 }
 function foreground(t,power,mx,my){
  for(let i=falling.length-1;i>=0;i--){
   const [x,y,ex,ey,start,duration]=falling[i],u=(t-start)/duration;
   if(u>=1){falling.splice(i,1);continue}
   meteor(x,y,ex,ey,u,1.3*spriteScale,.93);
  }
  c.save();
  for(const [x,y,p,r] of glints){
   const px=x+mx*18+Math.cos(t*.35+p)*13;
   const py=y+my*8-M*.082*((t*.072+p)%1);
   const pulse=Math.sin(pi*((t*.072+p)%1))**2*(.36+.48*Math.sin(p*14+t*1.6)**2);
   c.globalAlpha=pulse;
   glow(c,px,py,r*6,'#ffbd51',.47);circle(c,px,py,r*.73,'#ffde91');
  }
  c.restore();
 }
 for(let j=0;j<(slim?14:39);j++){
  const x=w*(j%2?.79+rand()*.21:.09+.53*rand());
  glints.push([x,H+rand()*.095*h,rand(),rand()*1.96+.46]);
 }
 return {sky,water,foreground,touch};
}
