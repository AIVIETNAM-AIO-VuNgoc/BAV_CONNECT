// Original voxel geometry, rendered by orthographic 3D projection onto Canvas 2D.
// All faces are reprojected and depth-sorted when the camera or scene moves.
export function campus(canvas, { paused = false, onPause = () => {} } = {}) {
  const c = canvas.getContext('2d');
  const world = [], tau = Math.PI * 2;
  let angle = .66, elevation = .42, drag = null, last = 0, resumeAt = 0, raf = 0, visible = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let dirty = true;
  const box = (x,y,z,w,h,d,color) => world.push({x,y,z,w,h,d,color});
  const color = (hex, f) => {
    const n = parseInt(hex.slice(1),16);
    return 'rgb('+[n>>16&255,n>>8&255,n&255].map(v=>Math.min(255,Math.round(v*f))).join(',')+')';
  };
  // Stepped, compact campus diorama.
  box(-4.8,-.69,-3.45,9.6,.24,6.9,'#55638b');
  box(-4.7,-.45,-3.35,9.4,.45,6.7,'#b4bed4');
  box(-4.54,0,-3.19,9.08,.12,6.38,'#dbe3df');
  for(let i=0;i<6;i++) for(let j=0;j<4;j++) {
    box(-3.9+i*1.3,.12,-2.6+j*1.3,1.24,.025,1.24,(i+j)%2?'#e4e9e6':'#dce5e3');
  }
  const groundCount=world.length;
  // Low green planters and voxel foliage.
  function plant(x,z) {
    box(x-.42,.14,z-.42,.84,.42,.84,'#8396b4');
    box(x-.33,.56,z-.33,.66,.11,.66,'#848473');
    box(x-.10,.62,z-.10,.20,.68,.20,'#a58267');
    box(x-.48,1.12,z-.43,.96,.54,.86,'#72ab94');
    box(x-.34,1.64,z-.31,.68,.39,.62,'#90c3a6');
    box(x-.54,1.30,z-.16,.29,.35,.45,'#98c9a9');
    box(x+.30,1.18,z-.35,.28,.33,.49,'#609b88');
  }
  plant(-3.75,-2.38); plant(3.7,2.35);
  // Study/exchange table and benches.
  for(const x of [-.89,.66]) for(const z of [-.60,.36]) box(x,.14,z,.18,1.05,.18,'#77859b');
  box(-1.12,1.17,-.78,2.24,.18,1.56,'#c8a77d');
  box(-1.12,1.35,-.78,2.24,.09,1.56,'#ecd3ac');
  function book(x,y,z,col,w=.57,d=.39){
    box(x,y,z,w,.11,d,col);box(x+.035,y+.025,z+.03,w-.07,.064,d-.04,'#f6eddf');box(x,y+.10,z,w,.035,d,col);
  }
  book(-.66,1.45,.03,'#675ec4');
  book(-.61,1.58,.02,'#69a9ca',.55,.38);
  book(.25,1.45,-.49,'#ec9e6e',.66,.43);
  // Laptop: stepped open lid, keyboard, screen details.
  box(.13,1.45,.13,.74,.061,.55,'#9caac2');
  box(.16,1.51,.16,.68,.035,.35,'#d0d9e7');
  for(let i=0;i<5;i++) box(.20+i*.12,1.545,.19,.075,.012,.18,'#798ca7');
  box(.13,1.51,.60,.74,.52,.075,'#5c6e90');
  box(.19,1.57,.585,.62,.38,.022,'#a8cdec');
  box(.24,1.80,.56,.18,.085,.018,'#f2f5fa');
  box(.24,1.69,.56,.42,.055,.018,'#c4dff3');
  // Local coordinates rotate the students as groups around the table.
  function student(x,z,turn,shirt,pants,hair,skin,bag,pose=0) {
    const co=Math.round(Math.cos(turn)),si=Math.round(Math.sin(turn));
    const put=(u,y,v,w,h,d,col)=>{
      const pts=[[u,v],[u+w,v],[u,v+d],[u+w,v+d]].map(([i,j])=>[x+i*co-j*si,z+i*si+j*co]);
      const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);
      box(Math.min(...xs),y,Math.min(...zs),Math.max(...xs)-Math.min(...xs),h,Math.max(...zs)-Math.min(...zs),col);
    };
    // Feet, legs, torso, collar and sleeves.
    for(const u of [-.40,.07]){
      put(u,.14,-.26,.33,.16,.64,'#e9edf1');put(u,.30,-.19,.33,.94,.43,pants);
      put(u,.88,-.195,.33,.06,.44,colorFix(pants,.85));
    }
    put(-.44,1.21,-.28,.88,.86,.60,shirt);
    put(-.36,1.17,-.29,.72,.10,.62,colorFix(shirt,.88));
    put(-.14,2.02,-.16,.28,.20,.34,skin);
    put(-.32,1.94,.32,.64,.13,.025,colorFix(shirt,1.12));
    for(const side of [-1,1]){
      const u=side<0?-.69:.44;
      put(u,1.62,-.22,.25,.43,.48,shirt);
      if(pose===side){
        put(u,1.48,.02,.25,.27,.65,skin);
        put(u+.03,1.45,.61,.20,.23,.31,skin);
      } else {
        put(u+.025,1.17,-.14,.20,.47,.34,skin);
      }
    }
    // Backpack with visible straps/pocket.
    put(-.38,1.35,-.62,.76,.67,.37,bag);
    put(-.29,1.39,-.73,.58,.32,.13,colorFix(bag,.86));
    put(-.22,2.00,-.50,.44,.11,.25,colorFix(bag,1.13));
    for(const u of [-.34,.24]) put(u,1.45,.319,.09,.51,.035,colorFix(bag,.8));
    // Head with pixelated hair, ears, brows and face.
    put(-.43,2.17,-.37,.86,.77,.78,skin);
    put(-.48,2.74,-.42,.96,.25,.88,hair);
    put(-.47,2.36,-.42,.14,.42,.73,hair);
    put(.33,2.40,-.42,.15,.40,.32,hair);
    put(-.43,2.28,-.45,.86,.50,.14,hair);
    put(-.38,2.63,.36,.34,.18,.10,hair);
    put(-.04,2.72,.36,.30,.11,.10,hair);
    put(-.50,2.40,-.05,.09,.20,.22,skin);put(.41,2.40,-.05,.09,.20,.22,skin);
    for(const u of [-.25,.13]) {put(u,2.48,.415,.12,.12,.035,'#3e3c50');put(u,2.63,.415,.15,.045,.026,hair)}
    put(-.06,2.28,.42,.14,.045,.026,'#b87369');
    if(pose===1) {
      // One student is holding a blue book out for exchange.
      put(.40,1.38,.83,.36,.15,.55,'#6188c5');put(.44,1.40,.87,.28,.085,.47,'#f2eade');put(.40,1.53,.83,.36,.045,.55,'#6188c5');
    }
  }
  function colorFix(hex,f){const n=parseInt(hex.slice(1),16);return '#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.min(255,Math.round(v*f)).toString(16).padStart(2,'0')).join('')}
  student(-2.25,0,-Math.PI/2,'#777bd8','#465b7b','#493e40','#e9b693','#8c9bc4',1);
  student(2.25,.05,Math.PI/2,'#69a996','#56657c','#443a43','#edc09f','#b7a0d5',-1);
  student(.12,-2.08,0,'#e7ae7d','#63738d','#5d453f','#f2c7a5','#727ec4',1);
  // A book crate beside the table.
  box(-2.65,.14,2.01,.96,.55,.69,'#9aabc9');
  box(-2.58,.69,2.08,.82,.09,.55,'#d5ddea');
  book(-2.54,.78,2.15,'#9a7bc0',.62,.36);
  book(-2.49,.915,2.18,'#79a9ad',.48,.31);
  // Cache all faces, then project every frame. This permits 360-degree viewing.
  const faces=[];
  for(const [index,o] of world.entries()) {
    const {x,y,z,w,h,d,color:base}=o,X=x+w,Y=y+h,Z=z+d;
    const push=(pts,n,f)=>faces.push({pts,n,layer:index<groundCount?0:1,fill:color(base,f),center:pts.reduce((a,p)=>a.map((v,i)=>v+p[i]/4),[0,0,0])});
    push([[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]],[1,0,0],.82);
    push([[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]],[-1,0,0],.87);
    push([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],[0,0,1],.94);
    push([[x,y,z],[x,Y,z],[X,Y,z],[X,y,z]],[0,0,-1],.75);
    push([[x,Y,z],[x,Y,Z],[X,Y,Z],[X,Y,z]],[0,1,0],1.10);
  }
  let W=1,H=1;
  const resize=()=>{const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.8);W=canvas.width=Math.max(1,Math.round(r.width*dpr));H=canvas.height=Math.max(1,Math.round(r.height*dpr));dirty=true;draw()};
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  const visibility=new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true},{threshold:0});visibility.observe(canvas);
  function draw(){
    const co=Math.cos(angle),si=Math.sin(angle),ce=Math.cos(elevation),se=Math.sin(elevation),scale=Math.min(W/12.75,H/8.15);
    const ox=W*.50,oy=H*.57;
    c.clearRect(0,0,W,H);
    const project=([x,y,z])=>[ox+(x*co-z*si)*scale,oy+((x*si+z*co)*se-y*ce)*scale];
    const depth=([x,y,z])=>(x*si+z*co)*ce+y*se;
    const eye=[si*ce,se,co*ce];
    // Soft elliptical grounding shadow.
    c.save();c.translate(ox,H*.715);c.scale(1,.27);const grad=c.createRadialGradient(0,0,0,0,0,scale*5.6);grad.addColorStop(0,'rgba(48,49,97,.25)');grad.addColorStop(1,'rgba(48,49,97,0)');c.fillStyle=grad;c.fillRect(-scale*5.6,-scale*5.6,scale*11.2,scale*11.2);c.restore();
    const sorted=faces.filter(f=>f.n.reduce((s,v,i)=>s+v*eye[i],0)>.001).map(f=>[depth(f.center),f]).sort((a,b)=>a[1].layer-b[1].layer||a[0]-b[0]);
    for(const [,f] of sorted){c.beginPath();f.pts.forEach((p,i)=>{const [u,v]=project(p);i?c.lineTo(u,v):c.moveTo(u,v)});c.closePath();c.fillStyle=f.fill;c.strokeStyle=f.fill;c.lineWidth=.65;c.fill();c.stroke()}
  }
  function tick(now){
    if(!canvas.isConnected){observer.disconnect();visibility.disconnect();return}
    const dt=Math.min((now-(last||now))/1000,.04);last=now;
    if(visible&&!document.hidden&&!paused&&!reduce.matches&&!drag&&now>resumeAt){angle=(angle+dt*.13)%tau;dirty=true}
    if(visible&&dirty){draw();dirty=false}
    raf=requestAnimationFrame(tick);
  }
  function hold(){resumeAt=performance.now()+4400;dirty=true}
  canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,a:angle,el:elevation};canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging');hold()});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;angle=(drag.a+(e.clientX-drag.x)*.009)%tau;elevation=Math.max(.20,Math.min(.72,drag.el-(e.clientY-drag.y)*.004));hold()});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=null;canvas.classList.remove('dragging');hold()});
  canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')angle-=.20;else if(e.key==='ArrowRight')angle+=.20;else elevation=Math.max(.20,Math.min(.72,elevation+(e.key==='ArrowUp'?.07:-.07)));hold()});
  resize();raf=requestAnimationFrame(tick);
  return {toggle(){paused=!paused;dirty=true;onPause(paused);return paused},reset(){angle=.66;elevation=.42;hold()},rotate(d){angle+=d;hold()},destroy(){cancelAnimationFrame(raf);observer.disconnect();visibility.disconnect()}};
}
