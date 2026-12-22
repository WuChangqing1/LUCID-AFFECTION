'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),by=id=>document.getElementById(id);
const icons={play:'<path fill="currentColor" stroke="none" d="M5 4a1.45 1.45 0 012.25-1.2l13.2 8a1.43 1.43 0 010 2.44l-13.2 8A1.45 1.45 0 015 20Z"/>',pause:'<path d="M7.7 4.5v15M16.3 4.5v15" stroke-width="4"/>',next:'<path fill="currentColor" d="M5 5l11 7-11 7Z"/><path d="M19 5v14" stroke-width="2.6"/>',arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',list:'<path d="M3 5h18M3 12h10M3 19h8"/><path fill="currentColor" d="M16 12l6 3.6-6 3.6Z"/>',route:'<path d="M3 10V9q0-4 4-4h12m-3-3 3 3-3 3m5 6v1q0 4-4 4H5m3-3-3 3 3 3"/>',sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q6 7 0 14"/>',mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',search:'<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/>',down:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4"/>',heart:'<path d="M12 21 3 12Q-2 5 6 3q4-.4 6 4 2-4 6-4 8 2 3 9z"/>',x:'<path d="M5 5l14 14M19 5 5 19"/>',plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',motion:'<path d="m10 2 2.1 6.8L19 11l-6.9 2.2L10 20l-2.3-6.8L1 11l6.7-2.2ZM19 2v5m-2.5-2.5h5M20 16v6m-3-3h6"/>'};
icons.prev='<g transform="translate(24 0) scale(-1 1)">'+icons.next+'</g>';
function svg(n){return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[n]}</svg>`}
all('i[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
const {tracks:T,chapters:C,studies:S,groups:G}=DB,ids=T.map(t=>t.id),track=Object.fromEntries(T.map(t=>[t.id,t])),chap=Object.fromEntries(C.map(c=>[c.id,c])),takes=Object.keys(S);
const route='seed replay v01A v01B v01C v02 v03 v09band v1back v2back v3back v4A v4B v4C v4Fusion v41Fusion v41B v42main v5A v5B phrase n1 n2 n3 n4 n5 r4g r5g r3a'.split(' ');
const a=by('audio'),dlg=by('drawer'),num=n=>('0'+n).slice(-2),time=t=>Math.floor(t/60)+':'+num(Math.floor(t%60)),esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let active='r3a',selected='n1',mode='single',serial=0,toastT=0,filt='全部',lastTrack='',currentLine=-2,previousNote=null,fragEnd=0;
let still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function motion(){
 document.documentElement.classList.toggle('still',still);
 for(const button of [by('motion'),by('mobileMotion')]){
  button.innerHTML=svg('motion');button.style.opacity=still?.6:1;
  button.setAttribute('aria-label',button.title=still?'开启动效':'暂停画面动效');
 }
}
motion();by('motion').onclick=()=>{still=!still;motion()};
by('mobileMotion').onclick=by('motion').onclick;
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{still=e.matches;motion()});
function tip(s){by('toast').textContent=s;by('toast').classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>by('toast').classList.remove('show'),3000)}
function mini(t){return `<svg class="miniwave" aria-hidden="true" viewBox="0 0 210 31" preserveAspectRatio="none" stroke="currentColor" stroke-width="1.5"><path d="${t.wave.map((y,i)=>i%3?'':`M${i} ${15.5-y*.14}v${y*.28}`).join('')}"/></svg>`}
// Only style human-readable strings. Keep the manuscript, file exports,
// note positions, version numbers and chord symbols intact.
function typeset(text){
 return text.replace(/[“”‘’「」《》]/g,'')
  .replace(/[ 　]*·[ 　]*|[ 　]+\/[ 　]+/g,'　')
  .replace(/[，、；：]/g,' ')
  .replace(/[。？！…]+/g,'　').trim()
}
function prose(text){
 return text.split(/[。？！]+/).filter(Boolean).map(sentence=>{
  const line=esc(sentence).replace(/《([^》]+)》/g,'<cite>$1</cite>')
   .replace(/[“「]([^”」]+)[”」]/g,'<em>$1</em>');
  return typeset(line)
 }).join('<br>')
}
const searchKey=text=>typeset(text).toLowerCase().replace(/\s/g,'');
function row(id,lib=false){
 const t=track[id],sub=id==='seed'?'':t.guide?'AI 歌声合成　'+t.guide:t.hint;
 return `<button class="record" data-audio="${id}" aria-label="播放 ${typeset(chap[t.c].v)} ${typeset(t.title)}"><span class="play">${svg('play')}</span><span class="rname"><b>${esc(typeset(t.title))}</b>${sub?`<small class="${t.guide?'ai':''}">${esc(typeset(sub))}</small>`:''}</span>${!lib?mini(t):''}<span class="kind">${t.bpm?t.bpm+' BPM':t.kind}</span><time>${time(Math.round(t.duration))}</time></button>`
}
function mark(id){return track[id].marks.map(([sec,label],k)=>`<button data-mark="${id}" data-start="${sec}" title="${time(sec)}　${typeset(label)}">${esc(typeset(label))}</button>`).join('')}
// The timeline and the credits read the same opening. Preserve authored line
// breaks and emphasis, leaving the manuscript and timed lyrics untouched.
function opening(c,heading='h4'){
 const label=title=>'<'+heading+' class="three">'+esc(title)+'</'+heading+'>';
 const format=line=>prose(line).replace(/\*([^*]+)\*/g,'<em>$1</em>');
 const paragraphs=(text,thought=false)=>text.split('\n\n').map(stanza=>{
  const lines=stanza.split('\n').map(line=>{
   // Only marked thoughts have two parts. Leave ordinary spaces in the prose.
   const pair=thought && line.match(/^(\S+) (.*\*[^*]+\*.*)$/);
   const content=pair
    ? '<span class="thought-subject">'+prose(pair[1])+'</span> <span class="thought-end">'+format(pair[2])+'</span>'
    : format(line);
   return '<span class="opening-line">'+content+'</span>'
  });
  return '<p>'+lines.join('\n')+'</p>'
 }).join('');
 const dedication=(c.dedication||[]).map(line=>'<span>'+esc(line)+'</span>').join('');
 return label(c.lead)+paragraphs(c.body)
  +label('想法')+paragraphs(c.thought,true)
  +(c.quote?'<blockquote>'+prose(c.quote)+'</blockquote>':'')
  +label('动机')+(c.motifIntro?paragraphs(c.motifIntro):'')
  +'<div class="melody">'+DB.labels.notation0+'</div>'+paragraphs(c.change)
  +(dedication?'<div class="dedication">'+dedication+'</div>':'')
}
const creditOpening=$('#credits [data-opening]');
if(creditOpening)creditOpening.innerHTML=opening(chap.seed,'h3');
function article(c,i){
 let rest=T.filter(x=>x.c===c.id&&!c.main.includes(x.id)),extra=rest.length;
 const part=c.id==='phrase'?'<div class="melody">'+DB.labels.notation1.replace(/[ 　]*·[ 　]*/g,'　')+'</div>':'';
 return `<article id="c-${c.id}" class="appear" data-group="${c.group}"><div class="stamp"><b>${typeset(c.v)}</b><span>${num(i+1)}</span><time>2026年12月${c.day}日</time></div>
 <h3>${prose(c.title)}</h3>
 ${c.id==='seed'?opening(c):`<h4>${prose(c.lead)}</h4><p>${prose(c.body)}</p>${c.quote?`<blockquote><small>随记</small>${prose(c.quote)}</blockquote>`:''}${part}<p>${prose(c.change)}</p>`}
 <div class="records">${c.main.map(id=>row(id)).join('')}<div class="more" id="more-${c.id}" hidden>${rest.map(t=>row(t.id)).join('')}</div></div>
 <div class="marks" id="marks-${c.id}">${mark(c.main[0])}</div>
 <div class="rowfoot">${extra?`<button class="minor open" data-more="${c.id}" data-total="${extra}" aria-expanded="false">${svg('plus')}另有 ${extra} 条录音</button>`:''}${['v42','v5','phrase','v41'].includes(c.id)?`<button class="minor" data-compare="${c.id}">${svg('route')}同位置切换对比</button>`:''}</div>
 </article>`
}
by('entries').innerHTML=C.slice(0,-3).map(article).join('');
by('navlist').innerHTML=[...G,'副歌第二稿'].map((g,i)=>`<a href="${i==6?'#r02':i==5?'#studio':'#c-'+C.find(c=>c.group===i).id}"><b>${num(i+1)}</b>${g}</a>`).join('');
$('.signal').innerHTML=track.seed.wave.slice(61,165).filter((_,i)=>i%2===0).map((v,i)=>`<span style="--x:${i};height:${Math.max(v/2.1,4)}px"></span>`).join('');
function more(c,expand){
 let b=$('[data-more="'+c+'"]');if(!b)return;
 by('more-'+c).hidden=!expand;b.setAttribute('aria-expanded',String(expand));b.innerHTML=svg(expand?'minus':'plus')+(expand?'收起其他录音':'另有 '+b.dataset.total+' 条录音')
}
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');observer.unobserve(e.target)}}),{rootMargin:'100px 0px'});
all('.appear').forEach(el=>observer.observe(el));
// Wait until a line clears the fixed player before revealing it.
const dedicationObserver=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
  e.target.classList.add('shown');
  dedicationObserver.unobserve(e.target)
 }
},{rootMargin:'0px 0px -120px',threshold:.4});
all('#c-seed .dedication span').forEach(line=>dedicationObserver.observe(line));
const chapters=all('article'),rail=all('.navlist a'),navs=all('nav a');let rafScroll=0;
function scrollUpdate(){
 rafScroll=0;const y=scrollY,h=innerHeight;by('topbar').classList.toggle('fill',y>30);by('progress').style.transform='scaleX('+Math.max(0,y/Math.max(1,document.documentElement.scrollHeight-h))+')';
 let studio=by('studio').getBoundingClientRect().top<h*.42,nav=by('story').getBoundingClientRect().top<h*.5?2:by('r03').getBoundingClientRect().top<h*.55?1:0;
 navs.forEach((el,i)=>el.classList.toggle('on',i===nav));let g=0;chapters.forEach(c=>{if(c.getBoundingClientRect().top<h*.41)g=+c.dataset.group});
 rail.forEach((el,i)=>el.classList.toggle('now',i===(studio?(by('r02').getBoundingClientRect().top<h*.42?6:5):g)));
 if(y<h) $('.hero').style.transform='translateY('+(still?0:y*.19)+'px)'
}
addEventListener('scroll',()=>{if(!rafScroll)rafScroll=requestAnimationFrame(scrollUpdate)},{passive:true});scrollUpdate();
function panel(which,title){['collection','paper','credits','changes'].forEach(s=>by(s).hidden=s!==which);by('dlgTitle').textContent=title;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
by('close').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left)dlg.close()};
by('homeLyrics').onclick=()=>{
 const lines=typeset(DB.lyrics).split('\n');
 by('poem').textContent=lines.map((line,i)=>i && i%4===0 ? '\n'+line : line).join('\n');
 panel('paper','歌词')
};
by('about').onclick=()=>panel('credits','关于这份手记');
by('ver').innerHTML='<option value="">所有版本</option>'+C.map(c=>`<option value="${c.id}">${typeset(c.v)}</option>`).join('');
const options={'全部':()=>true,'R03 器乐':t=>t.c==='r03','纯伴奏':t=>t.kind==='伴奏','钢琴与旋律':t=>['钢琴','旋律','新作'].includes(t.kind),'历史人声':t=>!!t.guide,'R01':t=>t.c==='new','第二稿':t=>t.c==='r02'};
function list(){
 const val=searchKey(by('query').value),ver=by('ver').value;
 const res=T.filter(t=>{const c=chap[t.c];return (!ver||t.c===ver)&&options[filt](t)&&searchKey([t.title,c.v,c.title,t.guide,t.hint,t.kind,t.bpm,t.id].join(' ')).includes(val)});
 by('filters').innerHTML=Object.keys(options).map(o=>`<button data-filter="${o}" class="${o===filt?'chosen':''}">${o}</button>`).join('');
 by('results').textContent=res.length?'共 '+res.length+' 条录音　约 '+Math.round(res.reduce((n,t)=>n+t.duration,0)/60)+' 分钟　点曲目即可播放':'没有找到录音　试试其他版本或关键词';
 by('songs').innerHTML=C.map(c=>{const ts=res.filter(t=>t.c===c.id);return ts.length?`<h4>${typeset(c.v)}　${prose(c.title)}</h4>${ts.map(t=>row(t.id,true)).join('')}`:''}).join('');
 paint()
}
function library(focus){by('query').value='';by('ver').value='';filt='全部';list();panel('collection','全部曲目');if(focus)$('#songs .active')?.scrollIntoView({block:'center',behavior:'instant'})}
by('library').onclick=()=>library(false);by('queue').onclick=()=>library(true);by('query').oninput=by('ver').onchange=list;


const cache=new Map();
function decode(s,mime){const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));return URL.createObjectURL(new Blob([bytes],{type:mime}))}
async function url(t){
 if(!inline)return t.url;
 if(!by('mp3-'+t.id)&&document.readyState==='loading'){tip('正在读入内嵌音频');await new Promise(ok=>addEventListener('DOMContentLoaded',ok,{once:true}))}
 if(!cache.has(t.id)){
  if(cache.size>3){const first=cache.keys().next().value;URL.revokeObjectURL(cache.get(first));cache.delete(first)}
  cache.set(t.id,decode(by('mp3-'+t.id).textContent,'audio/mpeg'))
 }
 return cache.get(t.id)
}
let tourIndex=-1,advance=false;
function setMode(next){mode=next;if(mode!=='line')tourIndex=-1;
 all('[data-tour]').forEach(btn=>{btn.classList.toggle('on',+btn.dataset.tour===tourIndex);btn.setAttribute('aria-pressed',String(+btn.dataset.tour===tourIndex))});by('loop').classList.toggle('on',mode!=='single');by('loop').title=mode==='single'?'单曲播放　点击开启沿途连听':mode==='line'?'同句连听中　点击停止连听':mode==='route'?'沿途连听中　点击停止连听':'五版连听中　点击停止连听';by('loop').setAttribute('aria-pressed',String(mode!=='single'));by('allnew').innerHTML=svg(mode==='studies'?'pause':'play')+(mode==='studies'?'退出连听':'连听五版')}
function paint(){Instrumental.sync();Revision.sync();
 const playing=!a.paused&&!a.ended;let t=track[active],c=chap[t.c];
 document.body.classList.toggle('playing',playing);
 by('toggle').innerHTML=svg(playing?'pause':'play');by('toggle').setAttribute('aria-label',playing?'暂停':'播放');
 all('.record').forEach(el=>{
  const yes=el.dataset.audio===active,was=el.classList.contains('active');if(!yes&&!was)return;
  el.classList.toggle('active',yes);el.setAttribute('aria-pressed',String(yes&&playing));el.querySelector('.play').innerHTML=svg(playing&&yes?'pause':'play')
 });
 all('.take').forEach(el=>{el.classList.toggle('on',el.dataset.study===selected);el.querySelector('svg').outerHTML=svg(el.dataset.study===active&&playing?'pause':'play')});
 by('nowtitle').textContent=typeset(t.title);
 const credit=t.guide?'AI 歌声合成　'+t.guide:t.bpm?t.bpm+' BPM　'+(t.c==='new'?S[t.id].tag:t.kind):t.kind;
 const sub=by('nowcredit');
 sub.hidden=active==='seed';
 sub.textContent=sub.hidden?'':typeset(c.v+'　'+credit);
 by('playingInfo').title=[by('nowtitle').textContent,sub.textContent,'点击返回创作记录'].filter(Boolean).join('　');
 by('sleeve').style.filter='hue-rotate('+(c.group*8-13)+'deg)';
 by('duration').textContent=time(Math.round(t.duration));by('start').innerHTML=svg(playing&&mode==='route'?'pause':'play')+(playing&&mode==='route'?'暂停连听':'从五个音听起');
 if(lastTrack!==active){
  const holder=by('marks-'+t.c);if(holder)holder.innerHTML=mark(t.id);
  lastTrack=active;previousNote=null;currentLine=-2;
  if(!takes.includes(active))clearLyrics()
 }
 tick(true)
}
function entryPoint(id){const t=track[id];return (t.kind==='干声'||t.kind==='旋律')?({v02:19.9,v09:19.9,v1:19.9,v2:15.25,v3:17.05}[t.c]||0):0}
async function play(id,at=0,force=true,end=0,lineTour=false){
 if(mode==='line'&&!lineTour)setMode('single');
 if(!id||!track[id])return;
 const seq=++serial,t=track[id];fragEnd=end;
 if(!force&&active===id&&a.src){if(a.paused){if(a.ended)a.currentTime=entryPoint(id);a.play().catch(failure)}else a.pause();return}
 if(mode==='studies'&&t.c!=='new'||mode==='route'&&!route.includes(id))setMode('single');
 try{
  const src=await url(t);if(seq!==serial)return;
  if(active!==id||!a.src){
   a.pause();active=id;
   if(t.c==='new')selectTake(id);
   a.src=src
  }
  a.currentTime=Math.max(0,Math.min(at,t.duration-.1));paint();await a.play()
 }catch(e){if(seq===serial)failure(e)}
}
function failure(err){if(err.name!=='AbortError'){console.error(err);tip(inline?'请用 Chrome 或 Edge 打开完整的 HTML 文件后点播放':'请解压完整文件夹　确认 media 与 index.html 在一起')}}
function toggle(){if(mode==='line'){if(a.paused)a.play().catch(failure);else a.pause();return}play(active,0,false)}
function step(dir,auto=false){
 if(mode==='line'){lineClip((takes.indexOf(active)+dir+takes.length)%takes.length);return}
 let path=mode==='studies'?takes:mode==='route'?route:ids.filter(id=>!!track[active].guide||!track[id].guide),i=path.indexOf(active)+dir;
 if(auto&&i>=path.length){setMode('single');paint();tip('已听完这一组');return}
 let id=path[(i+path.length)%path.length];play(id,entryPoint(id))
}
a.onplay=a.onpause=a.onloadedmetadata=()=>paint();a.onended=()=>{paint();if(mode!=='single')step(1,true)};
a.ontimeupdate=()=>tick(true);a.volume=.86;
by('toggle').onclick=toggle;by('prev').onclick=()=>step(-1);by('next').onclick=()=>step(1);
by('start').onclick=()=>{if(mode==='route'){toggle();return}setMode('route');play('seed');tip('沿途连听已开启　自动跳过历史人声')};
by('allnew').onclick=()=>{if(mode==='studies'){setMode('single');a.pause();return}setMode('studies');play('n1')};
by('loop').onclick=()=>{if(mode==='line'){fragEnd=0;setMode('single');a.pause();return}setMode(mode==='single'?'route':'single');if(mode==='route'&&!route.includes(active)){setMode('single');tip('请从序章或任一代表伴奏开始连听');return}tip(mode==='single'?'已关闭连听':'沿途连听已开启　跳过历史人声');paint()};
by('playingInfo').onclick=()=>{const c=track[active].c;if(c==='r03'){by('r03').scrollIntoView()}else if(c==='r02'){by('r02').scrollIntoView()}else if(c==='new'){selectTake(active);by('studio').scrollIntoView()}else{if(!chap[c].main.includes(active))more(c,true);by('c-'+c).scrollIntoView()}};
function volstate(){const mute=a.muted||!a.volume;by('mute').innerHTML=svg(mute?'mute':'sound');by('mute').setAttribute('aria-label',mute?'取消静音':'静音');by('volume').value=mute?0:a.volume}
by('volume').oninput=e=>{a.muted=false;a.volume=+e.target.value;volstate()};by('mute').onclick=()=>{a.muted=!a.muted;if(!a.volume){a.volume=.75;a.muted=false}volstate()};volstate();
function seek(t){if(mode==='line')setMode('single');fragEnd=0;if(!a.src){play(active,t);return}a.currentTime=Math.max(0,Math.min(track[active].duration-.03,t));tick(true)}
by('seek').oninput=e=>seek(track[active].duration*+e.target.value/10000);
by('wave').onpointermove=e=>{const r=by('wave').getBoundingClientRect(),f=(e.clientX-r.left)/r.width;by('hoverTime').textContent=time(Math.max(0,f)*track[active].duration);by('hoverTime').style.left=f*100+'%'};
addEventListener('keydown',e=>{if(dlg.open||e.ctrlKey||e.altKey||e.metaKey||/input|button|textarea|select|a/i.test(e.target.localName))return;if(e.code==='Space'){e.preventDefault();toggle()}if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(a.currentTime+(e.key==='ArrowLeft'?-5:5))}});
function wave(t,progress){
 const canvas=by('waveform'),w=Math.max(1,canvas.clientWidth),h=canvas.clientHeight,f=Math.min(2,devicePixelRatio||1),ctx=canvas.getContext('2d');
 if(canvas.width!==Math.round(w*f)||canvas.height!==Math.round(h*f)){canvas.width=Math.round(w*f);canvas.height=Math.round(h*f)}
 ctx.setTransform(f,0,0,f,0,0);ctx.clearRect(0,0,w,h);let bars=Math.min(t.wave.length,Math.floor(w/3.8));
 const skin=document.documentElement.dataset.skin;
 const tones=skin==='christmas'?['#ffda95','#67998d']:skin==='newyear'?['#ffc877','#a47686']:['#f5c78d','#66768e'];
 for(let j=0;j<bars;j++){let x=j*w/bars,y=Math.max(2,(h-6)*t.wave[Math.floor(j*t.wave.length/bars)]/100);ctx.fillStyle=tones[j/bars<=progress?0:1];ctx.fillRect(x,(h-y)/2,Math.max(1.5,w/bars*.5),y)}
}
const positions=DB.labels.positions;let slot=-2,curMark='';
function tick(force=false){
 const t=track[active],point=a.currentTime||0,p=Math.min(1,point/t.duration);
 if(fragEnd&&point>=fragEnd&&!advance){
  fragEnd=0;a.pause();
  if(mode==='line'){
   let next=takes.indexOf(active)+1;
   if(next<takes.length){advance=true;const saved=serial;setTimeout(()=>{advance=false;if(saved===serial&&mode==='line')lineClip(next)},340)}
   else{setMode('single');tip('这一句的五版都听完了')}
  }
 }
 if(force){by('current').textContent=time(point+.001);by('seek').value=10000*p;by('seek').setAttribute('aria-valuetext',time(point)+' 共 '+time(t.duration));wave(t,p)}
 const ix=active==='seed'&&point<5.9?positions.filter(v=>v<=point).length-1:-1;
 if(ix!==slot){slot=ix;all('.seedplot span,.seedplot circle').forEach((el,k)=>el.classList.toggle('lit',k%5===ix))}
 const m=t.marks.filter(([sec])=>point>=sec).length-1;
 if(curMark!==active+m){curMark=active+m;all('.marks button.on').forEach(el=>el.classList.remove('on'));if(m>=0)all('[data-mark="'+active+'"]')[m]?.classList.add('on')}
 if(selected===active)lyricsTick(point,p);Revision.tick(point);Instrumental.tick(point)
}
let lastFrame=0;function sync(n){if(!a.paused&&!document.hidden&&n-lastFrame>32){tick(n-lastFrame>160);lastFrame=n}requestAnimationFrame(sync)}
requestAnimationFrame(sync);addEventListener('resize',()=>{scrollUpdate();tick(true)});
const pairs={v42:['v42old','v42new'],v41:['v4Fusion','v41Fusion'],v5:['v5A','v5B'],phrase:['v5A','phrase']};
function compare(c){
 let [x,y]=pairs[c];if(c==='v41'&&/B/.test(active)){x='v4B';y='v41B'}
 let id=active===x?y:x;let t=active===x||active===y?a.currentTime:0;if(c==='v42'&&active==='v42main')t=a.currentTime;
 let timeAt=t>=track[id].duration-.6?0:t;setMode('single');play(id,timeAt);tip('对比试听　'+typeset(chap[track[id].c].v+'　'+track[id].title)+'　'+time(timeAt))
}
by('takes').innerHTML=takes.map((id,i)=>`<button class="take" data-study="${id}" aria-label="试听 ${S[id].name}"><span class="num">${num(i+1)}</span><span><b>${S[id].name}</b><small>${S[id].tag}<span>　${time(Math.round(track[id].duration))}</span></small></span>${svg('play')}</button>`).join('');
function clearLyrics(){by('needle').style.left=0;currentLine=-2;previousNote=null;all('#studioLyric .sung,#studioLyric .this,#studioLyric .voice,#notegrid .hit').forEach(el=>el.classList.remove('this','sung','voice','hit'))}
function selectTake(id){
 selected=id;const s=S[id];currentLine=-2;previousNote=null;
 by('stLabel').textContent=s.key+'　'+s.bpm+' BPM　'+time(Math.round(track[id].duration));
 by('takeTitle').textContent=num(+id[1])+'　'+s.name;by('takeMemo').textContent=typeset(s.memo);
 by('studioLyric').innerHTML=s.lines.map((l,k)=>{let j=0;return `<button data-line="${k}" title="从这一句播放">${[...typeset(l)].map(ch=>{if(!/[\u4e00-\u9fff]/.test(ch))return ch;const mo=s.events.some(x=>x.motif&&x.line===k&&x.index===j);return `<span data-ch="${k}-${j++}" class="${mo?'theme':''}">${ch}</span>`}).join('')}</button>`}).join('');
 by('notegrid').innerHTML=s.events.map((e,k)=>`<rect x="${e.start*620/track[id].duration}" y="${12+(62-e.midi)*4.7}" rx="2.8" width="${Math.max(3,(e.end-e.start)*620/track[id].duration-1)}" height="6" class="${e.motif?'light':''}"/>`).join('');
 by('needle').style.left='0%';
}
function lyricsTick(point,p){
 let ev=S[selected].events,i=ev.findIndex(e=>e.start<=point&&point<e.end);
 by('needle').style.left=(100*p)+'%';if(i===previousNote)return;previousNote=i;
 const e=ev[i];all('#notegrid rect').forEach((el,k)=>el.classList.toggle('hit',k===i));
 const k=e?.line??-1,j=e?.index??-1;
 all('#studioLyric button').forEach((line,n)=>{line.classList.toggle('this',n===k);line.querySelectorAll('span').forEach((el,ix)=>{el.classList.toggle('voice',n===k&&ix===j);el.classList.toggle('sung',n===k&&ix<j)})});currentLine=k
}
by('roll').onclick=e=>{const b=by('roll').getBoundingClientRect();play(selected,track[selected].duration*(e.clientX-b.left)/b.width)};
by('jumpMotif').onclick=()=>{const m=S[selected].events.filter(e=>e.motif);setMode('single');play(selected,Math.max(0,m[0].start-1.45),true,m.at(-1).end+1.3)};
function lineClip(pos){
 const id=takes[pos],ev=S[id].events,items=ev.filter(e=>tourIndex===4?e.motif:e.line===tourIndex);
 let start=Math.max(0,items[0].start-(tourIndex===4?1:.29)),end=Math.min(track[id].duration-.07,items.at(-1).end+(tourIndex===4?1.14:.22));
 if(tourIndex<4){
  let next=ev[ev.indexOf(items.at(-1))+1];if(next)end=Math.min(end,next.start-.045)
 }
 play(id,start,true,end,true);
}
by('tourbuttons').onclick=e=>{
 const button=e.target.closest('[data-tour]');if(!button)return;
 const id=+button.dataset.tour;
 if(tourIndex===id){setMode('single');fragEnd=0;a.pause();return}
 tourIndex=id;setMode('line');lineClip(0);
 const box=$('.bench');box.scrollIntoView({block:'start'})
};
function saveFile(name,url){const anchor=document.createElement('a');anchor.href=url;anchor.download=name;document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),15000)}
by('pdf').onclick=()=>saveFile(DB.labels.title+' · '+S[selected].name+'.pdf',decode(DB.scores[selected],'application/pdf'));
let fav=new Set();const key='lucid-journal.20261218';
try{const info=JSON.parse(localStorage.getItem(key)||'{}');fav=new Set((info.fav||[]).filter(t=>takes.includes(t)));by('comment').value=info.text||''}catch{}
function hearts(){by('hearts').innerHTML=takes.map((id,k)=>`<button data-fav="${id}" title="${S[id].name}" aria-label="喜欢 ${S[id].name}" aria-pressed="${fav.has(id)}" class="${fav.has(id)?'on':''}">${svg('heart')}${num(k+1)}</button>`).join('')}
function remember(){try{localStorage.setItem(key,JSON.stringify({fav:[...fav],text:by('comment').value}))}catch{$('.fine').textContent='浏览器未开启本地存储　请下载笔记保存选择'}}
by('comment').oninput=remember;by('export').onclick=()=>{const str='《'+DB.labels.title+'》 · 五版钢琴试听笔记\n\n'+takes.map(id=>(fav.has(id)?'♥ ':'○ ')+track[id].title+'　'+S[id].tag+'　'+S[id].where).join('\n')+'\n\n'+by('comment').value+'\n';saveFile(DB.labels.title+' · 试听笔记.txt',URL.createObjectURL(new Blob(['\ufeff',str],{type:'text/plain;charset=utf-8'})))};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.audio){if(dlg.open){dlg.close();setMode('single')}if(track[d.audio].c==='r03')by('r03').scrollIntoView();if(track[d.audio].c==='r02')by('r02').scrollIntoView();if(takes.includes(d.audio)){by('studio').scrollIntoView();selectTake(d.audio)}play(d.audio,entryPoint(d.audio),false)}
 if(d.mark)play(d.mark,+d.start);
 if(d.more)more(d.more,b.getAttribute('aria-expanded')!=='true');
 if(d.filter){filt=d.filter;list();dlg.scrollTop=0}
 if(d.compare)compare(d.compare);
 if(d.study){if(mode==='route')setMode('single');play(d.study,0,false);if(by('roll').getBoundingClientRect().bottom>innerHeight-72||$('.bench').getBoundingClientRect().top<70)$('.bench').scrollIntoView({block:'start'})}
 if(d.line!==undefined){let first=S[selected].events.find(x=>x.line===+d.line);play(selected,Math.max(0,first.start-.14))}
 if(d.fav){if(fav.has(d.fav))fav.delete(d.fav);else fav.add(d.fav);hearts();remember()}
});

const Instrumental=(()=>{
 const data=DB.piece,tracks=['r3a','r3p'],dur=track.r3a.duration,main=by('mStars'),ctx=main.getContext('2d');
 let version='r3a',part=-2,stamp=-1,prevMix='',previous=-1,base=null,landscapeSkin;
 const own=()=>tracks.includes(active);
 const prompt=['第一次','再接一句','换个低音','最后一次'];
 const btn=(k,v)=>'<button type="button" data-'+k+'="'+v+'">';
 by('mBars').innerHTML=data.parts.map((z,i)=>btn('part',i)+'<small>'+time(Math.round(z.time))+'</small>'+z.title+'</button>').join('');
 by('mFive').innerHTML=data.hooks.map((z,i)=>btn('echo',i)+'<small>'+time(Math.round(z))+'</small>'+prompt[i]+'</button>').join('');
 function go(t=0,force=true){setMode('single');play(version,t,force)}
 by('mPlay').onclick=()=>go(0,false);
 by('mHero').onclick=()=>{if(!own())version='r3a';go(0,false);by('r03').scrollIntoView()};
 by('mPdf').onclick=()=>saveFile(DB.labels.title+' · R03 '+DB.labels.piece+' 钢琴谱.pdf',decode(DB.scores.r3a,'application/pdf'));
 all('[data-print]').forEach(el=>el.onclick=()=>{const at=own()&&!a.ended?a.currentTime:0;version=el.dataset.print;go(at,active!==version)});
 all('[data-part]').forEach(el=>el.onclick=()=>go(data.parts[+el.dataset.part].time));
 all('[data-echo]').forEach(el=>el.onclick=()=>go(Math.max(0,data.hooks[+el.dataset.echo]-4.5)));
 by('mSweep').oninput=e=>{let z=dur*+e.target.value/10000;if(!own()||!a.src)go(z);else seek(z)};
 const ios=document.createElement('canvas');
 function backdrop(w,h,pixel){
  ios.width=main.width;ios.height=main.height;
  const b=ios.getContext('2d');b.setTransform(pixel,0,0,pixel,0,0);
  landscapeSkin=document.documentElement.dataset.skin;
  const hills=landscapeSkin==='christmas'?['#568786','#3a7770','#215552','#15393d']:
   landscapeSkin==='newyear'?['#945671','#7a4059','#5a2d4a','#401f36']:['#536d86','#3a5570','#273e5a','#1b3047'];
  const wash=b.createLinearGradient(0,0,0,h);
  wash.addColorStop(0,'rgba(51,86,113,0)');wash.addColorStop(.7,'rgba(95,137,167,.14)');wash.addColorStop(1,'rgba(140,143,173,0)');
  b.fillStyle=wash;b.fillRect(0,0,w,h);
  for(let j=0;j<170;j++){let x=(j*233.51)%w,y=(j*j*8.73+j*31.1)%h;
   b.fillStyle='rgba(214,231,255,'+(.09+(j%8)*.025)+')';b.fillRect(x,y,1.2,1.2)}
  for(let i=0;i<4;i++){
   const hill=b.createLinearGradient(0,h*.24,0,h);hill.addColorStop(0,hills[i]);hill.addColorStop(1,'#0b1b2d55');
   b.fillStyle=hill;b.beginPath();b.moveTo(0,h);
   for(let x=0;x<=w+3;x+=3){
    let k=x/w,step=Math.floor(k*(data.curve.length-1));
    let y=h*(.67+.079*i-.29*data.curve[step]+.062*Math.sin(13*k+3*i)+.016*Math.sin(37*k+i*.64)+.006*Math.cos(71*k+1.3*i));
    b.lineTo(x,y)
   }
   b.lineTo(w,h);b.closePath();b.fill()
  }
  for(let s of data.parts.slice(1)){b.fillStyle='#dbefff20';b.fillRect(w*s.time/dur,6,.85,h-14)}
  let last;
  for(let [t,p,l,hot] of data.line){
   let x=t/dur*w,y=h*(.14+(79-p)*.024);
   if(last && t-last[2]<1.45){b.strokeStyle=hot&&last[3]?'#ffdd9fc7':'#c2def74a';b.lineWidth=hot?1.7:.68;b.beginPath();b.moveTo(last[0],last[1]);b.lineTo(x,y);b.stroke()}
   b.fillStyle=hot?'#ffcf87':'#ccedffab';b.beginPath();b.arc(x,y,hot?2.45:Math.min(1.45,.65+l*.57),0,Math.PI*2);b.fill();
   last=[x,y,t,hot]
  }
  for(let i=0;i<data.hooks.length;i++){
   let x=(data.hooks[i]+1.08)/dur*w;
   b.fillStyle='#ffd6a4';b.font='13px Georgia';b.textAlign='center';b.fillText(['I','II','III','IV'][i],x,15)
  }
  base=ios
 }
 function draw(t){
  const w=main.clientWidth,h=main.clientHeight,pixel=Math.min(2,window.devicePixelRatio||1);
  if(w<1||h<1)return;
  if(!base||document.documentElement.dataset.skin!==landscapeSkin||main.width!==Math.round(w*pixel)||main.height!==Math.round(h*pixel)){
   main.width=Math.round(w*pixel);main.height=Math.round(h*pixel);backdrop(w,h,pixel)
  }
  stamp=t;
  ctx.setTransform(pixel,0,0,pixel,0,0);ctx.clearRect(0,0,w,h);ctx.drawImage(base,0,0,w,h);
  const x=w*t/dur;
  ctx.fillStyle='#86add711';ctx.fillRect(0,0,x,h);
  let e=data.line.findLast(q=>q[0]<=t);
  const glow=ctx.createLinearGradient(x-28,0,x+28,0);glow.addColorStop(0,'#f7d79700');glow.addColorStop(.5,'#f7d7972a');glow.addColorStop(1,'#f7d79700');
  ctx.fillStyle=glow;ctx.fillRect(x-28,0,56,h);ctx.fillStyle='#ffe8c9c7';ctx.fillRect(x,4,1,h-8);
  if(e&&t-e[0]<e[2]+.13){
   const y=h*(.14+(79-e[1])*.024),r=still?4:3.2+Math.max(0,2.7-(t-e[0])*6);
   ctx.shadowBlur=14;ctx.shadowColor=e[3]?'#ffbe62':'#fff0cf';ctx.fillStyle=e[3]?'#ffbf66':'#fff0d8';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0
  }
 }
 function tick(point){
  const t=own()?point:0;
  if(t===stamp&&main.clientWidth===previous&&prevMix===version)return;
  previous=main.clientWidth;
  let i=Math.max(0,data.parts.findLastIndex(z=>z.time<=t));
  if(i!==part||prevMix!==version){
   prevMix=version;part=i;
   by('mNumber').textContent='第 '+(i+1)+' 段　共 '+data.parts.length+' 段';by('mScene').textContent=typeset(data.parts[i].title);
   by('mNote').textContent=typeset(version==='r3a'?data.parts[i].note:data.piano[i]);
   all('[data-part]').forEach((el,j)=>el.classList.toggle('active',i===j))
  }
  all('[data-echo]').forEach((el,j)=>el.classList.toggle('active',t>data.hooks[j]-4.65&&t<data.hooks[j]+5));
  const ch=data.chords.findLast(q=>q[0]<=t);
  by('mKey').textContent=ch?ch[1]:'Am7';
  by('mElapsed').textContent=time(t);
  by('mSweep').value=t/dur*10000;by('mSweep').setAttribute('aria-valuetext',time(t)+' 共 '+time(Math.round(dur)));
  draw(t)
 }
 function sync(){
  if(own())version=active;
  const on=own()&&!a.paused&&!a.ended;
  by('mHero').innerHTML=svg(on?'pause':'play')+(on?'暂停新曲':'听最新器乐版');
  by('mPlay').innerHTML=svg(on?'pause':'play')+(on?'暂停':'播放');
  all('[data-print]').forEach(x=>x.setAttribute('aria-pressed',String(version===x.dataset.print)))
 }
 window.addEventListener('resize',()=>{stamp=-1;tick(a.currentTime||0)});
 return {sync,tick,redraw:()=>draw(Math.max(0,stamp))}
})();


const Revision=(()=>{
 const takeKey=(v,m)=>m==='o'?'n'+v:'r'+v+m;
 let v='4',mix='g',view='',last=-2,segment=-3;
 const id=()=>takeKey(v,mix),info=()=>mix==='o'?S['n'+v]:DB.round2[v];
 const clockAt=x=>x.performanceStart??x.start,endsAt=x=>x.performanceEnd??x.end;
 const wordsAt=(q,l)=>q.events.filter(x=>x.line===l);
 function refresh(){
  const key=id(),q=info(),t=track[key],old=mix==='o',playing=active===key&&!a.paused;
  all('[data-version]').forEach(el=>{
   const same=el.dataset.version===v;el.classList.toggle('on',same);
   el.querySelector('i').innerHTML=svg(same&&playing?'pause':'play');
  });
  all('[data-mix]').forEach(el=>{const yes=el.dataset.mix===mix;el.classList.toggle('on',yes);el.setAttribute('aria-pressed',String(yes))});
  by('rToggle').innerHTML=svg(playing?'pause':'play')+(playing?'暂停':'播放 0'+v);
  if(view!==key){
   view=key;last=-2;segment=-3;
   by('rMemo').textContent=typeset(q.memo);
   by('rVoice').textContent=old?'R01　原钢琴独奏':'R02　'+(v==='4'?DB.labels.rangeA:DB.labels.rangeB)+'　'+(mix==='b'?'无提示':'提示高八度');
   by('rPrint').innerHTML=q.lines.map((l,k)=>{
    let z=0;
    return '<button class="'+(!old&&k<2?'prep':'')+'" data-rline="'+k+'">'+Array.from(typeset(l)).map(c=>{
     if(!/[\u4e00-\u9fff]/.test(c))return c;
     let hook=k>=(old?0:2)&&DB.labels.hook.includes(c);
     return '<span class="'+(hook?'rhook':'')+'" data-index="'+z+++'">'+c+'</span>'
    }).join('')+'</button>'
   }).join('');
   by('rNotes').innerHTML=q.events.map(e=>'<rect x="'+clockAt(e)*660/t.duration+'" y="'+(7+(64-e.midi)*4.6)+'" width="'+Math.max(2.5,(endsAt(e)-clockAt(e))*660/t.duration-1)+'" height="5.8" rx="2.6" class="'+(e.motif?'sky':'')+'"></rect>').join('');
  }
  follow(active===key?a.currentTime:0)
 }
 function follow(pos){
  const q=info(),current=id(),t=track[current],old=mix==='o';
  const j=q.events.findIndex(e=>clockAt(e)<=pos&&endsAt(e)>pos),e=q.events[j];
  by('rCursor').style.left=100*Math.min(1,pos/t.duration)+'%';
  let chord=old?q.chords[Math.min(q.chords.length-1,Math.floor(pos*q.bpm/240))]:q.chords.filter(x=>x.at<=pos*q.bpm/60).at(-1)?.symbol;
  if(chord!==by('rChord').textContent)by('rChord').textContent=chord||'';
  let i=old?0:q.form.findLastIndex(x=>(x.start_bar-1)*240/q.bpm<=pos);
  if(last===j&&segment===i)return;
  last=j;segment=i;
  let seg=old?'R01　'+q.name:'R02　'+(q.form[i]?.name||'起句');
  if(e?.motif)seg+='　'+DB.labels.motif;
  else if(e?.hook)seg+='　第'+({2:'一',3:'二',5:'三'}[e.line])+'次'+DB.labels.hook;
  else if(e?.slur)seg+='　连唱';
  else if(!old&&!e&&q.breaths.some(b=>b.beat*60/q.bpm>pos&&b.beat*60/q.bpm-pos<Math.min(.92,b.available_s)))seg+='　收气';
  by('rNow').textContent=typeset(seg);
  all('#rNotes rect').forEach((n,k)=>n.classList.toggle('sung',k===j));
  all('#rPrint button').forEach((line,k)=>{
   const on=e?.line===k;line.classList.toggle('this',on);
   line.querySelectorAll('span').forEach((el,x)=>{el.classList.toggle('sung',on&&x<e.index);el.classList.toggle('voice',on&&x===e.index)})
  })
 }
 function sync(){
  if(/^r[45][gb]$/.test(active)){v=active[1];mix=active[2]}
  else if(/^n[45]$/.test(active)){v=active[1];mix='o'}
  refresh()
 }
 function atLine(change,ver){
  if(active!==id())return 0;
  if(change===mix&&ver===v)return a.currentTime;
  if(change!=='o'&&mix!=='o'&&v===ver)return a.currentTime;
  let curr=info().events.filter(e=>clockAt(e)<=a.currentTime+.27&&e.line>=0).at(-1)?.line;
  if(curr===undefined)return 0;
  const l=curr-(mix==='o'?0:2)+(change==='o'?0:2);
  const entry=wordsAt(change==='o'?S['n'+ver]:DB.round2[ver],Math.max(0,l))[0];
  return Math.max(0,clockAt(entry)-.25);
 }
 function go(t=0,force=true){setMode('single');play(id(),t,force);refresh()}
 function pick(c,m,stamp=0){v=c;mix=m;go(stamp)}
 all('[data-version]').forEach(el=>el.onclick=()=>{
  const k=el.dataset.version;
  if(k===v&&active===id()){go(0,false);return}
  pick(k,mix==='o'?'g':mix,0)
 });
 all('[data-mix]').forEach(el=>el.onclick=()=>{
  const m=el.dataset.mix;
  if(m===mix){go(0,false);return}
  pick(v,m,atLine(m,v))
 });
 by('rToggle').onclick=()=>go(0,false);
 by('rPrint').onclick=e=>{let el=e.target.closest('[data-rline]');if(el)go(Math.max(0,clockAt(wordsAt(info(),+el.dataset.rline)[0])-.18))};
 by('rMusic').onclick=e=>{let box=by('rMusic').getBoundingClientRect();go(Math.max(0,(e.clientX-box.left)/box.width*track[id()].duration))};
 by('rFive').onclick=()=>go(Math.max(0,info().events.find(e=>e.motif).start-1.22));
 all('[data-h]').forEach(el=>el.onclick=()=>{
  const hook=info().events.filter(e=>e.ch===DB.labels.hookChar&&e.line>=(mix==='o'?0:2)&&!e.slur)[+el.dataset.h];
  go(Math.max(0,clockAt(hook)-.82))
 });
 by('rScore').onclick=()=>saveFile(DB.labels.title+' · '+(mix==='o'?'R01':'R02')+' 0'+v+' '+info().name+'.pdf',decode(DB.scores[mix==='o'?'n'+v:'r'+v+'g'],'application/pdf'));
 const mem='Lucid.R02.notes';
 try{by('rComment').value=localStorage.getItem(mem)||''}catch{}
 by('rComment').oninput=()=>{try{localStorage.setItem(mem,by('rComment').value)}catch{tip('请下载笔记保存这次的想法')}};
 by('rExport').onclick=()=>saveFile(DB.labels.title+' R02 试听笔记.txt',URL.createObjectURL(new Blob(['\ufeff'+DB.labels.title+'  R02\n04 '+DB.labels.take_a+'  /  05 '+DB.labels.take_b+'\n\n'+by('rComment').value+'\n'],{type:'text/plain;charset=utf-8'})));
 return {sync,tick:point=>{if(id()===active)follow(point)}}
})();



selectTake(selected);hearts();paint();


const journal=DB.journal;
by('feedback').onclick=()=>{
 by('changes').innerHTML='<p class="small">这里摘录了我当时的想法<br>点一条记录回听那一版</p>'+journal.map(([d,id,hd,q,s])=>`<button class="entry" data-chapter="${id}"><span>12月${d}日　　${typeset(chap[id].v)}　→</span><b>${prose(hd)}</b><q>${prose(q)}</q><small>${prose(s)}</small></button>`).join('');panel('changes','修改意见索引')
};
by('changes').onclick=e=>{let b=e.target.closest('button');if(b){dlg.close();by(b.dataset.chapter==='r03'?'r03':b.dataset.chapter==='r02'?'r02':b.dataset.chapter==='new'?'studio':'c-'+b.dataset.chapter).scrollIntoView()}};
