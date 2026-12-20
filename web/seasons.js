// One selector for both the connected and single-file editions.
function skinPicker(canvas,rebuild){
 const key='lucid.cover.v1',root=document.documentElement;
 const choices=all('#skins button'),url=new URL(location.href);
 const colors={original:'#091326',christmas:'#051d20',newyear:'#200d1b'};
 const valid=v=>choices.some(el=>el.dataset.scene===v);
 let saved,fade;
 try{saved=localStorage.getItem(key)}catch{}
 function apply(value){
  root.dataset.skin=value;
  document.querySelector('meta[name=theme-color]').content=colors[value];
  choices.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.scene===value)));
  const t=track[active];wave(t,(a.currentTime||0)/t.duration);Instrumental.redraw();
 }
 const requested=url.searchParams.get('skin');
 apply(valid(requested)?requested:valid(saved)?saved:'original');
 for(const button of choices)button.addEventListener('click',()=>{
  const next=button.dataset.scene;
  if(next===root.dataset.skin)return;
  // Only the illustration dissolves. Never crossfade the text or remount the audio.
  fade?.remove();
  if(!still&&canvas.animate){
   const old=canvas.cloneNode(false);
   old.removeAttribute('id');old.className='coverFade';old.getContext('2d').drawImage(canvas,0,0);
   canvas.after(old);fade=old;
   const animation=old.animate([{opacity:1},{opacity:0}],{duration:530,easing:'ease-out',fill:'forwards'});
   animation.onfinish=()=>old.remove();
  }
  root.classList.add('changing');apply(next);rebuild();
  void root.offsetWidth;root.classList.remove('changing');
  try{localStorage.setItem(key,next)}catch{}
  if(valid(requested)){
   const current=new URL(location.href);current.searchParams.set('skin',next);
   try{history.replaceState(history.state,'',current)}catch{}
  }
 });
 return {get current(){return root.dataset.skin}};
}

// Paint the static scenery once. The two editions share water, depth and star fields.
function seasonalCover(name,env){
 const {w,h,d,slim,ctx,b,back,rand,noise,pi,full,grad,glow,circle,star}=env;
 const ice=name==='christmas';
 const compact=slim||matchMedia('(max-aspect-ratio:1/1)').matches;
 const X=w*(slim?(ice?.662:.573):compact?.674:w<760?.782:.747),H=h*(compact?.815:.741);
 const action=document.querySelector('.act');
 // Offset coordinates are independent of the cover's scroll parallax.
 const clearance=action.offsetTop+action.offsetHeight+action.offsetParent.offsetTop;
 const top=compact?Math.max(h*.394,Math.min(h*.595,clearance+14)):h*.168;
 const unit=H-top;
 const stars=[],rays=[],cap=slim?98:210;
 const sky=ice?['#03151f','#07323e','#176069','#61a89a','#f3c18a']:['#0b071e','#28102f','#651e40','#cd4946','#ffab52'];
 b.fillStyle=grad(b,0,H,sky.map((color,i)=>[[0,.33,.63,.86,1][i],color]));
 b.fillRect(0,0,w,H+2);
 glow(b,X,H*.91,w*.48,ice?'#9ef7cf':'#fa6330',.64,.27);
 glow(b,w*.21,H*.56,w*.47,ice?'#18344b':'#24153e',.74,.5);
 function skyDust(){
  for(let i=0;i<Math.min(2600,w*1.8);i++){
   const x=rand()*w,y=rand()*H,r=.17+rand()**5*1.15;
   b.globalAlpha=(.27+rand()*.64)*(1-y/H*.63);
   circle(b,x,y,r,rand()>.4?'#fff8dc':ice?'#acffff':'#f9adbb');
   if(i<cap)stars.push([x,y,r,rand()*full]);
   if(i<17){glow(b,x,y,11,'#ffd597',.66);star(b,x,y,rand()*2+1.3,'#fffcde')}
  }
  b.globalAlpha=1;
 }
 function ridge(j,base,range,side,color,snow){
  const top=[];
  for(let x=0;x<=w+1;x++){
   let z=x/w,p=0;
   for(let k=0;k<8;k++)p+=noise((z*5+14*j+87)*2**k)*.565**k;
   top.push(H-unit*base-unit*side*Math.min(1,Math.abs(z-X/w)*3.4)**1.4+p*range*unit);
  }
  b.beginPath();b.moveTo(0,H+1);
  top.forEach((v,i)=>b.lineTo(i,v));b.lineTo(w+1,H+1);b.closePath();
  b.fillStyle=grad(b,Math.min(...top),H,[[0,color[0]],[1,color[1]]]);b.fill();
  if(snow){
   b.save();b.clip();
   for(let x=0;x<w;x++){
    const y=top[x],z=y-top[Math.max(0,x-9)],size=unit*(.03+.095*rand());
    b.globalAlpha=Math.min(.63,Math.max(.04,.22-z*.031))*rand();
    b.beginPath();b.moveTo(x-2,y);b.lineTo(x-size*.68,y+size);b.lineTo(x+2,y+1);
    b.fillStyle='#dbfeff';b.fill();
   }
   b.restore();
  }
  return top;
 }
 function lake(){
  // Compress the reflected shore and break it into offset bands.
  const depth=h-H;
  b.fillStyle=grad(b,H,h,ice?[[0,'#498783'],[.35,'#0e4348'],[1,'#03151d']]:
    [[0,'#c75549'],[.24,'#482037'],[.7,'#1c1028'],[1,'#0c0719']]);
  b.fillRect(0,H,w,depth);
  const mirror=document.createElement('canvas');
  mirror.width=back.width;mirror.height=Math.ceil(depth*d);
  const mc=mirror.getContext('2d');
  mc.translate(0,mirror.height);mc.scale(1,-1);
  mc.drawImage(back,0,Math.max(0,H-unit*.74)*d,back.width,unit*.74*d,0,0,mirror.width,mirror.height);
  b.save();b.globalAlpha=.67;
  for(let y=0;y<mirror.height;){
   const v=y/mirror.height,hh=1+Math.floor(rand()*(1+v*4)),off=(rand()-.5)*(1+v*35);
   b.drawImage(mirror,0,y,mirror.width,hh,off,H+y/d,w,hh/d+.38);y+=hh;
  }
  b.restore();
  b.fillStyle=grad(b,H,h,[[0,'#060d1b00'],[1,ice?'#01121ade':'#0b0315eb']]);b.fillRect(0,H,w,depth);
  for(let i=0;i<w*2.3;i++){
   let x=rand()*w,y=rand(),length=(.18+y)*rand()*w*.042;
   b.globalAlpha=rand()*.3;b.fillStyle=rand()<.6?'#061327':ice?'#a6ece2':'#ffae7c';
   b.fillRect(x,H+y*depth,length,.32+rand()*.85);
  }
  b.globalAlpha=1;
  for(let i=0;i<cap*3;i++){
   const v=rand()**1.65,lane=i%3===0?X:rand()*w;
   rays.push([lane+(rand()+rand()-1)*(.035+v*.09)*w,H+depth*v,rand()*full,(1+rand()*13)*(.2+v),v,i%3]);
  }
  const pixels=b.getImageData(0,0,back.width,back.height),arr=pixels.data;
  for(let i=0;i<arr.length;i+=4){
   const v=(rand()+rand()-1)*8;arr[i]+=v;arr[i+1]+=v;arr[i+2]+=v;
  }
  b.putImageData(pixels,0,0);
 }
 const env2={...env,X,H,top,unit,compact,skyDust,ridge};
 const scenery=ice?winterPines(env2):midnightCity(env2);
 lake();
 // Derive the player's miniature from the same scene, without shipping image assets.
 const sleeve=by('sleeve'),mini=sleeve.querySelector('canvas')||sleeve.appendChild(document.createElement('canvas'));
 mini.width=mini.height=112;
 const size=Math.min(unit*1.21,w),ox=Math.max(0,Math.min(w-size,X-size*.5));
 const crop=[ox*d,Math.max(0,top-.075*unit)*d,size*d,size*d,0,0,112,112];
 let needThumbnail=true;
 function paint(t,power,mx,my){
  ctx.save();
  for(const [x,y,r,p] of stars){
   ctx.globalAlpha=.38+.35*Math.sin(t*1.2+p);
   circle(ctx,x+mx*2,y+my*2,r*.97,'#fff6df');
  }
  for(const [x,y,p,length,v,lane] of rays){
   ctx.globalAlpha=(1-v*.6)*(.35+.33*Math.sin(t*(1.1+v)+p));
   ctx.fillStyle=!lane?'#ffd481':ice?'#b4e2e8':lane===1?'#fd9462':'#ffd3b5';
   ctx.fillRect(x+Math.sin(p+t)*3,y,length,.7+v*.56);
  }
  ctx.restore();
  ctx.save();scenery.paint(t,power,mx,my);ctx.restore();
  if(needThumbnail){mini.getContext('2d').drawImage(ctx.canvas,...crop);needThumbnail=false}
 }
 return {paint,touch:scenery.touch};
}
