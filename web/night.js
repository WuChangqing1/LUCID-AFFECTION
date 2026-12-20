// Original generative cover: dusk above the water, a waiting boat, one lantern.
(()=>{
const canvas=by('sky'),ctx=canvas.getContext('2d',{alpha:false}),back=document.createElement('canvas'),b=back.getContext('2d',{alpha:false}),pi=Math.PI,full=2*pi;
let w=0,h=0,d=1,X,Y,R,H,slim=false,stars=[],spark=[],ripples=[],fire=[],clouds=[],seed=84732,mouse=0,goal=0,mouseY=0,gy=0;
const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
const n=(k)=>{let x=Math.sin(k*133.81+1.2331)*43758.5453;return x-Math.floor(x)-.5};
const noise=x=>{let i=Math.floor(x),a=x-i;return n(i)+(n(i+1)-n(i))*a*a*(3-2*a)};
const noise2=(x,y)=>{let i=Math.floor(y),a=y-i;return (1-a)*noise(x+71*i)+a*noise(x+71*i+71)};
function grad(c,y,e,stops){let g=c.createLinearGradient(0,y,0,e);stops.forEach(([t,col])=>g.addColorStop(t,col));return g}
function glow(c,x,y,r,col,alpha=1,scale=1){
 c.save();c.translate(x,y);c.scale(1,scale);c.globalAlpha*=alpha;let g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
function circle(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,full);c.fillStyle=col;c.fill()}
function star(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.moveTo(x,y-r*1.5);c.quadraticCurveTo(x+.07*r,y-r*.1,x+r,y);c.quadraticCurveTo(x+r*.1,y+r*.07,x,y+r*1.5);c.quadraticCurveTo(x-r*.06,y+.06*r,x-r,y);c.quadraticCurveTo(x-r*.05,y-.1*r,x,y-r*1.5);c.fill()}
function ellipse(c,x,y,rx,ry,angle,col,st=0,en=full){
 c.strokeStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,angle,st,en);c.stroke()
}
let edition,sceneTime=0;
const selector=skinPicker(canvas,()=>{
 clearTimeout(resizeT);
 scenery();
 render(performance.now(),true);
});
function scenery(){
 seed=954431;w=canvas.clientWidth;h=canvas.clientHeight;d=Math.min(devicePixelRatio||1,1.7,2450/w);slim=w<641;
 canvas.width=back.width=Math.round(w*d);canvas.height=back.height=Math.round(h*d);
 [b,ctx].forEach(c=>c.setTransform(d,0,0,d,0,0));X=w*(slim?.744:.716);Y=h*(slim?.589:.383);H=h*(slim?.796:.712);R=Math.min(w*(slim?.126:.104),h*(slim?.092:.178));
 sceneTime=0;edition=null;
 if(selector.current!=='original'){
  edition=seasonalCover(selector.current,{w,h,d,slim,ctx,b,back,rand,noise,pi,full,grad,glow,circle,star,ellipse});
  return;
 }
 if(slim){
  const actions=$('.act'),bottom=actions.offsetParent.offsetTop+actions.offsetTop+actions.offsetHeight;
  if(bottom+R+13>Y){
   R=Math.max(22,Math.min(R,(h*.728-bottom-14)/2));
   Y=bottom+R+13;
  }
 }
 b.fillStyle=grad(b,0,H,[[0,'#060e23'],[.26,'#142344'],[.54,'#293f65'],[.76,'#657797'],[.9,'#bd9190'],[1,'#f6bb8a']]);b.fillRect(0,0,w,H+2);
 glow(b,X,H-h*.06,w*.51,'#ffab79',.63,.29);glow(b,X,Y,h*.55,'#fbb983',.34);
 // Broken cloud banks and a stream of scattered starlight.
 for(let i=0;i<145;i++){
  let x=rand()*w,y=(.68+rand()*.29)*H+(noise(x*.013)*h*.078);
  glow(b,x,y,w*(.02+rand()*.22),rand()<.54?'#f9cdac':'#6c84a7',rand()*.2,.005+rand()*.054)
 }
 for(let j=0;j<8000;j++){
  const x=rand()*w,y=H*(.58-.53*x/w)+noise(x/w*13)*.1*h+(rand()+rand()+rand()-1.5)*h*.225;
  if(y<0||y>H)continue;
  if(j<270){glow(b,x,y,(.02+rand()*.12)*w,'#a3badf',rand()*.033,.42);continue}
  b.globalAlpha=rand()**2.4*.47;b.fillStyle='#d8e3ff';b.fillRect(x,y,rand()*1.18,.9)
 }
 stars=[];for(let i=0;i<Math.min(1700,w*1.06);i++){
  const x=rand()*w,y=rand()**1.32*H,s=rand()**4*1.08+.25;
  b.globalAlpha=(1-y/H)*(.23+.77*rand());circle(b,x,y,s,rand()<.67?'#f5f0ee':'#bddcff');
  if(i<155&&Math.hypot(x-X,y-Y)>R*1.12)stars.push([x,y,s,rand()*full]);if(i<19&&y<H*.65){glow(b,x,y,7,'#bdd4fc',.58);star(b,x,y,2+rand()*2,'#fff3df')}
 }
 b.globalAlpha=1;
 // Hand built lunar surface and bright outer haze.
 glow(b,X,Y,3.6*R,'#efa269',.36);glow(b,X,Y,1.65*R,'#ffe0a2',.6);
 b.save();b.shadowColor='#ffd292';b.shadowBlur=R*.19;circle(b,X,Y,R,'#ffdfa8');b.restore();
 b.save();b.beginPath();b.arc(X,Y,R,0,full);b.clip();
 let face=b.createRadialGradient(X-R*.35,Y-R*.48,0,X,Y,R*1.14);
 face.addColorStop(0,'#fff8d2');face.addColorStop(.64,'#ffe3aa');face.addColorStop(1,'#f5bd8b');b.fillStyle=face;b.fillRect(X-R,Y-R,R*2,R*2);
 for(let i=0;i<15000;i++){
  const dx=2*rand()-1,dy=2*rand()-1,x=X+R*dx,y=Y+R*dy;
  if(dx*dx+dy*dy>.998)continue;
  const k=noise2(dx*3.6,dy*4)+.63*noise2(dx*11,dy*11)+.5*noise2(dx*28,dy*28)+.19*(dx+dy);
  b.globalAlpha=(.03+Math.abs(k)*.18)*rand();circle(b,x,y,R*(.003+rand()**3*.056),k>.15?'#a55538':'#ffffe4')
 }
 b.globalAlpha=1;b.lineWidth=.45;
 for(let r=R*.13;r<R;r+=2.8)ellipse(b,X,Y,r,r,0,'#e79f6e33',.1,pi*1.86);
 b.restore();b.lineWidth=.68;
 ellipse(b,X,Y,R*1.058,R*1.058,0,'#ffdfb575',-2.8,.84);ellipse(b,X,Y,R*1.29,R*1.29,0,'#fbd6ad55',-1.88,2.34);
 ellipse(b,X,Y,R*1.62,R*1.62,0,'#e7d0aa44',-3.15,-.6);
 for(const [k,a] of [[1.058,-2.8],[1.058,.84],[1.29,-1.88],[1.62,-.6]]){
  const x=X+k*R*Math.cos(a),y=Y+k*R*Math.sin(a);glow(b,x,y,8,'#fee2bb',.66);star(b,x,y,3,'#ffedcc')
 }
 // Height field ridges with layers of atmospheric perspective.
 let layers=[['#696e88','#b79794',.751,.138,.056],['#515e7c','#98909a',.81,.20,.076],['#3b4d6d','#65718a',.875,.212,.088],['#293e5c','#485d77',.923,.287,.085],['#182f4b','#2e465c',.982,.315,.09],['#0d1e35','#142940',1.087,.36,.065]];
 for(let j=0;j<layers.length;j++){
  let [col,mid,base,side,amp]=layers[j],top=[];
  for(let x=0;x<=w+1;x++){
   let z=x/w,u=(z-X/w)*(slim?.94:1.06),ridge=0;
   for(let k=0;k<9;k++){ridge+=noise(z*6.2*2**k+71*j+107)*Math.pow(.59,k)}
   let sides=Math.min(1,Math.abs(u)*(u<0?2.6:4.3));
   let pos=base-side*sides**1.38+amp*ridge*(.74+.46*sides)+.034*Math.sin(7*z+j*1.9);
   if(slim)pos=.872+(pos-.74)*.57;top.push(H*pos)
  }
  b.beginPath();b.moveTo(0,H+1);top.forEach((y,x)=>b.lineTo(x,y));b.lineTo(w+1,H+1);b.closePath();
  b.fillStyle=grad(b,H*(base-side-.04),H,[[0,col],[.75,col],[1,mid]]);b.fill();
  b.save();b.clip();
  for(let l=0;l<12;l++){const x=rand()*w,y=H*(.96+rand()*.08);glow(b,x,y,w*.26,'#edba99',.1,.09)}
  for(let f=0;f<w*1.9;f++){
   const x=rand()*w|0,y=top[x],height=rand()*h*.07;
   b.globalAlpha=rand()*.033;b.beginPath();b.moveTo(x,y);b.lineTo(x+height*.7,y+height);b.lineTo(x+2,y+height*.5);b.fillStyle='#fff0ce';b.fill()
  }
  b.restore();
  if(j>=3){
   for(let x=0;x<w;x+=.9+rand()*1.2){
    let y=top[Math.floor(x)]+1,len=(1+rand()**3*3)*(j-2)**1.25*(.55+Math.abs((x-X)/w));
    if(y>H)continue;b.fillStyle=col;b.beginPath();b.moveTo(x-len*.23,y+1);b.lineTo(x,y-len);b.lineTo(x+len*.21,y+1);b.fill()
   }
  }
  if(j<=3)glow(b,X,H*1.04,w*.37,'#ffcb9a',.25,.29)
 }
 // Distant amber windows.
 for(let j=0;j<70;j++){let x=w*(.4+rand()*.61),y=H-h*(.003+rand()*.017);if(Math.abs(x-X)<w*.08)continue;b.globalAlpha=rand()*.65;circle(b,x,y,rand()*.95+.32,'#ffdfad');glow(b,x,y,4,'#ffb05b',.8)}
 b.globalAlpha=1;
 b.fillStyle=grad(b,H,h,[[0,'#8795a4'],[.13,'#40546d'],[.42,'#213852'],[1,'#081729']]);b.fillRect(0,H,w,h-H);
 b.save();b.beginPath();b.rect(0,H,w,h-H);b.clip();b.translate(0,2*H);b.scale(1,-1);b.globalAlpha=.47;b.drawImage(back,0,0,w,h);b.restore();
 b.fillStyle=grad(b,H,h,[[0,'#0c1a3200'],[1,'#020d22c2']]);b.fillRect(0,H,w,h-H);
 glow(b,X,H,w*.26,'#ffc184',.68,.43);
 glow(b,X,H,w*.08,'#ffdc97',.78,1.9);
 for(let k=0;k<2600;k++){
  const v=rand(),x=w*rand(),y=H+v*(h-H);b.globalAlpha=rand()*.31*(1-v*.49);b.fillStyle=rand()<.52?'#061c38':'#89a5c8';
  b.fillRect(x,y,(rand()*w*.048+.002)*(v+.38),.4+rand()*.95)
 }
 b.globalAlpha=1;ripples=[];spark=[];
 for(let k=0;k<1000;k++){
  let v=rand()**2,x=X+(rand()+rand()+rand()-1.5)*(R*.82+v*w*.12);
  ripples.push([x,H+(h-H)*v,rand()*full,.22+rand()*.8,1+(1+rand()*11)*(.1+v*1.72),v]);
 }
 for(let k=0;k<175;k++)spark.push([rand()*w,H+rand()*(h-H),rand()*full,rand()*18]);
 clouds=[];for(let k=0;k<28;k++)clouds.push([rand()*w,H*(.79+.17*rand()),w*(.05+rand()*.17),rand()*full]);
 fire=[];for(let k=0;k<(slim?17:41);k++)fire.push([rand()*w,rand()*h,rand()*full,rand()*1.65+.4]);
 // Soft ink grain is static to avoid flashing in the sky.
 const pixels=b.getImageData(0,0,back.width,back.height),arr=pixels.data;
 for(let p=0;p<arr.length;p+=4){const v=(rand()+rand()-1)*9;arr[p]+=v;arr[p+1]+=v;arr[p+2]+=v}b.putImageData(pixels,0,0);
}
function boat(x,y,u,t){
 const c=ctx;c.save();c.translate(x,y);c.scale(u,u);c.rotate(.018*Math.sin(t*.9));
 c.fillStyle='#081424';c.strokeStyle='#0a1523';c.lineWidth=1.4;
 c.beginPath();c.moveTo(-36,-4);c.quadraticCurveTo(-10,1,38,-5);c.lineTo(30,1);c.quadraticCurveTo(0,5,-29,1);c.closePath();c.fill();
 c.beginPath();c.moveTo(-9,-1);c.quadraticCurveTo(-9,-18,-5,-17);c.quadraticCurveTo(-1,-19,1,-13);c.lineTo(6,-6);c.lineTo(10,-3);c.lineTo(9,0);c.fill();
 circle(c,-4,-19,3.25,'#091322');c.beginPath();c.moveTo(4,-7);c.lineTo(28,6);c.stroke();
 c.lineWidth=1;c.beginPath();c.moveTo(21,-3);c.lineTo(21,-14);c.lineTo(17,-14);c.lineTo(17,-11);c.stroke();
 glow(c,17,-10,14,'#ff9c3b',.6);circle(c,17,-10,1.8,'#ffebad');glow(c,17,4,6,'#ff971e',.9,1.5);c.restore()
}
let last=0,wasStill=false;
function draw(ts){
 requestAnimationFrame(draw);render(ts,false);
}
function render(ts,force){
 if(!force&&(document.hidden||scrollY>h+50||(still&&wasStill)||ts-last<(slim?48:33)))return;
 if(!still&&!wasStill&&!force)sceneTime+=Math.min(.1,(ts-last)/1000);
 wasStill=still;last=ts;
 const t=still?1:ts*.001;let power=0;
 if(!still&&!a.paused){const tr=track[active];power=(tr.wave[Math.min(209,Math.floor(a.currentTime/tr.duration*210))]||0)/100}
 mouse+=(goal-mouse)*.05;mouseY+=(gy-mouseY)*.05;
 ctx.globalAlpha=1;ctx.drawImage(back,0,0,w,h);
 if(edition){edition.paint(sceneTime,power,mouse,mouseY);return}
 for(const [x,y,s,p] of stars){ctx.globalAlpha=.46+.41*Math.sin(t*1.2+p);circle(ctx,x+mouse*3,y+mouseY*2,s*.84,'#fff3e3')}
 ctx.globalAlpha=1;
 for(let [x,y,r,p] of clouds)glow(ctx,x+Math.cos(t*.08+p)*w*.055,y,r,'#ffecd8',.078,.04);
 for(let [x,y,p,v,len,q] of ripples){
  ctx.globalAlpha=Math.min(1,(.53+.42*Math.cos(t*(1+v)+p))*v*(1.12-q*.38)*(.8+.3*power));
  ctx.fillStyle=q<.52?'#ffe7b8':'#f2c28b';ctx.fillRect(x+Math.sin(t*v+p)*(1+q*6)-len/2,y+Math.cos(t+p)*q*1.4,len*(.86+.25*Math.cos(p+t)),.65+q*.87)
 }
 for(let [x,y,p,z] of spark){ctx.globalAlpha=.18+.15*Math.cos(t*.87+p);ctx.fillStyle='#a4c4e0';ctx.fillRect(x+5*Math.sin(t+p),y,z,.8)}
 ctx.globalAlpha=1;
 boat(X+w*(slim?.043:.068)+Math.sin(t*.16)*4,H+(slim?.078:.092)*h+Math.cos(t*.9)*.8,Math.max(.64,Math.min(1.25,w/1270)),t);
 // Two subtle arcs animate across the moon like a phonograph.
 ctx.lineWidth=.95;
 for(let k=0;k<2;k++){let r=R*(1.19+k*.27),ang=(k?-.05:-2.3)+.23*Math.cos(t*.13+k)+mouse*.065;
  ellipse(ctx,X,Y,r,r,0,'#ffedc28c',ang-.36,ang+.025);
  let x=X+r*Math.cos(ang),y=Y+r*Math.sin(ang);glow(ctx,x,y,12,'#ffd08c',.57);star(ctx,x,y,2.7+power,'#fff8de')
 }
 let meteor=(t+2)%17;
 if(meteor<1.2){const s=meteor/1.2,mx=w*(.49+.135*s),my=h*(.1+.134*s);let lg=ctx.createLinearGradient(mx-w*.1,my-h*.1,mx,my);lg.addColorStop(0,'transparent');lg.addColorStop(1,'#feebca');ctx.globalAlpha=Math.sin(s*pi);ctx.strokeStyle=lg;ctx.beginPath();ctx.moveTo(mx-w*.1,my-h*.1);ctx.lineTo(mx,my);ctx.stroke();circle(ctx,mx,my,1,'#fff3d2')}
 for(const [x,y,p,r] of fire){ctx.globalAlpha=.12+.19*(1+Math.sin(p+t*.61))+power*.15;
  let px=x+Math.cos(p+t*.21)*23+mouse*14,py=y+Math.sin(t*.22+p)*18+mouseY*11;
  glow(ctx,px,py,5*r,'#efd19c',.3);circle(ctx,px,py,r*.8,'#ffdda7')
 }
 ctx.globalAlpha=1;
}
by('home').addEventListener('pointermove',e=>{if(!still){goal=e.clientX/w-.5;gy=e.clientY/h-.5}});
let resizeT;addEventListener('resize',()=>{clearTimeout(resizeT);resizeT=setTimeout(()=>{scenery();render(performance.now(),true)},190)});
by('home').addEventListener('click',e=>{
 if(still||!edition||e.target.closest('a,button,.sceneBar,.hero'))return;
 const r=canvas.getBoundingClientRect();
 edition.touch(e.clientX-r.left,e.clientY-r.top,sceneTime);
});
scenery();render(performance.now(),true);requestAnimationFrame(draw)
})();
