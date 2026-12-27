// Scroll-led About experience. Team details are placeholders, not claims about real members.
const members=[
 {name:'Thành viên 01',role:'Vai trò chưa cập nhật',description:'Thông tin giới thiệu sẽ được nhóm bổ sung.',device:'laptop',accent:'#9ba4ff',icon:'laptop'},
 {name:'Thành viên 02',role:'Vai trò chưa cập nhật',description:'Thông tin giới thiệu sẽ được nhóm bổ sung.',device:'desktop',accent:'#78d8c0',icon:'books'},
 {name:'Thành viên 03',role:'Vai trò chưa cập nhật',description:'Thông tin giới thiệu sẽ được nhóm bổ sung.',device:'tablet',accent:'#f1cc86',icon:'calc'},
 {name:'Thành viên 04',role:'Vai trò chưa cập nhật',description:'Thông tin giới thiệu sẽ được nhóm bổ sung.',device:'phone',accent:'#b9a3f5',icon:'chat'},
 {name:'Thành viên 05',role:'Vai trò chưa cập nhật',description:'Thông tin giới thiệu sẽ được nhóm bổ sung.',device:'laptop',accent:'#87c6ee',icon:'star'}
];
const project={name:'BAV Connect',device:'phone',accent:'#a5a0ff',icon:'logo'};
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let controller,chimeContext=null,muted=true,raf=0,current=-1,currentNode=0;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function mark(n){return '<img src="assets/'+n+'.png" alt="" class="story-pixel-icon">'}
function screen(person,mode,isProject=false){
 if(mode==='off')return '<div class="story-off-screen"></div>';
 if(isProject&&mode==='detail')return '<div class="story-detail project-detail">'+mark('logo')+'<h1>BAV Connect</h1><p class="story-subtitle">Đồ cũ, chuyện mới. Kết nối nhiều hơn.</p><p>Nền tảng mua bán, trao đổi vật phẩm và kết nối cộng đồng sinh viên Học viện Ngân hàng.</p><div class="story-project-features"><span>'+mark('bag')+' Mua bán</span><span>'+mark('swap')+' Trao đổi</span><span>'+mark('chat')+' Cộng đồng</span></div><small>Dự án nhóm · Dev Champion · Prototype</small></div>';
 if(isProject)return '<div class="story-hello">'+mark('logo')+'<h1>Chào mừng đến với<br>BAV Connect!</h1><p>Mọi kết nối đều bắt đầu từ đây.</p></div>';
 if(mode==='detail')return '<div class="story-detail member-detail"><div class="story-member-avatar">'+mark('avatar')+'</div><span class="story-subtitle">Đội ngũ BAV Connect</span><h1>'+escape(person.name)+'</h1><strong>'+escape(person.role)+'</strong><p>'+escape(person.description)+'</p><small>Hồ sơ minh họa · Chưa có thông tin thật</small></div>';
 return '<div class="story-hello member-hello"><div class="story-member-avatar">'+mark('avatar')+'</div><h2>'+escape(person.name)+'</h2><p>Đã kết nối</p><span class="story-connected"><i></i> Online · Demo</span></div>';
}
// Every device stays mounted at its own 3D world position. The camera projects XYZ to the viewport.
const people=[project,...members];
const basePositions=[
 {x:0,y:0,z:0}, {x:690,y:1100,z:95}, {x:-250,y:2280,z:-80},
 {x:830,y:3520,z:120}, {x:260,y:4630,z:-45}, {x:-760,y:5820,z:75},
 {x:70,y:7060,z:0}
];
const baseBends=[[-240,235],[290,-380],[-310,210],[250,-280],[200,-270],[-300,260]];
let positions=basePositions.map(p=>({...p})),bends=baseBends.map(b=>[...b]);
function createLayout(){const side=Math.random()<.5?-1:1;positions=basePositions.map((p,i)=>({x:i===0?0:p.x*side+(Math.random()-.5)*170,y:p.y,z:p.z}));bends=baseBends.map(([a,b])=>[a*side+(Math.random()-.5)*100,b*side+(Math.random()-.5)*100]);}
const sizes=[{w:340,h:580},{w:650,h:405},{w:710,h:415},{w:550,h:420},{w:340,h:580},{w:650,h:405},{w:760,h:610}];
const focal=1200;
let camera={x:0,y:0,z:focal}, worldNodes=[], viewport, canvas, ctx, fxCanvas, fxCtx, view={w:1,h:1}, activePath=-1, packetT=0, pathStrength=0, tilt=0;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const blend=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z,b.z,t)});
function phoneIntro(){return '<div class="world-screen-layer world-lock" aria-hidden="true" inert><div class="story-lockscreen"><div class="lock-status"><span>● ● ●</span><span>▰ 100%</span></div><div class="lock-clock">09:41</div><p>Campus · BAV Connect</p><div class="lock-notification">'+mark('chat')+'<div><b>Kết nối mới</b><small>Sẵn sàng khám phá campus?</small></div></div><button type="button" class="lock-unlock" id="story-unlock">⌃<span>Vuốt lên để mở khóa</span></button></div></div><div class="world-screen-layer world-apps" aria-hidden="true" inert><div class="story-appscreen"><div class="lock-status"><span>09:41</span><span>▰ 100%</span></div><div class="story-app-grid"><button type="button" class="story-app-launch" id="story-launch">'+mark('logo')+'<span>BAV Connect</span></button><div>'+mark('books')+'<span>Học tập</span></div><div>'+mark('chat')+'<span>Tin nhắn</span></div><div>'+mark('bag')+'<span>Campus</span></div></div><div class="story-dock" aria-hidden="true">'+mark('home')+mark('swap')+mark('avatar')+'</div></div></div>'}
function device(person,isProject=false){
 return '<div class="story-device device-'+person.device+'" style="--device-accent:'+person.accent+'"><div class="story-hardware"><div class="story-screen screen-on">'+(isProject?phoneIntro():'')+'<div class="world-screen-layer world-hello">'+screen(person,'hello',isProject)+'</div><div class="world-screen-layer world-detail">'+screen(person,'detail',isProject)+'</div><div class="story-off-screen"></div></div>'+(person.device==='phone'?'<span class="story-island"></span><span class="story-home-indicator"></span>':'<span class="story-camera"></span>')+'</div>'+(person.device==='laptop'?'<span class="story-laptop-base"></span>':person.device==='desktop'?'<span class="story-monitor-stand"></span><span class="story-tower"><i></i><b></b></span>':'')+'</div>';
}
function worldHtml(){
 return people.map((p,i)=>'<div class="world-node" data-node="'+i+'" data-mode="off" aria-hidden="true">'+device(p,i===0)+'</div>').join('')+'<div class="world-node world-ending" data-node="6" aria-hidden="true" inert><div class="story-finale"><img src="assets/hero-voxel.png" alt="Minh họa pixel 3D các sinh viên trao đổi sách và kết nối"><h1>BAV Connect</h1><p>Một campus. Nhiều kết nối.</p><button class="pixel-btn story-start" data-act="home">Bắt đầu kết nối nào!</button></div></div>';
}
export function aboutPage(){
 return '<main class="about-story" id="about-story" aria-label="Hành trình BAV Connect"><section class="story-stage"><header class="story-header"><button class="story-brand" data-act="home">'+mark('logo')+'<b>BAV Connect</b></button><div class="story-header-actions"><button class="story-sound" type="button" aria-pressed="false" aria-label="Bật âm thanh">Âm thanh: Tắt</button><button class="story-exit" data-act="home">Về trang chủ</button></div></header><div class="story-content story-world-content" id="story-content"><div class="world-viewport" id="world-viewport"><canvas id="world-links" aria-hidden="true"></canvas><div id="world-objects">'+worldHtml()+'</div><canvas id="world-signal" aria-hidden="true"></canvas><div class="world-flash" aria-hidden="true"></div></div><p class="story-prompt" id="story-prompt"></p></div><div class="story-controls"><div class="story-progress"><div class="story-progress-track"><span id="story-progress-fill"></span></div><span id="story-label" role="status"></span></div><div class="story-navigation"><button id="story-prev" aria-label="Bước trước">↑</button><button id="story-next" aria-label="Bước tiếp theo">↓</button></div></div></section><div class="story-tail" aria-hidden="true"></div></main>';
}
// One intentional scroll gesture plays one complete, time-based transition.
// All devices share a single world; movement is interpolated at display refresh rate.
const steps=[
 {node:0,mode:'off',label:'Bắt đầu',prompt:'Cuộn hoặc vuốt lên để bật điện thoại'},
 {node:0,mode:'lock',kind:'power',duration:850,label:'Màn hình khóa',prompt:'Cuộn lần nữa hoặc vuốt lên để mở khóa'},
 {node:0,mode:'apps',kind:'unlock',duration:850,label:'Màn hình chính',prompt:'Cuộn tiếp hoặc chạm vào BAV Connect'},
 {node:0,mode:'detail',kind:'open',duration:1750,label:'BAV Connect',prompt:'Cuộn tiếp để gửi tín hiệu đến thành viên đầu tiên'}
];
for(let i=1;i<=5;i++){
 steps.push({node:i,mode:'hello',kind:'flight',duration:3200,label:'Đã kết nối '+i+'/5',prompt:'Cuộn tiếp để khám phá thông tin thành viên'});
 steps.push({node:i,mode:'detail',kind:'zoom',duration:1450,label:members[i-1].name,prompt:i===5?'Cuộn tiếp để kết nối cùng BAV Connect':'Cuộn tiếp để gửi tín hiệu đến thành viên tiếp theo'});
}
steps.push({node:6,mode:'final',kind:'flight',duration:3300,label:'Cùng kết nối',prompt:'Bắt đầu hành trình của bạn tại BAV Connect'});
const total=steps.length-1;
let lastVisual='',lastLabel='',travelDirection=1,transition=null,appGeometry=null,gestureAt=-Infinity,gestureSign=0,wheelAccum=0,touchStart=null;
function cameraFor(node,mode){
 const p=positions[node],size=sizes[node],narrow=view.w<650,isDetail=mode==='detail'||mode==='final';
 const fw=mode==='final'?.90:isDetail?(narrow?.95:.84):mode==='apps'||mode==='lock'?(narrow?.87:.63):(narrow?.73:.59);
 const fh=mode==='final'?.83:isDetail?.91:mode==='apps'||mode==='lock'?.78:.67;
 const scale=Math.min(view.w*fw/size.w,view.h*fh/size.h,isDetail?1.45:1.1);
 return {x:p.x,y:p.y,z:p.z+focal/Math.max(.18,scale)};
}
function resetEffects(){activePath=-1;pathStrength=0;tilt=0}
function captureApp(){
 const node=worldNodes[0],screen=node.querySelector('.story-screen'),icon=node.querySelector('#story-launch img'),r=screen.getBoundingClientRect(),i=icon.getBoundingClientRect();
 const w=screen.clientWidth,h=screen.clientHeight,rx=w/Math.max(1,r.width),ry=h/Math.max(1,r.height);
 return {dx:(i.left+i.width/2-r.left-r.width/2)*rx,dy:(i.top+i.height/2-r.top-r.height/2)*ry,sx:i.width/r.width,sy:i.height/r.height};
}
function clearApp(){
 const node=worldNodes[0];if(!node)return;
 node.classList.remove('world-app-opening');const layer=node.querySelector('.world-detail');layer.style.removeProperty('transform');layer.style.removeProperty('opacity');layer.style.removeProperty('--app-content-opacity');layer.style.removeProperty('border-radius');
}
function animateApp(p){
 const node=worldNodes[0],layer=node.querySelector('.world-detail'),g=appGeometry||{dx:-70,dy:-135,sx:.21,sy:.12};
 node.classList.add('world-app-opening');const q=ease(p),sX=mix(g.sx,1,q),sY=mix(g.sy,1,q);
 layer.style.transform='translate3d('+g.dx*(1-q)+'px,'+g.dy*(1-q)+'px,0) scale('+sX+','+sY+')';
 layer.style.opacity=String(smooth(clamp((p-.045)/.24)));layer.style.borderRadius=mix(72,0,q)+'px';layer.style.setProperty('--app-content-opacity',String(smooth(clamp((p-.25)/.65))));
}
function powerFlash(node){
 if(reduced())return;const screen=worldNodes[node]?.querySelector('.story-screen');if(!screen)return;
 screen.getAnimations().filter(a=>a.id==='bav-power').forEach(a=>a.cancel());
 const glow=screen.animate([{filter:'brightness(.4)'},{filter:'brightness(1.45)',offset:.27},{filter:'brightness(1)'}],{duration:760,easing:'ease-out'});glow.id='bav-power';sound();
}
function sampleTransition(index,t,animating=true){
 const to=steps[index],from=steps[index-1]||to,n=to.node;resetEffects();currentNode=n;
 if(to.kind==='flight'){
  const k=from.node,a=positions[k],b=positions[n],wideScale=clamp(Math.min(view.w/1120,view.h/1120),.24,.79),wideZ=focal/wideScale;
  const wa={...a,z:a.z+wideZ},wb={...b,z:b.z+wideZ};activePath=k;
  if(t<.22){const q=smooth(t/.22);camera=blend(cameraFor(k,from.mode),wa,q);packetT=.03*q;pathStrength=smooth(clamp(t/.13));tilt=q*.7;currentNode=k;arrangeMode(k,from.mode,false)}
  else if(t<.81){const q=smooth((t-.22)/.59),p=pathAt(k,q);camera={...p,z:p.z+wideZ};packetT=clamp(q+.095*Math.sin(Math.PI*q));pathStrength=1;tilt=.7+.3*Math.sin(Math.PI*q);currentNode=q<.5?k:n;arrangeMode(n,n===6?'final':'off',false)}
  else{const q=smooth((t-.81)/.19);camera=blend(wb,cameraFor(n,to.mode),q);packetT=1;pathStrength=1-q;tilt=.7*(1-q);arrangeMode(n,to.mode,false);if(n<6&&travelDirection>0&&transition&&!transition.arrived){transition.arrived=true;powerFlash(n)}}
  return;
 }
 const q=ease(t);camera=blend(cameraFor(n,from.mode),cameraFor(n,to.mode),q);
 if(to.kind==='open'){
  arrangeMode(n,'apps',false);animateApp(t);
 }else if(to.kind==='unlock'){
  arrangeMode(n,t<.36?'lock':'apps',false);
  const lock=worldNodes[0].querySelector('.world-lock');
  lock.style.transform='translate3d(0,'+(-smooth(t)*100)+'%,0)';lock.style.opacity=String(1-smooth(clamp((t-.18)/.66)));
 }else if(to.kind==='power'){
  arrangeMode(n,t<.08?'off':'lock',false);
  if(t>=.08&&travelDirection>0&&transition&&!transition.arrived){transition.arrived=true;powerFlash(n)}
 }else{
  arrangeMode(n,t<.4?from.mode:to.mode,false);
 }
}
function settle(index){
 clearApp();const lock=worldNodes[0]?.querySelector('.world-lock');if(lock){lock.style.removeProperty('transform');lock.style.removeProperty('opacity')}
 current=index;currentNode=steps[index].node;resetEffects();camera=cameraFor(currentNode,steps[index].mode);arrangeMode(currentNode,steps[index].mode,true);drawWorld();setControls(index,1,false);
}
function pathAt(k,t){
 const a=positions[k],b=positions[k+1],d=b.y-a.y,[dx1,dx2]=bends[k],u=1-t;
 const c={x:a.x+dx1,y:a.y+d*.31,z:mix(a.z,b.z,.28)+110};
 const e={x:b.x+dx2,y:b.y-d*.27,z:mix(a.z,b.z,.73)-70};
 const value=key=>u*u*u*a[key]+3*u*u*t*c[key]+3*u*t*t*e[key]+t*t*t*b[key];
 return {x:value('x'),y:value('y'),z:value('z')};
}
function projectPoint(p){
 const s=focal/Math.max(300,camera.z-p.z);
 return {x:view.w/2+(p.x-camera.x)*s,y:view.h/2+(p.y-camera.y)*s,s};
}
function wifiGlyph(x,y,scale,alpha=1){
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(scale,scale);
 const glow=ctx.createRadialGradient(0,0,2,0,0,34);glow.addColorStop(0,'#a5c8ff66');glow.addColorStop(1,'#a5c8ff00');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,34,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#b4ceff';ctx.lineWidth=2.8;ctx.lineCap='round';ctx.shadowColor='#86b3ff';ctx.shadowBlur=12;
 for(const r of [24,16,8]){ctx.beginPath();ctx.arc(0,10,r,Math.PI*1.23,Math.PI*1.77);ctx.stroke();}
 ctx.fillStyle='#dbedff';ctx.beginPath();ctx.arc(0,10,3,0,Math.PI*2);ctx.fill();ctx.restore();
}
function drawWorld(){
 if(!ctx||!viewport)return;
 ctx.clearRect(0,0,view.w,view.h);fxCtx?.clearRect(0,0,view.w,view.h);
 // Parallax field: stable world-space dots on a far plane, no scene background swapping.
 const far=.20+focal/(camera.z+3200)*.2, step=78;
 const ox=((view.w/2-camera.x*far)%step+step)%step,oy=((view.h/2-camera.y*far)%step+step)%step;
 ctx.fillStyle='#92a9dc';for(let x=ox;x<view.w;x+=step)for(let y=oy;y<view.h;y+=step){ctx.globalAlpha=.10;ctx.fillRect(x,y,1.25,1.25)}ctx.globalAlpha=1;
 for(let k=0;k<positions.length-1;k++){
  const active=k===activePath, visited=k<currentNode;
  const start=projectPoint(positions[k]),end=projectPoint(positions[k+1]);if(!active&&(Math.max(start.y,end.y)<-110||Math.min(start.y,end.y)>view.h+110))continue;
  const samples=view.w<840?32:48;ctx.beginPath();for(let j=0;j<=samples;j++){const q=projectPoint(pathAt(k,j/samples));j?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)}
  ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(active?[]:[3,9]);ctx.lineWidth=active?2.2:1.25;ctx.strokeStyle=active?'rgba(142,181,255,'+(.28+.55*pathStrength)+')':visited?'rgba(122,150,210,.21)':'rgba(108,127,175,.115)';
  if(active){ctx.shadowColor='#80aaff';ctx.shadowBlur=15*pathStrength}ctx.stroke();ctx.shadowBlur=0;ctx.setLineDash([]);
  if(active&&pathStrength>.02){
   const dir=travelDirection<0?-1:1,head=packetT,
    tail=clamp(head-dir*.22);
   ctx.beginPath();for(let j=0;j<=22;j++){const q=projectPoint(pathAt(k,mix(tail,head,j/22)));j?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)}
   ctx.lineWidth=5;ctx.strokeStyle='rgba(167,201,255,'+(.76*pathStrength)+')';ctx.shadowColor='#8db6ff';ctx.shadowBlur=view.w<650?12:24;ctx.stroke();ctx.shadowBlur=0;
   // Data packets and Wi-Fi travel above the hardware so the guiding signal stays visible.
   const backgroundCtx=ctx;ctx=fxCtx||ctx;
   for(let j=0;j<5;j++){const p=clamp(head-dir*(.045+j*.055)),q=projectPoint(pathAt(k,p));ctx.save();ctx.globalAlpha=pathStrength*(1-j*.14);ctx.fillStyle=j%2?'#b4f5db':'#e4eeff';ctx.shadowColor='#91bfff';ctx.shadowBlur=10;const r=clamp(4-j*.45,2,4);ctx.fillRect(q.x-r/2,q.y-r/2,r,r);ctx.restore()}
   const q=projectPoint(pathAt(k,head));wifiGlyph(q.x,q.y-13,clamp(q.s,.8,1.6),pathStrength);
   const anchor=projectPoint(positions[head>.82?k+1:k]);const pulse=12+((head*5)%1)*50;ctx.beginPath();ctx.arc(anchor.x,anchor.y,pulse,0,Math.PI*2);ctx.strokeStyle='rgba(151,206,255,'+(.35*pathStrength*(1-pulse/70))+')';ctx.lineWidth=2;ctx.stroke();ctx=backgroundCtx;
  }
 }
 worldNodes.forEach((node,i)=>{
  const p=projectPoint(positions[i]),visible=p.x>-sizes[i].w*p.s/2-90&&p.x<view.w+sizes[i].w*p.s/2+90&&p.y>-sizes[i].h*p.s/2-90&&p.y<view.h+sizes[i].h*p.s/2+90;
  node.style.visibility=visible?'visible':'hidden';if(!visible)return;
  const dx=clamp((p.x-view.w/2)/Math.max(1,view.w),-1,1);
  const dy=clamp((p.y-view.h/2)/Math.max(1,view.h),-1,1);
  const ry=tilt*dx*-10,rx=tilt*dy*6;
  node.style.transform='translate3d('+p.x.toFixed(2)+'px,'+p.y.toFixed(2)+'px,0) translate(-50%,-50%) scale('+p.s.toFixed(4)+') perspective(1200px) rotateY('+ry.toFixed(2)+'deg) rotateX('+rx.toFixed(2)+'deg)';
  node.style.zIndex=String(Math.round(500+positions[i].z));
 });
}
function arrangeMode(node,mode,focus=true){
 const key=node+':'+mode+':'+focus;if(lastVisual===key)return;lastVisual=key;
 worldNodes.forEach((n,j)=>{
  const selected=j===node;
  if(j<6){const active=selected?mode:j<node?'hello':'off';n.dataset.mode=active;
   n.querySelectorAll('.world-screen-layer').forEach(layer=>{const shown=selected&&focus&&layer.classList.contains('world-'+active);layer.setAttribute('aria-hidden',String(!shown));layer.inert=!shown});
  }
  n.setAttribute('aria-hidden',String(!selected||!focus));n.classList.toggle('world-interactive',selected&&focus&&(mode==='lock'||mode==='apps'||mode==='final'));
  if(j===6)n.inert=!(selected&&focus);
 });
}
function setControls(index,t=1,moving=false){
 const progress=(moving?(index-1+t):index)/total,percent=Math.round(clamp(progress)*100),status=document.getElementById('story-label');
 document.getElementById('story-progress-fill').style.transform='scaleX('+clamp(progress)+')';
 const s=steps[index],label=moving?(s.kind==='flight'?'Đang truyền tín hiệu Wi-Fi…':s.kind==='open'?'Đang mở ứng dụng…':s.kind==='zoom'?'Đang mở hồ sơ…':s.label):percent+'% · '+s.label;
 if(lastLabel!==label){status.textContent=label;lastLabel=label}
 const prompt=document.getElementById('story-prompt'),word=moving?(s.kind==='flight'?'Theo tín hiệu đến '+(s.node===6?'BAV Connect':members[s.node-1].name):''):s.prompt;
 if(prompt.textContent!==word)prompt.textContent=word;
 const prev=document.getElementById('story-prev'),next=document.getElementById('story-next');
 prev.disabled=moving||index===0;next.disabled=moving||index===total;
}
function sound(){
 if(muted||!chimeContext||chimeContext.state!=='running')return;
 const osc=chimeContext.createOscillator(),gain=chimeContext.createGain(),t=chimeContext.currentTime;osc.type='sine';osc.frequency.setValueAtTime(1047,t);gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.075,t+.012);gain.gain.exponentialRampToValueAtTime(.001,t+.28);osc.connect(gain);gain.connect(chimeContext.destination);osc.start(t);osc.stop(t+.3);
}
function tick(now){
 raf=0;if(!viewport||!transition)return;
 const tr=transition,p=clamp((now-tr.start)/tr.duration),t=tr.dir>0?p:1-p;
 sampleTransition(tr.index,t);drawWorld();setControls(tr.index,t,true);
 if(p<1){raf=requestAnimationFrame(tick);return}
 transition=null;settle(tr.destination);
}
function advance(dir){
 if(!viewport||transition)return false;
 const destination=clamp(current+dir,0,total);if(destination===current)return false;
 travelDirection=dir;const index=dir>0?destination:current,step=steps[index];
 if(reduced()){settle(destination);return true}
 if(step.kind==='open'){if(dir>0)appGeometry=captureApp();else appGeometry=appGeometry||{dx:-70,dy:-135,sx:.21,sy:.12}}
 transition={index,dir,destination,start:performance.now(),duration:step.duration,arrived:false};
 // Start immediately, no timer/cooldown after an animation.
 raf=requestAnimationFrame(tick);return true;
}
function sizeViewport(){if(!viewport)return;const r=viewport.getBoundingClientRect();view={w:Math.max(1,r.width),h:Math.max(1,r.height)};const dpr=Math.min(devicePixelRatio||1,view.w<840?1.35:1.75);canvas.width=Math.round(view.w*dpr);canvas.height=Math.round(view.h*dpr);ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);fxCanvas.width=canvas.width;fxCanvas.height=canvas.height;fxCtx=fxCanvas.getContext('2d');fxCtx.setTransform(dpr,0,0,dpr,0,0);}
export function unmountAbout(){controller?.abort();controller=null;cancelAnimationFrame(raf);raf=0;current=-1;currentNode=0;transition=null;appGeometry=null;lastVisual='';lastLabel='';travelDirection=1;gestureAt=-Infinity;gestureSign=0;wheelAccum=0;touchStart=null;resetEffects();viewport=null;canvas=null;ctx=null;fxCanvas=null;fxCtx=null;worldNodes=[];if(chimeContext){chimeContext.close().catch(()=>{});chimeContext=null}muted=true;}
export function mountAbout(){
 unmountAbout();controller=new AbortController();const signal=controller.signal,root=document.getElementById('about-story');if(!root)return;
 createLayout();viewport=root.querySelector('#world-viewport');canvas=root.querySelector('#world-links');fxCanvas=root.querySelector('#world-signal');worldNodes=[...root.querySelectorAll('.world-node')];sizeViewport();settle(0);
 window.addEventListener('resize',()=>{sizeViewport();if(!transition)settle(current)},{signal});
 root.querySelector('#story-prev').addEventListener('click',()=>advance(-1),{signal});
 root.querySelector('#story-next').addEventListener('click',()=>advance(1),{signal});
 root.querySelector('#story-unlock').addEventListener('click',()=>advance(1),{signal});
 root.querySelector('#story-launch').addEventListener('click',()=>advance(1),{signal});
 root.querySelector('.story-sound').addEventListener('click',async e=>{const b=e.currentTarget;muted=!muted;if(!muted){try{chimeContext??=new (window.AudioContext||window.webkitAudioContext)();await chimeContext.resume()}catch{muted=true}}b.textContent='Âm thanh: '+(muted?'Tắt':'Bật');b.setAttribute('aria-pressed',String(!muted));b.setAttribute('aria-label',muted?'Bật âm thanh':'Tắt âm thanh')},{signal});
 // A mouse notch starts immediately; small trackpad deltas accumulate. Momentum cannot skip scenes.
 root.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();const now=performance.now(),d=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1),dir=Math.sign(d);if(!dir)return;
  const fresh=now-gestureAt>155||dir!==gestureSign;gestureAt=now;gestureSign=dir;
  if(fresh)wheelAccum=0;if(transition){wheelAccum=Infinity;return}if(!fresh&&wheelAccum===Infinity)return;
  wheelAccum+=Math.abs(d);if(wheelAccum>=12){wheelAccum=Infinity;advance(dir)}
 },{passive:false,signal});
 // On mobile a single upward or downward swipe advances exactly one step.
 root.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')touchStart={x:e.clientX,y:e.clientY,id:e.pointerId}},{passive:true,signal});
 root.addEventListener('pointerup',e=>{if(!touchStart||e.pointerId!==touchStart.id)return;const dy=touchStart.y-e.clientY,dx=touchStart.x-e.clientX;touchStart=null;if(Math.abs(dy)>40&&Math.abs(dy)>Math.abs(dx)*1.1){e.preventDefault();advance(Math.sign(dy))}},{signal});
 root.addEventListener('pointercancel',()=>{touchStart=null},{signal});
 window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select'))return;const key=e.key;if(key==='ArrowDown'||key==='PageDown'||key==='ArrowUp'||key==='PageUp'||(key===' '&&!e.target.matches('button'))){e.preventDefault();if(!e.repeat)advance(key==='ArrowUp'||key==='PageUp'?-1:1)}else if(key==='Home'||key==='End'){e.preventDefault();if(!transition)settle(key==='Home'?0:total)}},{signal});
}
