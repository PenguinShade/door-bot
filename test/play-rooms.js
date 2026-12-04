// Plays each room headless with a stubbed page and prints where the robot ends up.
// Run: node test/play-rooms.js   (every "end" line should say win=true)
const noop=()=>{};
const ctx=new Proxy({}, {get:(t,k)=>k==='createLinearGradient'?()=>({addColorStop:noop}):noop, set:()=>true});
const el=()=>({getContext:()=>ctx,style:{},addEventListener:noop,dataset:{},classList:{add:noop,remove:noop,contains:()=>false},focus:noop});
global.window=global; global.document={getElementById:el,querySelectorAll:()=>[],addEventListener:noop,body:el(),documentElement:el()};
global.addEventListener=noop; global.matchMedia=()=>({matches:false}); global.innerWidth=960; global.innerHeight=560;
global.requestAnimationFrame=noop; Object.defineProperty(global,'navigator',{value:{getGamepads:()=>[]},configurable:true});
let src=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]*)<\/script>/)[1]+'\n;global.T_={update,draw,keys,kq:()=>kq,pushKey:k=>{kq.push(k)},LEVELS};';
eval(src);
const G=window.__game, {update,draw,keys,pushKey,LEVELS}=global.T_;
for(const L of LEVELS) for(const r of L.map) if(r.length!==24||L.map.length!==14) console.log('BAD ROW',L.name,r.length);
const run=s=>{for(let i=0;i<s*60;i++){update(1/60);} draw();};
const tap=k=>{pushKey(k);update(1/60);};
const st=()=>`x=${Math.round(G.p.x)} y=${Math.round(G.p.y)} lvl=${G.levelIdx} win=${G.winT>0}`;
tap('Space'); run(.1);
// L1 with keys
G.load(0); tap('KeyX'); keys.ArrowLeft=true; run(.05); tap('KeyZ'); run(1.2); keys.ArrowLeft=false;
console.log('L1 after door', st(), JSON.stringify(G.portals));
keys.ArrowLeft=true; run(.6); keys.ArrowLeft=false; console.log('L1 end', st());
// L2: shoot up through glass, door under feet
G.load(1); keys.ArrowRight=true; run(.9); keys.ArrowRight=false; keys.ArrowUp=true; tap('KeyZ'); keys.ArrowUp=false; keys.ArrowDown=true; tap('KeyX'); keys.ArrowDown=false; run(1);
console.log('L2 after', st(), JSON.stringify(G.portals)); keys.ArrowRight=true; run(2.5); keys.ArrowRight=false; console.log('L2 end', st());
// L3 loop
G.load(2); G.portals.b={tx:11,ty:12,nx:0,ny:-1}; G.portals.r={tx:11,ty:0,nx:0,ny:1}; G.p.x=11.5*40; run(3); console.log('L3 loop', st(), 'vy', Math.round(G.p.vy));
// L4 fling: walk off tower onto floor door
G.load(3); keys.ArrowLeft=true; run(.05); tap('KeyZ'); keys.ArrowLeft=false; console.log('L4 door', JSON.stringify(G.portals.b));
keys.ArrowRight=true; let landed=null; for(let i=0;i<90;i++){update(1/60); if(G.p.ground&&G.p.y>400&&!landed) landed=Math.floor(G.p.x/40);} keys.ArrowRight=false; console.log('L4 walk-off lands col', landed, st());
G.load(3); G.portals.b={tx:0,ty:2,nx:1,ny:0}; G.portals.r={tx:landed,ty:12,nx:0,ny:-1}; keys.ArrowRight=true; run(3); keys.ArrowRight=false; console.log('L4 fling end', st());
G.load(3); G.portals.b={tx:0,ty:2,nx:1,ny:0}; G.portals.r={tx:landed,ty:12,nx:0,ny:-1}; keys.ArrowRight=true; run(.75); keys.ArrowRight=false; run(2.5); console.log('L4 fling no-hold end', st());
G.load(3); keys.ArrowRight=true; run(.35); tap('Space'); keys.Space=true; run(2); keys.ArrowRight=false; keys.Space=false; console.log('L4 plain jump (should fail)', st());
// L5 pop
G.load(4); keys.ArrowRight=true; landed=null; for(let i=0;i<120;i++){update(1/60); if(G.p.ground&&G.p.y>440&&!landed){landed=Math.floor(G.p.x/40);break;}} keys.ArrowRight=false; console.log('L5 lands col', landed);
G.load(4); G.portals.b={tx:landed,ty:12,nx:0,ny:-1}; G.portals.r={tx:16,ty:12,nx:0,ny:-1}; keys.ArrowRight=true; for(let i=0;i<60;i++){update(1/60); if(G.p.x>15*40) break;} keys.ArrowRight=false; run(.25); keys.ArrowRight=true; run(1.5); keys.ArrowRight=false; console.log('L5 end', st());
// L6
G.load(5); keys.ArrowLeft=true; run(.4); keys.Space=true; tap('Space'); run(.8); tap('Space'); run(.8); keys.Space=false; run(.3); tap('KeyZ'); keys.ArrowLeft=false; console.log('L6 on platform', st(), JSON.stringify(G.portals.b));
keys.ArrowRight=true; run(.05); keys.ArrowRight=false; tap('KeyX'); console.log('L6 red', JSON.stringify(G.portals.r));
keys.ArrowLeft=true; run(1); keys.ArrowLeft=false; console.log('L6 in booth', st()); keys.ArrowLeft=true; run(1.2); keys.ArrowLeft=false; keys.ArrowRight=true; run(5); console.log('L6 back', st()); 

// L5 again, jumping off the platform with a quick tap (jump button not held)
G.load(4); G.portals.b={tx:9,ty:12,nx:0,ny:-1}; G.portals.r={tx:16,ty:12,nx:0,ny:-1};
keys.ArrowRight=true; run(.45); tap('Space');
for(let i=0;i<150&&!(G.winT>0);i++){update(1/60); if(G.p.x>9.5*40&&G.p.x<12*40){G.p.x=9.5*40;G.p.vx=0;keys.ArrowRight=false;} if(G.p.x>15*40) keys.ArrowRight=true;}
keys.ArrowRight=false; console.log('L5 jump-in end', st());
