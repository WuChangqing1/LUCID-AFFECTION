// The clock over the riverside is a moving illustration, independent of system time.
function midnightCity(o){
 const {w,h,slim,H,top,unit:u,ctx:c,b,rand,noise,pi,full,glow,circle,star,ellipse,skyDust,ridge}=o;
 const X=slim?w*.573:o.X,Y=top+u*.384,R=Math.min(.328*u,w*(slim?.222:.174));
 const windows=[],embers=[];
 glow(b,w*.69,H*.75,w*.39,'#dc3e36',.52,.46);
 // Wisps of rose and violet haze behind the pyrotechnics.
 for(let k=0;k<128;k++){
  const x=rand()*w,y=H-u*(.24+.54*x/w+noise(14*x/w)*.28+(rand()-.5)*.26);
  glow(b,x,y,rand()*.15*w,k%2?'#9472d6':'#fc7c51',rand()*.105,.035+.24*rand());
 }
 skyDust();
 ridge(1,.26,.096,.093,['#6f2b4e','#da5642'],false);
 ridge(2,.18,.09,.14,['#532141','#a53d3b'],false);
 glow(b,X,H,w*.355,'#ffad4d',.47,.23);
 // Layered silhouettes with soft windows, antenna lights and gilded roof edges.
 function building(x,y,width,size,layer,spire){
  const front=['#8d3746','#52203a','#32152e','#150e23'][layer],side=['#70283c','#451832','#24132d','#100c1d'][layer];
  const z=y-size;
  b.fillStyle=front;b.fillRect(x,z,width,size);b.fillStyle=side;b.fillRect(x+width*.61,z,width*.4,size);
  b.fillStyle='#ffb5618a';b.fillRect(x,z,width,.85);
  const col=Math.max(2,Math.floor(width/(layer+2.1))),step=width/col;
  for(let i=0;i<col;i++){
   for(let j=z+step;j<y-1;j+=step*1.32){
    if(rand()>.31+layer*.033)continue;
    b.globalAlpha=rand()*.57+.2;b.fillStyle=rand()>.19?'#ffc268':'#ff8162';
    b.fillRect(x+i*step+.4,j,Math.max(.53,step*.45),Math.max(.67,step*.7));
   }
  }
  b.globalAlpha=1;
  if(spire){
   const px=x+width*.5,r=width*.5;
   for(let j=1;j<=4;j++){
    const a=r*(1-j*.17);
    b.fillStyle=side;b.fillRect(px-a,z-r*j*.45,2*a,.46*r+.7);
    b.fillStyle='#ffb458';b.fillRect(px-a,z-r*j*.45,2*a,.84);
   }
   b.fillRect(px-.54,z-r*3.16,1.08,r*1.9);
   b.fillRect(x+width*.13,z,width*.043,size);b.fillRect(x+width*.83,z,width*.045,size);
   glow(b,px,z-r*3.16,r*.8,'#ff9933',.82);circle(b,px,z-r*3.16,1,'#fff9d4');
   windows.push([px,z-r*3.16,rand()*full]);
  }
 }
 for(let j=0;j<4;j++){
  const y=H-u*(3-j)*.021;
  for(let x=-10;x<w;){
   const width=(.009+.041*rand())*u*(.65+j*.26);
   const edge=Math.min(1,Math.abs(x-X)/(.55*u));
   const size=u*(.065+rand()**1.45*.196)*(.83+edge*.57)*(1-j*.196);
   building(x,y,width,size,j,j>0&&edge>.43&&rand()<.16);
   x+=width+rand()*1.65;
  }
  if(j===1){
   building(X-.462*u,y,.056*u,.28*u,2,true);
   building(X+.375*u,y,.064*u,.317*u,2,true);
  }
  glow(b,X,H,w*.42,'#ff723c',.29,.105);
 }
 if(!slim){
  glow(b,w*.245,H-u*.41,w*.43,'#190f28',.74,.77);
  glow(b,w*.227,H-u*.091,w*.319,'#110c22',.72,.46);
 }
 // Illuminated suspension bridge across the far bank.
 const deck=H-u*.044;
 for(let k=-1;k<=1;k++){
  const A=X+(.53*k-.265)*u,B=A+u*.53;
  b.strokeStyle='#201029';b.lineWidth=Math.max(1.7,u*.009);
  b.beginPath();b.moveTo(A,deck);b.lineTo(B,deck);b.stroke();
  for(let j=0;j<44;j++){
   const f=j/44,x=A+f*(B-A),y=deck-u*(.014+(.5-f)**2*.36);
   b.fillStyle='#fe9e49';b.fillRect(x,y,(B-A)/44+.26,.88);
   if(j%2===0){
    b.fillStyle='#ffc27b75';b.fillRect(x,y,.56,deck-y);
    circle(b,x,deck,.83,'#ffcd8b');
   }
   if(j%3===0){glow(b,x,y,4,'#ff6a28',.8);circle(b,x,y,1.02,'#fff9ba')}
  }
  b.fillStyle='#26112a';b.fillRect(A-.009*u,deck-.12*u,.018*u,.164*u);
  b.fillStyle='#ffb959';b.fillRect(A-.009*u,deck-.119*u,.0025*u,.118*u);
  glow(b,A,deck-u*.12,9,'#ff781b',.9);star(b,A,deck-u*.12,2.8,'#fff3ab');
 }
 for(let j=0;j<w*.21;j++){
  const x=rand()*w,y=H-rand()*u*.016;
  glow(b,x,y,3+rand()*8,'#ff8431',.55);circle(b,x,y,rand()*1.15,'#ffe2a8');
  if(j%4===0)windows.push([x,y,rand()*full]);
 }
 // Raised gold bezel and a translucent star map. Work in dial-relative coordinates.
 glow(b,X,Y,2.04*R,'#ff882c',.48);glow(b,X,Y,1.28*R,'#ffb049',.75);
 b.save();b.translate(X,Y);b.scale(R,R);
 const metal=b.createLinearGradient(-1,-.8,.91,1);
 ['#b25927','#fff5c5','#ffca72','#a84418','#ffcb60','#fff9db','#ed8c39','#8b3c1a','#ffda80'].forEach((color,i)=>metal.addColorStop(i/8,color));
 function ring(r,color,weight,start=0,end=full){
  b.lineWidth=weight;ellipse(b,0,0,r,r,0,color,start,end);
 }
 const dial=b.createRadialGradient(-.22,-.22,0,0,0,1.03);
 dial.addColorStop(0,'#632136');dial.addColorStop(.65,'#38132d');dial.addColorStop(.89,'#220e24');dial.addColorStop(1,'#762c31');
 circle(b,0,0,1,dial);ring(1.017,metal,.033);ring(1.053,'#ffecb7',.005);ring(.978,'#ffda95',.008);
 ring(.87,'#ffd98796',.006);ring(.681,metal,.009);ring(.646,'#ffca72b0',.004);
 for(let j=0;j<180;j++){
  b.rotate(full/180);
  b.fillStyle=j%15?'#faca83':'#fff9c5';
  b.fillRect(-.003,.894+(j%15===0?-.04:j%3===0?-.005:.037),j%15?.006:.011,j%15===0?.104:j%3===0?.068:.022);
  if(j%3===0)circle(b,0,1.1,j%15?.005:.012,'#ffdb88');
  if(j%2===0){
   b.strokeStyle='#ffb56722';b.lineWidth=.0035;b.beginPath();b.moveTo(.01,.048);b.lineTo(0,.643);b.stroke();
  }
 }
 // Guilloche petals and the Roman hour chapter.
 for(let j=0;j<12;j++){
  b.save();b.rotate(j*full/12);
  b.lineWidth=.0035;ellipse(b,0,-.302,.166,.336,0,'#ffbf7450');
  b.fillStyle='#ffebb0';b.textAlign='center';b.textBaseline='middle';
  // Use normal point sizes even on browsers that clamp subpixel type.
  b.scale(.001,.001);b.font='124px "Palatino Linotype",Georgia,serif';
  b.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j],0,-765);
  star(b,0,-606,18,'#ffdb8b');b.restore();
 }
 for(let i=0;i<450;i++){
  const a=rand()*full,r=.62*Math.sqrt(rand());circle(b,r*Math.cos(a),r*Math.sin(a),.001+rand()**5*.006,'#ffdc948c');
 }
 for(let j=0;j<4;j++){
  b.rotate(pi*.5);
  ring(1.144,'#ffc05699',.004,.12,1.46);ring(1.17,'#ffd69370',.003,.24,1.33);
  star(b,0,-1.121,.064,'#fff4b7');
  glow(b,0,-1.121,.15,'#ffb635',.67);
 }
 b.restore();
 for(let j=0;j<(slim?82:185);j++)embers.push([rand()*w,rand()*h,.32+rand()**3*1.8,rand()*full]);
 function hands(t,power){
  c.save();c.translate(X,Y);c.scale(R,R);
  // A short approach to twelve, followed by a sweeping seconds hand.
  const left=Math.max(0,1-t/7.5)**1.4;
  const sweep=(t-7.5)*full/36;
  for(let i=0;i<3;i++){
   const elapsed=Math.max(0,sweep);
   const angle=[-.059*left+elapsed/720,-.76*left+elapsed/60,sweep][i],length=[.456,.693,.916][i],r=[.034,.024,.007][i];
   c.save();c.rotate(angle);c.fillStyle=i===2?'#ff9163':'#ffda86';
   c.shadowColor=i===2?'#ff7939':'#ffac44';c.shadowBlur=5;
   c.beginPath();c.moveTo(0,-length);c.lineTo(r,-length*.72);c.lineTo(.38*r,.15);
   c.lineTo(-.48*r,.15);c.lineTo(-r,-length*.72);c.fill();
   if(i<2){
    c.fillStyle='#fff9e2';c.beginPath();c.moveTo(0,-length);c.lineTo(-r,-length*.72);c.lineTo(0,.1);c.fill();
   }else circle(c,0,.172,.02,'#ff684f');
   c.restore();
  }
  circle(c,0,0,.064,'#ed993a');circle(c,0,0,.04,'#ffebaf');circle(c,0,0,.018,'#7b271a');
  for(let j=0;j<3;j++){
   const a=t*.117+j*full/3-.52,r=j===0?1.174:1.09;
   const x=Math.cos(a)*r,y=Math.sin(a)*r;
   glow(c,x,y,.23,'#ffa629',.87);star(c,x,y,.041+power*.023,'#fff6db');
   c.lineWidth=.005;ellipse(c,0,0,r,r,0,'#ffefc4ad',a-.37,a);
  }
  const pulse=Math.exp(-Math.abs(t-7.5)*1.68);
  glow(c,0,0,1.5,'#ffb14a',pulse*.47);
  c.restore();
 }
 const show=fireworkShow(o,X,Y,R);
 function paint(t,power,mx,my){
  show.paint(t,power,mx);
  hands(t,power);
  for(const [x,y,p] of windows){
   const a=.5+.5*Math.sin(t*1.43+p);
   if(a>.45)glow(c,x,y,6+power*3,'#ffa03c',a*.63);
  }
  for(const [x,y,r,p] of embers){
   const dx=x+Math.sin(t*.41+p)*14+mx*r*11,dy=(y-t*(7+r*6)+my*14+h*50)%h;
   c.globalAlpha=(.39+.31*Math.sin(p+t))*(dy>H?.43:1);
   if(r>1.2){glow(c,dx,dy,6*r,'#ff7426',.7);star(c,dx,dy,r*1.21,'#ffdb91')}
   else circle(c,dx,dy,r,'#ffe4b2');
  }
 }
 return {paint,touch:show.touch};
}
