// Plays each room headless with a stubbed page and prints where the robot ends up.
// Run: node test/play-rooms.js   (every "end" line should say win=true)
const noop=()=>{};
const ctx=new Proxy({}, {get:(t,k)=>k==='createLinearGradient'?()=>({addColorStop:noop}):noop, set:()=>true});
const el=()=>({getContext:()=>ctx,style:{},addEventListener:noop,dataset:{},classList:{add:noop,remove:noop,contains:()=>false},focus:noop});
global.window=global; global.document={getElementById:el,querySelectorAll:()=>[],addEventListener:noop,body:el(),documentElement:el()};
global.addEventListener=noop; global.matchMedia=()=>({matches:false}); global.innerWidth=960; global.innerHeight=560;
global.requestAnimationFrame=noop; global.setInterval=noop; Object.defineProperty(global,'navigator',{value:{getGamepads:()=>[]},configurable:true});
let src=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]*)<\/script>/)[1]+'\n;global.T_={update,draw,keys,kq:()=>kq,pushKey:k=>{kq.push(k)},LEVELS};';
eval(src);
const G=window.__game, {update,draw,keys,pushKey,LEVELS}=global.T_;
for(const L of [...G.SOLO,...G.COOP]) for(const r of L.map) if(r.length!==24||L.map.length!==14) console.log('BAD ROW',L.name,r.length);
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

// ---- rooms 7 to 12
const hold=(k,s)=>{keys[k]=true; run(s); keys[k]=false;};
const until=(fn,max=600)=>{for(let i=0;i<max;i++){update(1/60); if(fn()) return true;} return false;};
// 7 Boing: walk onto the pad, hold right
G.load(6); keys.ArrowRight=true; console.log('R7 end', until(()=>G.winT>0), st()); keys.ArrowRight=false;
// 8 Heavy box
G.load(7); keys.ArrowRight=true; until(()=>G.p.x>6.4*40); tap('KeyC'); until(()=>G.p.x>12.4*40); keys.ArrowRight=false; tap('KeyC'); run(.5);
console.log('R8 box on button', G.hOpen, Math.floor(G.boxes[0].x/40)); keys.ArrowRight=true; console.log('R8 end', until(()=>G.winT>0), st()); keys.ArrowRight=false;
G.load(7); keys.ArrowRight=true; run(5); keys.ArrowRight=false; console.log('R8 without box (should be false)', G.winT>0, st());
G.load(7); keys.ArrowRight=true; until(()=>G.p.x>12.4*40); keys.ArrowRight=false; G.p.vx=0; run(.2); tap('KeyX'); { let n=0; for(let a=0;a<360;a+=2){ const c=G.cast(G.p.x,G.p.y,Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)); if(c.ok) n++; } console.log('R8 standing on the button with the gate open', G.hOpen, 'door from a shot through it', JSON.stringify(G.portals.r), 'shots in any direction that make a door (should be 0):', n); }
// 9 Special delivery
G.load(8); keys.ArrowRight=true; until(()=>G.p.x>10.3*40); keys.ArrowRight=false; tap('KeyC');
keys.ArrowLeft=true; until(()=>G.p.x<300); keys.Space=true; tap('Space'); run(.8); tap('Space'); run(.8); keys.Space=false; run(.4); keys.ArrowLeft=false; tap('KeyC'); keys.ArrowLeft=true; run(.03); tap('KeyZ'); keys.ArrowLeft=false;
keys.ArrowRight=true; run(.05); keys.ArrowRight=false; tap('KeyX'); tap('KeyC'); console.log('R9 box set down for the two shots, then picked up', G.boxes[0].held===G.p); console.log('R9 doors', JSON.stringify(G.portals));
keys.ArrowLeft=true; until(()=>G.p.x>800); until(()=>G.p.x<18.6*40); keys.ArrowLeft=false; tap('KeyC'); run(.5); console.log('R9 gate', G.hOpen);
keys.ArrowRight=true; until(()=>G.p.x<200); console.log('R9 end', until(()=>G.winT>0), st(), 'gate', G.hOpen); keys.ArrowRight=false;
// 10 Bounce shot: bounce, shoot right near the top
G.load(9); keys.ArrowLeft=true; run(.05); keys.ArrowLeft=false; tap('KeyZ'); keys.ArrowRight=true; until(()=>G.p.x>4.6*40); keys.ArrowRight=false; G.p.vx=0;
let pk=999; until(()=>{pk=Math.min(pk,G.p.y); return G.p.vy<0&&G.p.vy>-150;}); tap('KeyX'); console.log('R10 peak', Math.round(pk), 'red', JSON.stringify(G.portals.r));
keys.ArrowLeft=true; until(()=>G.p.x>800,900); keys.ArrowLeft=false; console.log('R10 end', until(()=>G.winT>0,300), st());
G.load(9); keys.ArrowRight=true; run(6); keys.ArrowRight=false; console.log('R10 just bouncing (should be false)', G.winT>0);
// 11 Faster and faster
G.load(10); hold('ArrowRight',.6); keys.ArrowUp=true; tap('KeyZ'); keys.ArrowUp=false; keys.ArrowDown=true; tap('KeyX'); keys.ArrowDown=false;
keys.ArrowLeft=true; run(.02); keys.ArrowLeft=false; G.p.vx=0; G.p.x=(Math.floor(G.p.x/40)+.5)*40;
let n=0; until(()=>{ if(G.p.vy>1200&&G.p.y<170&&G.p.y>50){tap('KeyZ'); return true;} return false;},900); console.log('R11 blue', JSON.stringify(G.portals.b), 'vy', Math.round(G.p.vy));
until(()=>G.p.x<100,300); console.log('R11 exit speed', Math.round(G.p.vx)); keys.ArrowRight=true; console.log('R11 end', until(()=>G.winT>0,400), st()); keys.ArrowRight=false;
G.load(10); G.portals.b={tx:0,ty:2,nx:1,ny:0}; G.portals.r={tx:3,ty:12,nx:0,ny:-1}; keys.ArrowRight=true; tap('Space'); run(4); keys.ArrowRight=false; console.log('R11 slow walk-in (should be false)', G.winT>0);
// ---- right-stick aiming
G.load(0); G.in_.aim={x:Math.SQRT1_2,y:-Math.SQRT1_2}; G.shoot('b'); console.log('aim up-right from start', JSON.stringify(G.portals.b));
G.in_.aim={x:-1,y:0}; G.shoot('r'); console.log('aim left', JSON.stringify(G.portals.r)); G.in_.aim=null;
G.load(9); let hits=0; for(let x=60;x<660;x+=10) for(let a=0;a<90;a+=.5){ G.p.x=x; G.p.y=463; G.in_.aim={x:Math.cos(a*Math.PI/180),y:-Math.sin(a*Math.PI/180)}; G.portals.r=null; G.shoot('r'); if(G.portals.r&&G.portals.r.tx===23) hits++; }
G.in_.aim=null; console.log('R10 floor shots that reach the far wall:', hits);

// ---- room 11: no door on the ceiling over the ledge
G.load(10); let over=0; for(let x=60;x<500;x+=8) for(let a=1;a<180;a+=.5){ G.p.x=x; G.p.y=463; G.in_.aim={x:Math.cos(a*Math.PI/180),y:-Math.sin(a*Math.PI/180)}; G.portals.r=null; G.shoot('r'); const q=G.portals.r; if(q&&(q.tx>=12||(q.nx===-1))) over++; }
G.in_.aim=null; console.log('R11 doors reachable over or on the ledge (should be 0):', over);
// ---- room 12 Light the way
G.load(11); run(.1); console.log('R12 gate before (should be false)', G.open.H);
G.in_.aim={x:Math.SQRT1_2,y:-Math.SQRT1_2}; G.p.x=357; G.shoot('b'); G.in_.aim=null; console.log('R12 45-degree shot', JSON.stringify(G.portals.b));
G.portals.r={tx:8,ty:12,nx:0,ny:-1}; G.p.x=500; run(.1); console.log('R12 gate with light', G.open.H);
keys.ArrowRight=true; console.log('R12 end', until(()=>G.winT>0,600), st()); keys.ArrowRight=false;
G.load(11); G.portals.b={tx:17,ty:3,nx:-1,ny:0}; G.portals.r={tx:7,ty:12,nx:0,ny:-1}; run(.1); console.log('R12 door one square off (should be false)', G.open.H);
// ---- room 13 Box drop
G.load(12); keys.ArrowRight=true; until(()=>G.p.x>5.3*40); keys.ArrowRight=false; run(.2); keys.ArrowDown=true; tap('KeyX'); keys.ArrowDown=false; run(.1);
console.log('R13 red under box', JSON.stringify(G.portals.r), 'box col', Math.floor(G.boxes[0].x/40));
keys.ArrowRight=true; until(()=>G.p.x>317); keys.ArrowRight=false; G.p.x=317; G.p.vx=0; tap('KeyX'); console.log('R13 wall shot with gate shut (should stay on floor)', JSON.stringify(G.portals.r));
G.portals.r={tx:5,ty:12,nx:0,ny:-1};
keys.ArrowUp=true; keys.ArrowRight=true; tap('KeyZ'); keys.ArrowUp=false; keys.ArrowRight=false; G.p.vx=0; run(1.2);
console.log('R13 blue', JSON.stringify(G.portals.b), 'box col', Math.floor(G.boxes[0].x/40), 'row', Math.floor(G.boxes[0].y/40), 'gate', G.open.H);
G.p.x=317; keys.ArrowRight=true; run(.03); keys.ArrowRight=false; G.p.vx=0; tap('KeyX'); console.log('R13 red through open gate', JSON.stringify(G.portals.r));
keys.ArrowLeft=true; run(.03); keys.ArrowLeft=false; tap('KeyZ'); console.log('R13 blue near', JSON.stringify(G.portals.b));
keys.ArrowLeft=true; console.log('R13 end', until(()=>G.winT>0,600), st()); keys.ArrowLeft=false;
// ---- room 14 Power plant
G.load(13); G.portals.r={tx:9,ty:12,nx:0,ny:-1}; run(.2); G.portals.b={tx:18,ty:0,nx:0,ny:1}; run(1.2);
console.log('R14 box col', Math.floor(G.boxes[0].x/40), 'gate with box only (should be false)', G.open.H);
G.p.x=237; G.in_.aim={x:Math.SQRT1_2,y:-Math.SQRT1_2}; G.shoot('b'); G.in_.aim=null; console.log('R14 45-degree shot', JSON.stringify(G.portals.b));
G.p.x=300; G.portals.r={tx:5,ty:12,nx:0,ny:-1}; run(.2); console.log('R14 gate with box and light', G.open.H);
keys.ArrowLeft=true; G.p.x=180; console.log('R14 end', until(()=>G.winT>0,600), st()); keys.ArrowLeft=false;
// ---- two players: every room is new, and each player has their own pair of doors
G.setMode(2); const P=()=>G.players; const at=(q,c,r)=>{q.x=(c+.5)*40; q.y=(r+1)*40-17; q.vx=0; q.vy=0;};
const none=()=>{for(const k in G.portals) G.portals[k]=null;};
G.load(0); none(); const made=[]; for(const [k,d] of [['KeyZ','b1'],['KeyX','b2'],['KeyO','r1'],['KeyP','r2']]){ none(); pushKey(k); update(1/60); made.push(Object.keys(G.portals).filter(q=>G.portals[q]).join()===d); }
console.log('2P keys make P1 dark, P1 light, P2 dark, P2 light', made.join(' '));
G.load(0); none(); G.portals.b1={tx:0,ty:7,nx:1,ny:0}; G.portals.r2={tx:23,ty:7,nx:-1,ny:0}; keys.ArrowLeft=true; run(.5); keys.ArrowLeft=false;
console.log('2P a blue door and a red door do not link (P1 stays left)', P()[0].x<200);
G.portals.b2={tx:23,ty:7,nx:-1,ny:0}; G.portals.r2=null; keys.ArrowLeft=true; until(()=>P()[0].done,300); keys.ArrowLeft=false; console.log('C1 P1 through own pair to the exit', P()[0].done, 'P1 walks off again, not stuck', (run(.5), true));
// C2 Open sesame
G.load(1); run(.1); console.log('C2 gates shut at start', !G.open.H&&!G.open.h);
at(P()[0],6,11); run(.1); console.log('C2 P1 on button opens P2 gate only', G.open.H, G.open.h);
keys.KeyL=true; until(()=>P()[1].x>19.3*40,300); keys.KeyL=false; P()[1].vx=0; run(.1); console.log('C2 P2 walked to the far button, opens P1 gate', Math.floor(P()[1].x/40), G.open.h);
keys.ArrowLeft=true; until(()=>P()[0].done,400); keys.ArrowLeft=false; P()[0].vx=0; console.log('C2 P1 waits at exit', P()[0].done, 'win yet (should be false)', G.winT>0); keys.KeyL=true; until(()=>G.winT>0,300); keys.KeyL=false; console.log('C2 end', G.winT>0);
G.load(1); keys.KeyL=true; run(3); keys.KeyL=false; console.log('C2 P2 alone is stopped by the gate', Math.floor(P()[1].x/40)<17);
// C3 A door for a friend: P1 really climbs and shoots
G.load(2); keys.Space=true; keys.ArrowLeft=true; run(.25); tap('Space'); until(()=>P()[0].ground&&P()[0].y<400,120); keys.ArrowLeft=false; P()[0].vx=0; run(.1); tap('Space'); keys.ArrowLeft=true; until(()=>P()[0].ground&&P()[0].y<310,120); keys.ArrowLeft=false; keys.Space=false; run(.3);
console.log('C3 P1 on the slab', Math.round(P()[0].y)); keys.ArrowRight=true; run(.03); keys.ArrowRight=false; P()[0].vx=0; tap('KeyZ'); console.log('C3 dark blue through the window', JSON.stringify(G.portals.b1));
at(P()[0],8,11); keys.ArrowRight=true; run(.03); keys.ArrowRight=false; tap('KeyX'); console.log('C3 light blue along the floor', JSON.stringify(G.portals.b2));
keys.KeyL=true; until(()=>P()[1].y<320,400); keys.KeyL=false; run(.4); console.log('C3 P2 on the ledge', Math.floor(P()[1].x/40), Math.round(P()[1].y));
keys.KeyJ=true; until(()=>Math.floor(P()[1].x/40)===21,200); keys.KeyJ=false; P()[1].vx=0; run(.1); console.log('C3 P2 on the ledge button opens P1 gate', G.open.h);
at(P()[0],4,11); keys.ArrowLeft=true; until(()=>P()[0].done,300); keys.ArrowLeft=false; P()[0].vx=0; keys.KeyJ=true; until(()=>G.winT>0,300); keys.KeyJ=false; console.log('C3 end', G.winT>0);
G.load(2); let reach=0; for(let x=13.4*40;x<18.6*40;x+=8) for(let a=1;a<180;a+=.5){ const c=G.cast(x,463,Math.cos(a*Math.PI/180),-Math.sin(a*Math.PI/180)); if(c.ok&&c.tx===23) reach++; }
console.log('C3 shots from the red floor that reach the ledge wall (should be 0):', reach);
// C4 Box and buttons
G.load(3); run(.1); G.boxes[0].x=5.5*40; at(P()[1],16,11); run(.2); console.log('C4 box and P2 on buttons', G.open.H);
at(P()[0],9,11); run(.1); console.log('C4 P1 on the far button opens P2 gate', G.open.h); G.boxes[0].x=3.5*40; run(.2); console.log('C4 without the box (should be false)', G.open.H);
keys.KeyL=true; until(()=>P()[1].done,400); keys.KeyL=false; P()[1].vx=0; keys.ArrowRight=true; until(()=>G.winT>0,200); keys.ArrowRight=false; console.log('C4 end', G.winT>0);
// C5 Pass the light
G.load(4); run(.1); console.log('C5 before (should be false)', G.open.H);
G.portals.b1={tx:11,ty:3,nx:-1,ny:0}; G.portals.b2={tx:0,ty:7,nx:1,ny:0}; run(.1); console.log('C5 blue pair only (should be false)', G.open.H);
G.portals.r1={tx:23,ty:7,nx:-1,ny:0}; G.portals.r2={tx:20,ty:12,nx:0,ny:-1}; at(P()[1],18,11); run(.1); console.log('C5 light through both pairs', G.open.H);
none(); P()[0].x=117; P()[0].in.aim={x:Math.SQRT1_2,y:-Math.SQRT1_2}; let c=G.cast(P()[0].x,P()[0].y,Math.SQRT1_2,-Math.SQRT1_2); console.log('C5 45-degree shots', c.tx, c.ty, c.ok);
c=G.cast(203,463,-Math.SQRT1_2,-Math.SQRT1_2); console.log('  ', c.tx, c.ty, c.ok); c=G.cast(757,463,Math.SQRT1_2,-Math.SQRT1_2); console.log('  ', c.tx, c.ty, c.ok);
G.portals.b1={tx:11,ty:3,nx:-1,ny:0}; G.portals.b2={tx:0,ty:7,nx:1,ny:0}; G.portals.r1={tx:23,ty:7,nx:-1,ny:0}; G.portals.r2={tx:20,ty:12,nx:0,ny:-1}; at(P()[1],18,11); at(P()[0],4,11); run(.1);
keys.ArrowRight=true; keys.KeyJ=true; console.log('C5 end', until(()=>G.winT>0,500)); keys.ArrowRight=false; keys.KeyJ=false;
// C6 Fling a friend
G.load(5); run(.1); c=G.cast(P()[1].x,P()[1].y,-1,0); console.log('C6 red shoots the wall beside them', c.tx, c.ty, c.nx, c.ok);
c=G.cast(570,P()[1].y,-Math.SQRT1_2,Math.SQRT1_2); console.log('C6 red 45-degree shot down through the glass lands on', c.tx, c.ty, c.ok);
keys.ArrowRight=true; let land=null; for(let i=0;i<120;i++){update(1/60); if(P()[0].ground&&P()[0].y>440){land=Math.floor(P()[0].x/40);break;}} keys.ArrowRight=false; console.log('C6 blue walks off the tower and lands on col', land);
G.load(5); G.portals.r2={tx:12,ty:3,nx:1,ny:0}; G.portals.r1={tx:land,ty:12,nx:0,ny:-1}; keys.ArrowRight=true; until(()=>P()[0].x>520,200); console.log('C6 exit speed', Math.round(P()[0].vx)); until(()=>P()[0].ground&&P()[0].x>700,300); keys.ArrowRight=false; P()[0].vx=0; run(.3);
console.log('C6 blue lands on col', Math.floor(P()[0].x/40), 'y', Math.round(P()[0].y));
at(P()[0],22,5); run(.1); console.log('C6 blue on the ledge button opens the gate for red', G.open.h);
keys.KeyL=true; until(()=>P()[1].done,500); keys.KeyL=false; P()[1].vx=0; console.log('C6 red at exit', P()[1].done, 'win yet (should be false)', G.winT>0); keys.ArrowLeft=true; until(()=>G.winT>0,200); keys.ArrowLeft=false; console.log('C6 end', G.winT>0);
G.load(5); keys.KeyL=true; run(.3); keys.KeyU=true; tap('KeyU'); run(2); keys.KeyL=false; keys.KeyU=false; console.log('C6 red jumping from the platform misses the ledge', P()[1].y>300);
// ---- rooms 7-10: float streams and colour-locked panels
const shot=(door,...dirs)=>{for(const d of dirs) keys[d]=true; pushKey(door); update(1/60); for(const d of dirs) keys[d]=false;};
const walkTo=(n,key,fn,max=900)=>{keys[key]=true; const r=until(fn,max); keys[key]=false; P()[n].vx=0; return r;};
const col=b=>Math.floor(b.x/40), row=b=>Math.floor(b.y/40), R=n=>G.COOP.findIndex(l=>l.name===n), J=o=>JSON.stringify(o);
const hop=(n,dir,jump,fn)=>{const b=P()[n]; keys[dir]=true; keys[jump]=true; pushKey(jump); const r=until(()=>b.ground&&fn(b),200); keys[dir]=false; keys[jump]=false; b.vx=0; return r;};
const to=(n,x)=>{const b=P()[n], k=n?(b.x>x?'KeyJ':'KeyL'):(b.x>x?'ArrowLeft':'ArrowRight'); return walkTo(n,k,()=>Math.abs(b.x-x)<5,300);};
// C7 Going up
G.load(6); at(P()[0],2,11); run(3); console.log('C7 stream lifts P1 to the ceiling', Math.round(P()[0].y)<70);
keys.ArrowRight=true; until(()=>P()[0].ground&&P()[0].y<200,200); until(()=>Math.floor(P()[0].x/40)===7,200); keys.ArrowRight=false; P()[0].vx=0; run(.1);
console.log('C7 P1 on the top button opens the lower gate', Math.floor(P()[0].x/40), G.open.H);
walkTo(1,'KeyL',()=>Math.floor(P()[1].x/40)===13,300); pushKey('KeyH'); update(1/60); walkTo(1,'KeyL',()=>Math.floor(P()[1].x/40)===16,200); pushKey('KeyH'); run(.5);
console.log('C7 box on the far button opens the top gate', G.open.h);
walkTo(1,'KeyJ',()=>Math.abs(P()[1].x-100)<6); console.log('C7 P2 back through the gate to the stream', Math.round(P()[1].x)); until(()=>P()[1].y<70,300); console.log('C7 P2 floats to the top', Math.round(P()[1].y));
keys.KeyL=true; until(()=>P()[1].ground&&P()[1].y<200,200); keys.KeyL=false;
console.log('C7 P1 to an exit', walkTo(0,'ArrowRight',()=>P()[0].done), 'P2 to an exit', walkTo(1,'KeyL',()=>G.winT>0), 'C7 end', G.winT>0);
// C8 Bubble relay: blue caps the bubbles (blue panel), red sends them out of the red wall over the water
G.load(R('Bubble relay')); { const p=P()[0], q=P()[1];
walkTo(0,'ArrowRight',()=>p.x>215,100); shot('KeyX','ArrowDown'); console.log('C8 blue floor door', J(G.portals.b2));
walkTo(0,'ArrowLeft',()=>p.x<105,200); until(()=>p.y<60,400); shot('KeyZ','ArrowUp'); console.log('C8 blue, floating at the top, caps the bubbles on the blue panel', J(G.portals.b1));
until(()=>p.y<60&&p.x>200,600); walkTo(1,'KeyJ',()=>q.x<105,200); until(()=>q.y<60&&q.x>200,900); console.log('C8 both carried through to the top of the second stream, col', col(p), col(q));
shot('KeyP','KeyL'); console.log('C8 red shoots across the water to the red wall', J(G.portals.r2)); shot('KeyO','KeyI'); console.log('C8 red catches the bubbles overhead', J(G.portals.r1)); run(.2); console.log('C8 stream pieces with all four doors', G.streamSegs.length);
until(()=>p.x<380&&p.x>340&&q.x<380&&q.x>340&&p.y<80,1200); console.log('C8 both float over the water to the glass, col', col(p), col(q), 'no win yet', !(G.winT>0));
tap('Space'); run(.4); pushKey('KeyU'); update(1/60); console.log('C8 blue drops onto the blue exit', p.done, 'red drops and walks to the red exit', walkTo(1,'KeyL',()=>G.winT>0,120), 'C8 end', G.winT>0); }
G.load(R('Bubble relay')); { const p=P()[0], q=P()[1]; at(q,2,11); until(()=>q.y<60,400); shot('KeyO','KeyI'); console.log('C8 red cannot use the blue panel', G.portals.r1===null); at(p,2,11); until(()=>p.y<60,400); shot('KeyX','ArrowRight'); console.log('C8 blue cannot use the red wall', G.portals.b2===null); }
{ let reach=999; for (const row of [1,2]) for (const v of [260,1209,1500]) { G.load(R('Bubble relay')); const q=P()[1]; q.x=906.5; q.y=row*40+20; q.vx=-v; q.vy=0; keys.KeyJ=true; for(let i=0;i<120;i++){ const bx=q.x; update(1/60); if(q.x<300&&bx>300) break; reach=Math.min(reach,q.x); } keys.KeyJ=false; } console.log('C8 flying out of the red wall at any speed falls in the water before the island (edge at 493), nearest x', Math.round(reach), reach>493); }
// C9 Special delivery: the bubbles hold the box on the button over the water, and the light goes in along the top row
G.load(R('Special delivery')); { const p=P()[0], q=P()[1], bx=G.boxes[0];
run(.2); console.log('C9 start: target lit', G.receivers[0].lit, 'gate', G.open.h);
to(1,380); shot('KeyO','KeyI'); console.log('C9 red door over the light', J(G.portals.r1));
walkTo(1,'KeyJ',()=>q.x<105,300); until(()=>q.y<60,400); shot('KeyP','KeyJ'); console.log('C9 red, floating at the top, shoots the wall behind', J(G.portals.r2)); run(.2); console.log('C9 target lit', G.receivers[0].lit, 'gate still shut', !G.open.h);
pushKey('KeyU'); update(1/60); walkTo(1,'KeyL',()=>q.ground&&q.x>260,300);
walkTo(0,'ArrowLeft',()=>p.x<105,200); until(()=>p.y<60,400); walkTo(0,'ArrowRight',()=>p.ground&&p.x>150,120); console.log('C9 blue steps off the bubbles onto the shelf, row', row(p));
shot('KeyX','ArrowRight'); console.log('C9 blue shoots over the water from the shelf', J(G.portals.b2)); to(0,165); shot('KeyZ','ArrowUp','ArrowLeft'); console.log('C9 blue caps the bubbles from the shelf', J(G.portals.b1));
walkTo(0,'ArrowRight',()=>p.ground&&p.y>440,200); to(0,bx.x); pushKey('KeyC'); update(1/60); walkTo(0,'ArrowLeft',()=>p.x<127,300); pushKey('KeyC'); update(1/60); console.log('C9 blue sets the box down in the bubbles, blue stays out', Math.round(bx.x), row(p));
console.log('C9 the box floats onto the button', until(()=>G.open.h,900), 'and stays', (run(3), col(bx)), row(bx), 'gate', G.open.h, 'target still lit', G.receivers[0].lit);
console.log('C9 P1 to the exit', walkTo(0,'ArrowRight',()=>p.done,600), 'P2 to the exit', walkTo(1,'KeyL',()=>G.winT>0,600), 'C9 end', G.winT>0); }
G.load(R('Special delivery')); { const p=P()[0], bx=G.boxes[0]; G.portals.b1={tx:2,ty:0,nx:0,ny:1}; G.portals.b2={tx:23,ty:2,nx:-1,ny:0}; to(0,bx.x); pushKey('KeyC'); update(1/60); walkTo(0,'ArrowLeft',()=>p.x<105,300); until(()=>p.x>560&&p.x<640,900); run(.5); console.log('C9 blue riding along with the box is stuck over the water, col', col(p), 'holding', bx.held===p); pushKey('Space'); run(1); console.log('C9 jumping out: blue pops home, col', col(p), 'and the bubbles keep the box on the button, col', col(bx)); }
G.load(R('Special delivery')); { const p=P()[0], bx=G.boxes[0]; G.portals.b1={tx:0,ty:11,nx:1,ny:0}; G.portals.b2={tx:23,ty:2,nx:-1,ny:0}; to(0,bx.x); pushKey('KeyC'); update(1/60); walkTo(0,'ArrowLeft',()=>p.x>800,300); run(1.5); console.log('C9 walking the box through a door: both splash and pop home, col', col(p), col(bx), 'gate', G.open.h); }
G.load(R('Special delivery')); { const bx=G.boxes[0]; G.portals.b1={tx:2,ty:0,nx:0,ny:1}; G.portals.b2={tx:23,ty:2,nx:-1,ny:0}; bx.x=100; run(9); console.log('C9 box on the button without the light: gate (should be false)', G.open.h); G.portals.b2=null; run(1.5); console.log('C9 take the bubbles away and the box falls in and pops home, col', col(bx)); }
// C10 Four doors, one light: up from the floor, across through the window, down onto the target
G.load(R('Four portals, one light')); { const p=P()[0], q=P()[1], bx=G.boxes[0];
run(.2); console.log('C10 start: purple gate', G.open.h, 'exit gates', G.open.H);
at(q,18,11); shot('KeyP','KeyI'); console.log('C10 red shooting up from the target hits the shut gate: no door', G.portals.r2===null); at(q,14,11);
to(1,bx.x); shot('KeyP','KeyL'); shot('KeyO','KeyJ'); pushKey('KeyH'); update(1/60); console.log('C10 red makes the doors, then picks up the box:', bx.held===q, 'C10 red, holding the box, makes a door each side of the window', J(G.portals.r2), J(G.portals.r1));
walkTo(1,'KeyL',()=>q.x<400,200); console.log('C10 red walks in and is on the left, col', col(q), 'still holding', bx.held===q);
to(1,340); hop(1,'KeyJ','KeyU',b=>b.x<230); to(1,185); pushKey('KeyH'); run(.5); console.log('C10 red hops the block, box on the button opens the purple gate', col(bx), G.open.h);
to(1,225); hop(1,'KeyL','KeyU',b=>b.x>290); to(1,340); walkTo(1,'KeyJ',()=>q.x>500,200); console.log('C10 red hops back and walks home through the door, col', col(q));
to(0,340); hop(0,'ArrowLeft','Space',b=>b.x<230); to(0,220); shot('KeyZ','ArrowUp'); console.log('C10 blue door over the light', J(G.portals.b1));
hop(0,'ArrowRight','Space',b=>b.x>290); to(0,340); shot('KeyX','ArrowLeft'); console.log('C10 blue door on the block facing the window', J(G.portals.b2));
to(1,620); shot('KeyO','KeyL'); console.log('C10 red door where the light lands', J(G.portals.r1));
hop(1,'KeyL','KeyU',b=>b.x>730); to(1,740); shot('KeyP','KeyI'); console.log('C10 red door over the target', J(G.portals.r2)); run(.2);
console.log('C10 light on', G.receivers[0].lit, 'exit gates', G.open.H);
{ const keep=[bx.x,bx.y]; bx.x=420; bx.y=466; run(.2); console.log('C10 a box left on the floor in the beam: light off', !G.receivers[0].lit); bx.x=600; bx.y=300; run(.3); console.log('C10 without the box on the button (should be false)', G.open.H); Object.assign(bx,{x:keep[0],y:keep[1],vx:0,vy:0}); run(.5); }
hop(0,'ArrowLeft','Space',b=>b.x<230); to(0,200); keys.ArrowLeft=true; keys.Space=true; pushKey('Space'); const a=until(()=>p.done,200); keys.ArrowLeft=false; keys.Space=false;
to(1,770); keys.KeyL=true; keys.KeyU=true; pushKey('KeyU'); const b=until(()=>G.winT>0,200); keys.KeyL=false; keys.KeyU=false;
console.log('C10 P1 jumps into the blue alcove', a, 'P2 into the red alcove', b, 'C10 end', G.winT>0); }
G.load(R('Four portals, one light')); { run(.1); const hits={L:{},R:{}}; let alc=0;
for (const side of ['L','R']) for (let x = side==='L'?173:533; x <= (side==='L'?427:787); x += 3) for (let y = 463; y >= 356; y -= 9) { const cx=Math.floor(x/40); if ((cx===6||cx===17) && y>440) continue;
	for (let a = 0; a < 360; a += .5) { const c = G.cast(x, y, Math.cos(a*Math.PI/180), -Math.sin(a*Math.PI/180), side==='L'?0:1); if (!c.ok) continue; const ex=c.tx+c.nx, ey=c.ty+c.ny;
		if (ey===9 && (ex===1||ex===2||ex===21||ex===22)) alc++; if (side==='L' ? c.tx>=12 : c.tx<=11) hits[side][c.ty]=1; } }
console.log('C10 doors that open into a shut alcove (should be 0):', alc, 'rows a shot through the window can reach on the far side (floor level only):', Object.keys(hits.L).join(), Object.keys(hits.R).join()); }
G.setMode(1);
// ---- rooms 11-12: open walls, the players choose where doors go
G.setMode(2);
G.load(10); G.portals.b1={tx:2,ty:0,nx:0,ny:1}; G.portals.b2={tx:0,ty:1,nx:1,ny:0}; at(P()[0],2,11); run(8); console.log('C11 bridge without light: P1 stopped at the gate, col', Math.floor(P()[0].x/40), Math.round(P()[0].y));
at(P()[1],7,11); shot('KeyO','KeyL'); at(P()[1],10,11); shot('KeyP','KeyK'); at(P()[1],7,11); run(.3); console.log('C11 red doors', JSON.stringify(G.portals.r1), JSON.stringify(G.portals.r2), 'gate', G.open.h);
run(3); pushKey('Space'); run(1); console.log('C11 P1 rides on, drops at col', Math.floor(P()[0].x/40), 'and walks to the blue exit', walkTo(0,'ArrowLeft',()=>P()[0].done,120));
at(P()[1],2,11); run(10); pushKey('KeyU'); console.log('C11 end', until(()=>G.winT>0,200), G.winT>0);
G.load(10); G.portals.b1={tx:2,ty:0,nx:0,ny:1}; G.portals.b2={tx:0,ty:5,nx:1,ny:0}; at(P()[0],2,11); run(8); console.log('C11 a bridge at row 5 dead-ends at the wall', Math.floor(P()[0].x/40), P()[0].y>150);
G.load(10); G.portals.b1={tx:5,ty:12,nx:0,ny:-1}; G.portals.b2={tx:0,ty:1,nx:1,ny:0}; at(P()[0],7,11); walkTo(0,'ArrowLeft',()=>P()[0].ground&&P()[0].y>300&&P()[0].x<7*40-30,200); run(1); console.log('C11 walking through doors does not reach the upper floor', P()[0].y>300);
// C12
G.load(11); at(P()[0],2,11); run(3.5); keys.ArrowRight=true; run(.25); keys.ArrowRight=false; let land2=null; for(let i=0;i<90&&land2===null;i++){update(1/60); if(P()[0].ground) land2=Math.floor(P()[0].x/40);} console.log("C12 P1 steps out of the bubbles at the top and lands on col", land2);
G.portals.b1={tx:land2,ty:12,nx:0,ny:-1}; G.portals.b2={tx:0,ty:1,nx:1,ny:0}; at(P()[0],2,11); run(3.5); keys.ArrowRight=true; run(.25); keys.ArrowRight=false; until(()=>P()[0].ground,200); console.log('C12 fling lands P1 on the upper floor', Math.floor(P()[0].x/40), Math.round(P()[0].y));
G.load(11); G.portals.b1={tx:land2,ty:12,nx:0,ny:-1}; G.portals.b2={tx:0,ty:2,nx:1,ny:0}; at(P()[0],2,11); run(3.5); keys.ArrowRight=true; run(.25); keys.ArrowRight=false; run(2); console.log('C12 a row-2 exit is too low (stays down)', P()[0].y>200);
G.load(11); G.portals.b1={tx:4,ty:12,nx:0,ny:-1}; G.portals.b2={tx:0,ty:1,nx:1,ny:0}; at(P()[0],6,11); walkTo(0,'ArrowLeft',()=>P()[0].x<120,100); run(1.5); console.log('C12 walking in without the fall stays down', P()[0].y>200);
G.load(11); G.portals.b1={tx:land2,ty:12,nx:0,ny:-1}; G.portals.b2={tx:0,ty:1,nx:1,ny:0}; at(P()[0],2,11); run(3.5); keys.ArrowRight=true; run(.25); keys.ArrowRight=false; until(()=>P()[0].ground,200);
run(1); console.log('C12 alone, P1 is stopped by the shut gate at col', Math.floor(P()[0].x/40), 'gate', G.open.H);
at(P()[1],7,11); run(.2); console.log('C12 P2 holds the floor button, gate', G.open.H);
walkTo(0,'ArrowRight',()=>Math.abs(P()[0].x-G.boxes[0].x)<20,300); pushKey('KeyC'); update(1/60); walkTo(0,'ArrowLeft',()=>P()[0].x<350,300); pushKey('KeyC'); run(1.5); console.log('C12 P1 fetches the box and drops it off the edge, col', Math.floor(G.boxes[0].x/40), Math.round(G.boxes[0].y));
at(P()[1],4,11); Object.assign(G.boxes[0],{x:7.5*40,y:466,vx:0,vy:0}); run(.3); console.log('C12 box on the button holds the gate', G.open.H);
at(P()[0],12,3); at(P()[1],2,11); run(3.5); keys.KeyL=true; run(.25); keys.KeyL=false; until(()=>P()[1].ground,200); console.log('C12 P2 flings up too', Math.round(P()[1].y));
run(2); console.log('C12 P1 to an exit', walkTo(0,'ArrowRight',()=>P()[0].done), 'P2 to an exit', walkTo(1,P()[1].x>860?'KeyJ':'KeyL',()=>G.winT>0), 'C12 end', G.winT>0);
G.setMode(1);
// ---- rooms 13-17
G.setMode(2);
const fallFrom=(n,col,key)=>{at(P()[n],col,11); run(3.5); keys[key]=true; run(.25); keys[key]=false;};
// C13 Bounce higher: two sides, each makes the other's doors
G.load(12); at(P()[0],5,11); P()[0].y-=60; keys.ArrowLeft=true; run(3); keys.ArrowLeft=false; console.log('C13 the pad alone is not enough (stays down)', P()[0].y>240);
G.load(12); shot('KeyX','ArrowLeft'); at(P()[0],5,11); shot('KeyZ','ArrowUp'); console.log('C13 blue cannot make doors on their own side', G.portals.b1===null&&G.portals.b2===null);
shot('KeyO','KeyJ'); P()[1].x=643; shot('KeyP','KeyI','KeyJ'); console.log('C13 red makes both doors on the blue side', JSON.stringify(G.portals.r1), JSON.stringify(G.portals.r2));
at(P()[0],8,11); P()[0].x=317; shot('KeyZ','ArrowRight'); shot('KeyX','ArrowUp','ArrowRight'); console.log('C13 blue makes both doors on the red side', JSON.stringify(G.portals.b1), JSON.stringify(G.portals.b2));
keys.ArrowLeft=true; keys.KeyL=true; const ok13=until(()=>G.winT>0,600); keys.ArrowLeft=false; keys.KeyL=false; console.log('C13 each walks into their wall door, bounces and reaches their exit', P()[0].done, P()[1].done, 'C13 end', ok13);
// C14 Fall to rise: blue's exit is behind the gate, so red holds the floor button
G.load(13); fallFrom(0,1,'ArrowRight'); let l14=null; for(let i=0;i<90&&l14===null;i++){update(1/60); if(P()[0].ground) l14=Math.floor(P()[0].x/40);} console.log('C14 fall lands on col', l14);
const rise14=(n,side)=>{ G.portals.b1={tx:l14,ty:12,nx:0,ny:-1}; G.portals.b2={tx:15,ty:12,nx:0,ny:-1}; fallFrom(n,1,n?'KeyL':'ArrowRight'); until(()=>P()[n].y<120&&P()[n].x>560,200); const k=side<0?(n?'KeyJ':'ArrowLeft'):(n?'KeyL':'ArrowRight'); keys[k]=true; const ok=until(()=>P()[n].ground&&P()[n].y<200,200); keys[k]=false; P()[n].vx=0; return ok; };
console.log('C14 P1 up the chimney', rise14(0,1)); walkTo(0,'ArrowRight',()=>false,120); console.log('C14 alone, P1 is stopped by the gate at col', Math.floor(P()[0].x/40));
at(P()[1],11,11); run(.2); console.log('C14 P2 holds the button, P1 walks through to the blue exit', G.open.H, walkTo(0,'ArrowRight',()=>P()[0].done,200));
at(P()[1],8,11); run(.3); console.log('C14 P2 lets go: the gate shuts behind P1, who is still home', !G.open.H, P()[0].done);
console.log('C14 P2 up the chimney, landing on the left', rise14(1,-1), 'P2 to the red exit', walkTo(1,'KeyJ',()=>G.winT>0,200), 'C14 end', G.winT>0);
G.load(13); at(P()[0],11,11); at(P()[1],13,3); console.log('C14 the other way round: P2 reaches the red exit', walkTo(1,'KeyJ',()=>P()[1].done,200)); at(P()[0],16,3); walkTo(0,'ArrowRight',()=>false,120); console.log('C14 but P1 is shut out at col', Math.floor(P()[0].x/40), 'no win', !(G.winT>0));
G.load(13); G.portals.b1={tx:4,ty:12,nx:0,ny:-1}; G.portals.b2={tx:15,ty:12,nx:0,ny:-1}; at(P()[0],4,11); run(2); console.log('C14 stepping into the floor door without a fall stays down', P()[0].y>200);
// C15 Two lights
G.load(14); at(P()[0],20,6); shot('KeyX','ArrowRight'); console.log('C15 from the roof, a level shot reaches', JSON.stringify(G.portals.b2));
none(); G.portals.b1={tx:23,ty:3,nx:-1,ny:0}; G.portals.b2={tx:8,ty:0,nx:0,ny:1}; at(P()[0],3,11); run(.2); console.log('C15 one pair lights one target, gate (should be false)', G.receivers.map(r=>r.lit).join(), G.open.H);
G.portals.r1={tx:16,ty:0,nx:0,ny:1}; G.portals.r2={tx:23,ty:6,nx:-1,ny:0}; run(.2); console.log('C15 both pairs', G.receivers.map(r=>r.lit).join(), G.open.H);
at(P()[0],15,11); at(P()[1],14,11); console.log('C15 P1 to an exit', walkTo(0,'ArrowRight',()=>P()[0].done), 'P2', walkTo(1,'KeyL',()=>G.winT>0), 'C15 end', G.winT>0);
// C16 Shadow and doorstop
G.load(15); run(.2); console.log('C16 light on, orange gate shut', G.receivers[0].lit, G.kShut);
G.portals.b1={tx:15,ty:10,nx:-1,ny:0}; G.portals.b2={tx:1,ty:12,nx:0,ny:-1}; Object.assign(G.boxes[0],{x:200,y:420,vx:0,vy:0}); run(12); console.log('C16 box floats up into the beam', Math.floor(G.boxes[0].x/40), Math.round(G.boxes[0].y), 'light', G.receivers[0].lit, 'orange gate shut', G.kShut);
at(P()[1],3,11); run(.2); console.log('C16 P2 on the button opens the blue gate', G.open.H); at(P()[0],14,11); console.log('C16 P1 walks through both gates to the blue exit', walkTo(0,'ArrowRight',()=>P()[0].done,300));
console.log('C16 P2 leaves the button and walks to the red exit', walkTo(1,'KeyL',()=>G.winT>0,400), 'gate shut again', !G.open.H, 'C16 end', G.winT>0);
G.load(15); at(P()[0],3,11); run(.2); at(P()[0],6,11); run(.3); console.log('C16 nobody on the button: gate shuts', !G.open.H);
// C17 Loop the loop: blue's doors make the speed, red's doors make the way out
G.load(16); { const loopOut=(n,k)=>{ const p=P()[n]; let falls=0,last=p.y; for(let i=0;i<900;i++){ update(1/60); if(p.y<last-200) falls++; last=p.y; keys[k]=falls>=3&&p.x>100; if(p.ground&&p.y<200) break; } keys[k]=false; p.vx=0; return [falls, Math.floor(p.x/40), Math.round(p.y)]; };
console.log('C17 blue cannot use the red panel', !G.cast(443,463,-Math.SQRT1_2,-Math.SQRT1_2,0).ok, 'red cannot use the ceiling', !G.cast(180,463,0,-1,1).ok);
walkTo(1,'KeyJ',()=>P()[1].x<222,100); shot('KeyP','KeyK'); walkTo(1,'KeyL',()=>P()[1].x>=442,200); shot('KeyO','KeyI','KeyJ'); console.log('C17 red: floor door, then the red panel with an up-left shot from col 11', JSON.stringify(G.portals.r2), JSON.stringify(G.portals.r1));
shot('KeyZ','ArrowUp'); shot('KeyX','ArrowDown'); console.log('C17 blue: ceiling door, then a door under their own feet', JSON.stringify(G.portals.b1), JSON.stringify(G.portals.b2));
console.log('C17 blue falls three times, leans right and lands on the ledge [falls, col, y]', loopOut(0,'ArrowRight').join());
walkTo(1,'KeyJ',()=>P()[1].x<=346,200); keys.KeyU=true; pushKey('KeyU'); keys.KeyJ=true; until(()=>P()[1].y<300&&Math.floor(P()[1].x/40)===4,120); keys.KeyU=false; keys.KeyJ=false; console.log('C17 red jumps over the red door into the loop', Math.floor(P()[1].x/40));
console.log('C17 red loops and leans out the same way', loopOut(1,'KeyL').join());
console.log('C17 P1 to the blue exit', walkTo(0,P()[0].x>740?'ArrowLeft':'ArrowRight',()=>P()[0].done,300), 'P2', walkTo(1,P()[1].x>820?'KeyJ':'KeyL',()=>G.winT>0,300), 'C17 end', G.winT>0);
G.load(16); G.portals.r1={tx:0,ty:1,nx:1,ny:0}; G.portals.r2={tx:5,ty:12,nx:0,ny:-1}; G.portals.b1={tx:4,ty:0,nx:0,ny:1}; G.portals.b2={tx:4,ty:12,nx:0,ny:-1}; { const p=P()[0]; let falls=0,last=p.y; for(let i=0;i<600;i++){ update(1/60); if(p.y<last-200) falls++; last=p.y; keys.ArrowRight=falls>=1&&p.x>100; if(p.ground&&falls>=1) break; } keys.ArrowRight=false; console.log('C17 leaning out after one fall is too slow (lands on the floor)', p.y>400); }
G.load(16); G.portals.r1={tx:0,ty:1,nx:1,ny:0}; G.portals.r2={tx:6,ty:12,nx:0,ny:-1}; at(P()[1],4,11); keys.KeyL=true; keys.KeyU=true; pushKey('KeyU'); run(3); keys.KeyL=false; keys.KeyU=false; console.log('C17 red alone, jumping into the red floor door, stays down', P()[1].y>400);
{ let best=0; for(let fc=2;fc<=6;fc++) for(let pc=1;pc<=6;pc++){ if(pc===fc) continue; G.load(16); G.portals.b1={tx:fc,ty:12,nx:0,ny:-1}; G.portals.b2={tx:fc,ty:0,nx:0,ny:1}; const p=P()[0]; at(p,fc,11); let falls=0,last=p.y; for(let i=0;i<300&&falls<3;i++){ update(1/60); if(p.y<last-200) falls++; last=p.y; } G.portals.b2={tx:pc,ty:12,nx:0,ny:-1}; keys.ArrowRight=true; for(let i=0;i<200;i++){ update(1/60); if(p.ground) break; } keys.ArrowRight=false; if(p.y<400) best=Math.max(best,p.x); else best=Math.max(best,0); if(p.y<200) console.log('C17 EXPLOIT: blue alone pops up onto the ledge', fc, pc); } console.log('C17 blue alone, popping up out of a floor door, never reaches the ledge', best<507); }
}
// C18 One stream, two jobs
G.load(17); run(.2); console.log('C18 trapdoor shut at start', G.kShut);
G.portals.b1={tx:2,ty:0,nx:0,ny:1}; G.portals.b2={tx:0,ty:1,nx:1,ny:0}; G.portals.r1={tx:14,ty:11,nx:-1,ny:0}; G.portals.r2={tx:10,ty:12,nx:0,ny:-1}; at(P()[0],5,11); at(P()[1],7,11); Object.assign(G.boxes[0],{x:100,y:440,vx:0,vy:0}); run(12);
console.log('C18 box rides the bridge and is pinned in the beam, col', Math.floor(G.boxes[0].x/40), Math.round(G.boxes[0].y), 'trapdoor shut', G.kShut);
for(const n of [0,1]){ at(P()[n],2,11); run(10); pushKey(n?'KeyU':'Space'); run(1); console.log('C18 player', n+1, 'rides over and drops, col', Math.floor(P()[n].x/40), Math.round(P()[n].y)); walkTo(n,n?'KeyJ':'ArrowLeft',()=>P()[n].y>200&&P()[n].ground,300); console.log('C18 player', n+1, 'falls through the trapdoor', Math.floor(P()[n].x/40), Math.round(P()[n].y)); if(n===0) walkTo(0,'ArrowLeft',()=>P()[0].done,60); }
console.log('C18 P2 to the other exit', walkTo(1,'KeyL',()=>G.winT>0,60), 'C18 end', G.winT>0);
// C19 Bounce, box and beam
G.load(18); G.portals.r1={tx:23,ty:8,nx:-1,ny:0}; G.portals.r2={tx:23,ty:6,nx:-1,ny:0}; run(.2); console.log('C19 light bent back along the same wall hits the target', G.receivers[0].lit, 'gate without the box (should be false)', G.open.H);
for(const n of [0,1]){ G.portals.b1={tx:12,ty:0,nx:0,ny:1}; G.portals.b2={tx:5,ty:12,nx:0,ny:-1}; at(P()[n],5,11); const k=n?'KeyL':'ArrowRight'; run(.9); keys[k]=true; const ok=until(()=>P()[n].ground&&P()[n].y<240,240); keys[k]=false; P()[n].vx=0; console.log('C19 player', n+1, 'bounces up to the ledge', ok); }
walkTo(0,'ArrowRight',()=>Math.abs(P()[0].x-G.boxes[0].x)<20,200); pushKey('KeyC'); update(1/60); walkTo(0,'ArrowLeft',()=>P()[0].x<640,300); pushKey('KeyC'); run(1.5); console.log('C19 P1 drops the box off the ledge, it lands on col', Math.floor(G.boxes[0].x/40), Math.round(G.boxes[0].y));
Object.assign(G.boxes[0],{x:9.5*40,y:466,vx:0,vy:0}); run(.3); console.log('C19 box on the button, gate', G.open.H);
G.portals.b1={tx:12,ty:0,nx:0,ny:1}; G.portals.b2={tx:5,ty:12,nx:0,ny:-1}; at(P()[0],5,11); run(.9); keys.ArrowRight=true; until(()=>P()[0].ground&&P()[0].y<240,240); keys.ArrowRight=false;
console.log('C19 P1 to an exit', walkTo(0,'ArrowRight',()=>P()[0].done), 'P2', walkTo(1,'KeyL',()=>G.winT>0), 'C19 end', G.winT>0);
// C20 Shade and relay
G.load(19); run(.2); console.log('C20 orange gate shut at start', G.kShut); at(P()[1],9,11); shot('KeyO','KeyJ'); console.log('C20 red window shot from left of the blocks', JSON.stringify(G.portals.r1));
Object.assign(G.boxes[0],{x:11.5*40,y:346,vx:0,vy:0}); run(.5); console.log('C20 box on the tall block shades the beam, orange gate shut', G.kShut);
fallFrom(0,1,'ArrowRight'); let l22=null; for(let i=0;i<90&&l22===null;i++){update(1/60); if(P()[0].ground) l22=Math.floor(P()[0].x/40);}
for(const n of [0,1]){ G.portals.b1={tx:l22,ty:12,nx:0,ny:-1}; G.portals.b2={tx:7,ty:10,nx:-1,ny:0}; G.portals.r1={tx:0,ty:11,nx:1,ny:0}; G.portals.r2={tx:15,ty:12,nx:0,ny:-1}; const k=n?'KeyL':'ArrowRight'; fallFrom(n,1,k); until(()=>P()[n].y<120&&P()[n].x>560,200); const sk=n?'KeyJ':'ArrowRight'; keys[sk]=true; const ok=until(()=>P()[n].ground&&P()[n].y<200,200); keys[sk]=false; P()[n].vx=0; console.log('C20 player', n+1, 'through all four doors and up', ok); }
console.log('C20 P1 to an exit', walkTo(0,'ArrowRight',()=>P()[0].done), 'P2', walkTo(1,'KeyJ',()=>G.winT>0), 'C20 end', G.winT>0);
// ---- rooms 21-30: throwing, ball and hoop, watchers, mirror box, water, light bridges
G.setMode(2);
{
const hopOn=(n,jk,rk,x)=>{keys[jk]=true; pushKey(jk); walkTo(n,rk,()=>rk==='ArrowRight'||rk==='KeyL'?P()[n].x>x:P()[n].x<x,120); keys[jk]=false; until(()=>P()[n].ground,60);};
// 21 Catch!
G.load(R('Catch!')); let b=G.boxes[0];
walkTo(0,'ArrowRight',()=>Math.abs(P()[0].x-b.x)<20,200); pushKey('KeyC'); update(1/60); walkTo(0,'ArrowRight',()=>P()[0].x>380,200);
shot('KeyC','ArrowUp','ArrowRight'); let mx=0; until(()=>{mx=Math.max(mx,b.x); return b.ground&&Math.abs(b.vx)<5;},600); console.log('C21 lob from the bank: ball rests at col', col(b), 'x', Math.round(b.x), 'max x', Math.round(mx), 'held', !!b.held);
walkTo(1,b.x>P()[1].x?'KeyL':'KeyJ',()=>Math.abs(P()[1].x-b.x)<20,300); pushKey('KeyH'); update(1/60); console.log('C21 P2 picks it up', b.held===P()[1]);
walkTo(1,P()[1].x<780?'KeyL':'KeyJ',()=>Math.abs(P()[1].x-780)<5,300); shot('KeyH','KeyI'); until(()=>!!b.basket,200); console.log('C21 thrown up into the hoop', !!b.basket, 'gates', G.gateOpen);
console.log('C21 P1 to exit', walkTo(0,'ArrowLeft',()=>P()[0].done,400), 'P2', walkTo(1,'KeyL',()=>G.winT>0,400), 'C21 end', G.winT>0);
G.load(R('Catch!')); walkTo(0,'ArrowRight',()=>P()[0].y>500,300); run(.2); console.log('C21 walking into the water sends P1 home, col', col(P()[0]));
G.load(R('Catch!')); b=G.boxes[0]; walkTo(0,'ArrowRight',()=>Math.abs(P()[0].x-b.x)<20,200); pushKey('KeyC'); update(1/60); walkTo(0,'ArrowRight',()=>P()[0].x>380,200); pushKey('KeyC'); run(2); console.log('C21 a plain drop at the edge: ball col', col(b), 'no gate', !G.gateOpen);
// 22 Bonk!
G.load(R('Bonk!')); b=G.boxes[0]; const w=G.watchers[0];
walkTo(0,'ArrowRight',()=>Math.abs(P()[0].x-b.x)<20,200); pushKey('KeyC'); update(1/60); walkTo(0,'ArrowRight',()=>P()[0].x>184,200);
shot('KeyC','ArrowUp','ArrowRight'); until(()=>b.ground&&Math.abs(b.vx)<5,600); console.log('C22 lob over the water: box rests at col', col(b), Math.round(b.x), Math.round(b.y));
pushKey('KeyH'); update(1/60); console.log('C22 P2 picks up the box', b.held===P()[1], 'P2 seen so far', w.seen.join());
keys.KeyU=true; pushKey('KeyU'); walkTo(1,'KeyL',()=>P()[1].ground&&P()[1].y<400,120); keys.KeyU=false; console.log('C22 P2 on the block', col(P()[1]), Math.round(P()[1].y));
keys.KeyL=true; keys.KeyU=true; pushKey('KeyU'); until(()=>P()[1].ground&&P()[1].y<320,120); keys.KeyU=false; keys.KeyL=false; console.log('C22 P2 on the slab', col(P()[1]), Math.round(P()[1].y), 'home?', col(P()[1])===10);
walkTo(1,'KeyL',()=>P()[1].x>806,300); pushKey('KeyH'); until(()=>w.out,120); console.log('C22 box dropped off the end of the slab bonks the watcher', w.out, 'box col', col(b));
run(1); keys.KeyL=true; until(()=>P()[1].ground&&P()[1].y>440,200); keys.KeyL=false; walkTo(1,b.x>P()[1].x?'KeyL':'KeyJ',()=>Math.abs(P()[1].x-b.x)<20,300); pushKey('KeyH'); update(1/60);
walkTo(1,'KeyL',()=>col(P()[1])===22,300); pushKey('KeyH'); run(.6); console.log('C22 box on the button opens the gate for P1', G.open.H, col(b));
console.log('C22 P1 to exit', walkTo(0,'ArrowLeft',()=>P()[0].done,400), 'P2', walkTo(1,'KeyJ',()=>G.winT>0,400), 'C22 end', G.winT>0);
G.load(R('Bonk!')); at(P()[1],13,11); keys.KeyL=true; let far=0; until(()=>{far=Math.max(far,P()[1].x); return col(P()[1])===10&&far>560;},300); keys.KeyL=false; console.log('C22 running down the hall: zapped home after reaching x', Math.round(far), '(watcher at 820)');
G.load(R('Bonk!')); at(P()[1],12,9); keys.KeyL=true; keys.KeyU=true; pushKey('KeyU'); far=0; until(()=>{far=Math.max(far,P()[1].x); return col(P()[1])===10&&far>560;},300); keys.KeyL=false; keys.KeyU=false; console.log('C22 P2 can run along the slab and hop down behind the watcher, x', Math.round(far)); at(P()[1],16,11); run(.6); console.log('C22 but with the watcher awake, standing on the exit sends P2 home', col(P()[1])===10);
// 23 Got your back
G.load(R('Got your back')); const [b1,b2]=G.boxes, [wS,ws]=G.watchers;
console.log('C23 watchers', wS.dir, ws.dir, 'reach', (run(.1), Math.round(wS.reach)), Math.round(ws.reach));
at(P()[0],5,11); run(.5); console.log('C23 P1 in the hall is sent home', col(P()[0])===1);
walkTo(0,'ArrowRight',()=>Math.abs(P()[0].x-b1.x)<20,100); pushKey('KeyC'); update(1/60); keys.Space=true; pushKey('Space'); walkTo(0,'ArrowRight',()=>P()[0].x>128,120); keys.Space=false; until(()=>P()[0].ground,60); console.log('C23 P1 on the block with the box', col(P()[0]), b1.held===P()[0]);
shot('KeyC','ArrowUp','ArrowRight'); until(()=>wS.out||(b1.ground&&Math.abs(b1.vx)<5),400); console.log('C23 lob from the block: watcher on P1 side out', wS.out, 'box col', col(b1));

G.load(R('Got your back')); { const [c1,c2]=G.boxes, [vS,vs]=G.watchers;
walkTo(0,'ArrowRight',()=>Math.abs(P()[0].x-c1.x)<30,100); pushKey('KeyC'); update(1/60); hopOn(0,'Space','ArrowRight',128);
P()[0].in.aim={x:1,y:0}; G.grab(); P()[0].in.aim=null; until(()=>vS.out||(c1.ground&&Math.abs(c1.vx)<5),400); console.log('C23 flat stick throw from the block: watcher out', vS.out, 'box col', col(c1));
G.load(R('Got your back')); }
{ const [c1,c2]=G.boxes, [vS,vs]=G.watchers;
walkTo(1,'KeyJ',()=>Math.abs(P()[1].x-c2.x)<30,100); pushKey('KeyH'); update(1/60); hopOn(1,'KeyU','KeyJ',832); console.log('C23 P2 on their block', col(P()[1]), Math.round(P()[1].y), c2.held===P()[1]);
shot('KeyH','KeyI','KeyJ'); until(()=>vs.out||(c2.ground&&Math.abs(c2.vx)<5),400); console.log('C23 P2 lob: watcher on P2 side out', vs.out, 'box col', col(c2));
walkTo(0,'ArrowRight',()=>Math.abs(P()[0].x-c1.x)<30,100); pushKey('KeyC'); update(1/60); hopOn(0,'Space','ArrowRight',128); shot('KeyC','ArrowUp','ArrowRight'); until(()=>vS.out||(c1.ground&&Math.abs(c1.vx)<5),400); console.log('C23 P1 lob: watcher on P1 side out', vS.out);
console.log('C23 P1 to exit', walkTo(0,'ArrowRight',()=>P()[0].done,400), 'P2', walkTo(1,'KeyJ',()=>G.winT>0,400), 'C23 end', G.winT>0); }

// 24 Bridge of light
G.load(R('Bridge of light')); run(.1); console.log('C24 lamp nook: one square of bridge', J(G.bridgeSegs));
P()[0].x=165; shot('KeyZ','ArrowUp','ArrowLeft'); console.log('C24 nook door, shot from the floor', J(G.portals.b1));
walkTo(0,'ArrowRight',()=>P()[0].x>281,200); shot('KeyX','ArrowUp','ArrowLeft'); run(.1); console.log('C24 high door', J(G.portals.b2), 'bridge', J(G.bridgeSegs[1]));
run(.5); keys.Space=true; pushKey('Space'); run(1); keys.Space=false; console.log('C24 P1 cannot jump up to it', P()[0].y>400);
walkTo(1,'KeyL',()=>P()[1].x>250,100); shot('KeyP','KeyI'); shot('KeyO','KeyK'); console.log('C24 P2 lift doors', J(G.portals.r1), J(G.portals.r2));
until(()=>P()[1].ground&&P()[1].y<300,200); console.log('C24 P2 drops out of the ceiling onto the bridge', col(P()[1]), Math.round(P()[1].y));
console.log('C24 P2 walks the bridge to an exit', walkTo(1,'KeyL',()=>col(P()[1])===22&&P()[1].done,500));
walkTo(0,'ArrowLeft',()=>P()[0].y<300&&P()[0].ground,300); console.log('C24 P1 uses the lift too', Math.round(P()[0].y)); console.log('C24 P1 to an exit', walkTo(0,'ArrowRight',()=>G.winT>0,500), 'C24 end', G.winT>0);
// 25 Mirror, mirror
G.load(R('Mirror, mirror')); run(.1); console.log('C25 gate shut', !G.open.H);
P()[0].x=257; shot('KeyX','ArrowUp','ArrowRight'); P()[0].x=230; shot('KeyZ','ArrowDown','ArrowRight'); run(.1); console.log('C25 blue doors', J(G.portals.b1), J(G.portals.b2), 'target', G.receivers[0].lit);
{ const m=G.boxes[0]; walkTo(1,'KeyL',()=>Math.abs(P()[1].x-m.x)<20,200); pushKey('KeyH'); update(1/60); walkTo(1,'KeyJ',()=>P()[1].x<650,200); walkTo(1,'KeyL',()=>P()[1].x>=657,60); run(.2);
console.log('C25 P2 holds the mirror under the light, facing right', col(P()[1]), J(m.dir), 'target', G.receivers[0].lit, 'gate', G.open.H);
console.log('C25 P1 to exit', walkTo(0,'ArrowLeft',()=>P()[0].done,400)); pushKey('KeyH'); run(.3); console.log('C25 mirror set down on the floor: target', G.receivers[0].lit);
console.log('C25 P2 to exit', walkTo(1,'KeyL',()=>G.winT>0,300), 'C25 end', G.winT>0); }
G.load(R('Mirror, mirror')); { const m=G.boxes[0]; G.portals.b1={tx:6,ty:12,nx:0,ny:-1}; G.portals.b2={tx:17,ty:0,nx:0,ny:1}; at(P()[0],6,11); P()[0].y-=20; run(1.5); console.log('C25 P1 can fall through to the right side', col(P()[0])); }
// 26 Alley-oop
G.load(R('Alley-oop')); { const o=G.boxes[0]; shot('KeyZ','ArrowRight'); console.log('C26 blue shoots along the floor through the glass', J(G.portals.b1));
walkTo(0,'ArrowRight',()=>Math.abs(P()[0].x-o.x)<20,100); P()[0].x=311; shot('KeyX','ArrowDown','ArrowRight'); pushKey('KeyC'); update(1/60); console.log('C26 blue floor door', J(G.portals.b2));
shot('KeyZ','ArrowDown','ArrowRight'); console.log('C26 a door button while carrying throws: no new door', !o.held, J(G.portals.b1)); until(()=>o.x>500,200); run(2); console.log('C26 ball thrown into the floor door comes out on the red side, col', col(o), Math.round(o.y), 'P1 still left', col(P()[0]));
P()[1].x=597; shot('KeyP','KeyI','KeyL'); console.log('C26 red wall door', J(G.portals.r2)); shot('KeyZ','ArrowUp'); 
walkTo(1,o.x>P()[1].x?'KeyL':'KeyJ',()=>Math.abs(P()[1].x-o.x)<20,300); pushKey('KeyH'); update(1/60); console.log('C26 red has the ball', o.held===P()[1]);
walkTo(1,'KeyJ',()=>P()[1].x<620,300); pushKey('KeyH'); update(1/60); walkTo(1,'KeyL',()=>Math.abs(P()[1].x-671)<4,300); P()[1].x=671; shot('KeyO','KeyK','KeyL'); console.log('C26 red floor door, ball set down behind', J(G.portals.r1), col(o));
walkTo(1,'KeyJ',()=>Math.abs(P()[1].x-o.x)<20,300); pushKey('KeyH'); update(1/60); walkTo(1,'KeyL',()=>Math.abs(P()[1].x-671)<4,300); P()[1].x=671; shot('KeyP','KeyK','KeyL'); until(()=>!!o.basket,200); console.log('C26 ball flies out beside the hoop and goes in', !!o.basket, 'gate', G.gateOpen);
console.log('C26 P1 to exit', walkTo(0,'ArrowLeft',()=>P()[0].done,400), 'P2', walkTo(1,'KeyJ',()=>G.winT>0,400), 'C26 end', G.winT>0); }
G.load(R('Alley-oop')); { let hit=0; for(let x=60;x<430;x+=6) for(let a=-80;a<=80;a+=1){ const c=G.cast(x,463,Math.cos(a*Math.PI/180),-Math.sin(a*Math.PI/180),0); if(c.ok&&c.tx>11&&!(c.tx===23&&c.ty===11)) hit++; } console.log('C26 blue door spots on the red side other than the floor-level wall (should be 0):', hit); }

// 27 Light in its eyes
G.load(R('Light in its eyes')); { const m=G.boxes[0], w=G.watchers[0]; run(.1); console.log('C27 watcher reach', Math.round(w.reach));
walkTo(0,'ArrowLeft',()=>P()[0].x<64,60); shot('KeyZ','ArrowUp'); console.log('C27 door over the lamp', J(G.portals.b1));
walkTo(0,'ArrowRight',()=>Math.abs(P()[0].x-m.x)<20,60); pushKey('KeyC'); update(1/60); hopOn(0,'Space','ArrowRight',168); console.log('C27 P1 on the block with the mirror', col(P()[0]), Math.round(P()[0].y), m.held===P()[0]);
walkTo(0,'ArrowRight',()=>P()[0].ground&&P()[0].y>490,120); console.log('C27 P1 steps off into the pit', col(P()[0]), Math.round(P()[0].y), 'sent home', col(P()[0])===2, 'seen', w.seen[0].toFixed(2));
pushKey('KeyC'); update(1/60); shot('KeyX','ArrowUp'); pushKey('KeyC'); update(1/60); run(.2); console.log('C27 mirror set down, door shot, mirror picked up again', m.held===P()[0], 'watcher dazzled', w.dazzle); keys.ArrowRight=true; run(.1); keys.ArrowRight=false; run(.1); console.log('C27 door over the pit', J(G.portals.b2), 'mirror', J(m.dir), Math.round(m.y), 'watcher dazzled', w.dazzle);
hopOn(1,'KeyU','KeyL',168); walkTo(1,'KeyL',()=>P()[1].ground&&P()[1].y>490,120); keys.KeyU=true; pushKey('KeyU'); walkTo(1,'KeyL',()=>P()[1].ground&&P()[1].y<470&&P()[1].x>320,120); keys.KeyU=false;
console.log('C27 P2 through the pit and out', col(P()[1]), Math.round(P()[1].y)); console.log('C27 P2 walks past the watcher', walkTo(1,'KeyL',()=>P()[1].x>780,400), 'seen', w.seen[1].toFixed(2));
console.log('C27 walking through it tips it over from behind', w.out);
pushKey('KeyC'); update(1/60); keys.Space=true; pushKey('Space'); walkTo(0,'ArrowRight',()=>P()[0].ground&&P()[0].y<470&&P()[0].x>320,120); keys.Space=false; console.log('C27 P1 to exit', walkTo(0,'ArrowRight',()=>P()[0].done,500), 'P2', walkTo(1,'KeyL',()=>G.winT>0,200), 'C27 end', G.winT>0); }
G.load(R('Light in its eyes')); { const m=G.boxes[0], w=G.watchers[0]; at(P()[0],6,12); m.held=P()[0]; run(.1); shot('KeyC','ArrowUp','ArrowRight'); until(()=>w.out||(m.ground&&Math.abs(m.vx)<5),300); console.log('C27 lobbing the mirror from the pit: watcher out (should be false)', w.out, 'box col', col(m));
G.load(R('Light in its eyes')); }
{ const w=G.watchers[0]; at(P()[1],8,11); keys.KeyL=true; let far=0; until(()=>{far=Math.max(far,P()[1].x); return col(P()[1])===1&&far>400;},400); keys.KeyL=false; console.log('C27 without the light, a runner is sent home at x', Math.round(far)); }
// 28 Mirror walk
G.load(R('Mirror walk')); { const m=G.boxes[0]; P()[0].x=243; shot('KeyZ','ArrowUp','ArrowLeft'); console.log('C28 nook door', J(G.portals.b1));
walkTo(0,'ArrowLeft',()=>P()[0].x<150,100); hopOn(0,'Space','ArrowLeft',112); console.log('C28 P1 on the little roof', col(P()[0]), Math.round(P()[0].y)); shot('KeyX','ArrowLeft'); run(.1); console.log('C28 bridge door', J(G.portals.b2), J(G.bridgeSegs[1]));
walkTo(1,'KeyL',()=>Math.abs(P()[1].x-m.x)<20,60); pushKey('KeyH'); update(1/60); keys.KeyU=true; pushKey('KeyU'); until(()=>P()[1].ground&&P()[1].y<400,90); keys.KeyU=false; console.log('C28 P2 jumps up through the bridge and lands on it', Math.round(P()[1].y));
walkTo(1,'KeyL',()=>P()[1].x>578,300); keys.KeyI=true; run(.2); console.log('C28 P2 over the water at col', col(P()[1]), 'mirror', J(m.dir), Math.round(m.y), 'target', G.receivers[0].lit, 'gate', G.open.H);
walkTo(0,'ArrowRight',()=>P()[0].x>140,60); keys.ArrowDown=true; pushKey('Space'); run(.6); keys.ArrowDown=false; console.log('C28 P1 drops down through the bridge', Math.round(P()[0].y)); console.log('C28 P1 to exit', walkTo(0,'ArrowLeft',()=>P()[0].done,300));
keys.KeyI=false; console.log('C28 P2 walks on to the island exit', walkTo(1,'KeyL',()=>G.winT>0,400), 'C28 end', G.winT>0); }
G.load(R('Mirror walk')); { const m=G.boxes[0]; G.portals.b1={tx:0,ty:6,nx:1,ny:0}; G.portals.b2={tx:0,ty:9,nx:1,ny:0}; run(.1); at(P()[1],14,8); m.held=P()[1]; keys.KeyI=true; run(.3); keys.KeyI=false; pushKey('KeyH'); run(.6); console.log('C28 mirror set down on the bridge pointing up: target (should be false)', G.receivers[0].lit, J(m.dir), Math.round(m.y)); }

// 29 Pull the rug
G.load(R('Pull the rug')); { const o=G.boxes[0]; P()[0].x=165; shot('KeyZ','ArrowUp','ArrowLeft'); console.log('C29 nook door', J(G.portals.b1));
walkTo(0,'ArrowRight',()=>P()[0].x>236,100); hopOn(0,'Space','ArrowRight',290); console.log('C29 P1 on the exit roof', col(P()[0]), Math.round(P()[0].y)); walkTo(0,'ArrowRight',()=>P()[0].x>=323,60); shot('KeyX','ArrowUp','ArrowLeft'); run(.1); console.log('C29 high door', J(G.portals.b2), 'bridge', J(G.bridgeSegs[1]));
walkTo(1,'KeyL',()=>P()[1].x>216,60); shot('KeyP','KeyI'); walkTo(1,'KeyJ',()=>P()[1].x<197,60); P()[1].x=196; shot('KeyO','KeyK','KeyL'); console.log('C29 P2 lift doors', J(G.portals.r1), J(G.portals.r2)); pushKey('KeyH'); update(1/60); keys.KeyL=true; until(()=>P()[1].y<200,100); keys.KeyL=false; P()[1].vx=0;
until(()=>P()[1].ground&&P()[1].y<200,200); console.log('C29 P2 with the ball lands on the bridge', Math.round(P()[1].y), o.held===P()[1]);
walkTo(1,'KeyL',()=>P()[1].x>=688,400); pushKey('KeyH'); run(1.5); console.log('C29 ball set down on the bridge over the hoop, col', col(o), Math.round(o.y), 'P2 col', col(P()[1]));
walkTo(1,'KeyJ',()=>P()[1].x<600,100); walkTo(0,'ArrowRight',()=>P()[0].x>=363,60); shot('KeyX','ArrowUp','ArrowLeft'); console.log('C29 P1 moves the bridge door', J(G.portals.b2)); until(()=>!!o.basket,200); console.log('C29 ball drops into the hoop', !!o.basket, 'gate', G.gateOpen);
run(2); console.log('C29 P2 fell in the water and is back at the start', col(P()[1]));
walkTo(0,'ArrowLeft',()=>P()[0].ground&&P()[0].y>450&&P()[0].x<262,200); console.log('C29 P1 hops off the roof', col(P()[0]), Math.round(P()[0].y)); G.portals.r1=null; console.log('C29 P1 to exit', walkTo(0,'ArrowRight',()=>col(P()[0])===9&&P()[0].done,300), 'P2', walkTo(1,'KeyL',()=>G.winT>0,300), 'C29 end', G.winT>0); }
G.load(R('Pull the rug')); { const o=G.boxes[0]; at(P()[0],9,9); o.held=P()[0]; run(.1); keys.Space=true; pushKey('Space'); run(.3); shot('KeyC','ArrowUp','ArrowRight'); keys.Space=false; let top=999; until(()=>{top=Math.min(top,o.y); return o.ground||!!o.basket||o.x<200;},300); console.log('C29 jump and lob from the roof: over the wall?', col(o)>10, 'in the hoop', !!o.basket, 'top y', Math.round(top)); }
G.load(R('Pull the rug')); { G.portals.b1={tx:0,ty:8,nx:1,ny:0}; G.portals.b2={tx:0,ty:2,nx:1,ny:0}; run(.1); keys.Space=true; pushKey('Space'); run(1); keys.Space=false; console.log('C29 no jumping up to the bridge', P()[0].y>400); }
// 30 Light from above
G.load(R('Light from above')); { const m=G.boxes[0], w=G.watchers[0]; run(.1); console.log('C30 natural bridge', J(G.bridgeSegs[0]), 'reach', Math.round(w.reach));
P()[0].x=163; shot('KeyX','ArrowUp','ArrowLeft'); P()[0].x=65; shot('KeyZ','ArrowDown','ArrowRight'); run(.1); console.log('C30 blue doors', J(G.portals.b1), J(G.portals.b2), 'beam pieces', G.laserSegs.length);
walkTo(1,'KeyL',()=>Math.abs(P()[1].x-m.x)<20,60); pushKey('KeyH'); update(1/60); keys.KeyU=true; pushKey('KeyU'); until(()=>P()[1].ground&&P()[1].y<400,90); keys.KeyU=false; console.log('C30 P2 up on the bridge with the mirror', Math.round(P()[1].y));
walkTo(1,'KeyL',()=>P()[1].x>=736,500); keys.KeyK=true; run(.2); console.log('C30 P2 over the watcher at x', Math.round(P()[1].x), 'mirror', J(m.dir), 'dazzled', w.dazzle, 'seen', w.seen.map(v=>v.toFixed(2)).join());
at(P()[0],3,11); hopOn(0,'Space','ArrowRight',208); console.log('C30 P1 on the block', col(P()[0])); walkTo(0,'ArrowRight',()=>P()[0].x>262,60); keys.ArrowDown=true; pushKey('Space'); run(.5); keys.ArrowDown=false; console.log('C30 P1 drops through the bridge into the hall', Math.round(P()[0].y)); console.log('C30 P1 walks under and past the watcher', walkTo(0,'ArrowRight',()=>P()[0].x>790,500), 'seen', w.seen[0].toFixed(2));
console.log('C30 tipped over from behind', w.out);
keys.KeyK=false; pushKey('KeyH'); run(.3); walkTo(1,'KeyJ',()=>P()[1].x<560,300); keys.KeyK=true; pushKey('KeyU'); run(.8); keys.KeyK=false; console.log('C30 P2 drops through the bridge', Math.round(P()[1].y));
console.log('C30 P1 to exit', walkTo(0,'ArrowRight',()=>col(P()[0])===22&&P()[0].done,300), 'P2', walkTo(1,'KeyL',()=>G.winT>0,500), 'C30 end', G.winT>0); }
G.load(R('Light from above')); { const m=G.boxes[0], w=G.watchers[0]; at(P()[1],18,8); run(.2); keys.KeyK=true; pushKey('KeyU'); run(.5); keys.KeyK=false; console.log('C30 dropping through over the watcher lands on glass', Math.round(P()[1].y)<400);
at(P()[1],14,8); P()[1].x=585; run(.1); keys.KeyK=true; pushKey('KeyU'); run(.35); keys.KeyK=false; keys.KeyL=true; let far=0; until(()=>{far=Math.max(far,P()[1].x); return col(P()[1])===3&&far>600;},300); keys.KeyL=false; console.log('C30 dropping in front and running: sent home at x', Math.round(far), col(P()[1])===3);
at(P()[1],18,8); m.held=P()[1]; keys.KeyK=true; run(.2); keys.KeyK=false; pushKey('KeyH'); run(.5); console.log('C30 mirror left on the bridge: dazzled (should be false)', w.dazzle); }
}
G.setMode(1);
// ---- menu: pick a room to start in
pushKey('Escape'); update(1/60); console.log('MENU back on the menu', G.screen);
pushKey('ArrowRight'); update(1/60); for(let i=0;i<3;i++){pushKey('ArrowUp'); update(1/60);} const want=(G.COOP.length*3+G.levelIdx*0+(parseInt('0')||0)); pushKey('Enter'); update(1/60);
console.log('MENU up three times in 2 Players starts at room', G.levelIdx+1, 'of', G.COOP.length, 'players', G.players.length);
pushKey('Escape'); update(1/60); G.T_click({x:23+9*22.8+10,y:338+10}); update(1/60); console.log('MENU clicking 1 Player chip 10 starts room', G.levelIdx+1, 'players', G.players.length);
pushKey('Escape'); update(1/60); G.T_click({x:300,y:250}); update(1/60); console.log('MENU clicking the 1 Player card carries on at room', G.levelIdx+1);
// ---- names and hints are off until switched on from the menu; pointing; room results
pushKey('Escape'); update(1/60); console.log('HINTS off by default', G.showHints===false); pushKey('KeyT'); update(1/60); console.log('HINTS T on the menu turns them on', G.showHints); G.T_click({x:800,y:30}); update(1/60); console.log('HINTS clicking the button turns them off, still on the menu', G.showHints===false, G.screen);
pushKey('Enter'); update(1/60); pushKey('KeyV'); update(1/60); console.log('PING V drops a marker', G.pings.length, Math.round(G.pings[0].x), Math.round(G.pings[0].y)); run(3.2); console.log('PING fades after three seconds', G.pings.length===0);
G.setMode(1); G.load(0); tap('KeyX'); keys.ArrowLeft=true; run(.05); tap('KeyZ'); until(()=>G.winT>0,300); keys.ArrowLeft=false; console.log('RESULT after room 1', JSON.stringify(G.result)); draw();
// ---- 1 Player rooms 15 to 27: bubbles, water, orange gate, ball and hoop, watchers, light bridges and the mirror box, with one robot and one pair of doors
G.setMode(1);
{ const S=n=>G.SOLO.findIndex(l=>l.name===n), p=()=>G.p, go=x=>to(0,x), pos=()=>`col ${col(G.p)} row ${row(G.p)}`, win=(max=400)=>until(()=>G.winT>0,max);
const drop=()=>{ keys.ArrowDown=true; pushKey('Space'); update(1/60); keys.ArrowDown=false; return until(()=>p().ground&&!p().onBridge,120); }; // down and jump: through a light bridge
const lift=()=>{ keys.Space=true; pushKey('Space'); const r=until(()=>p().ground&&p().onBridge,100); keys.Space=false; return r; }; // jump up through a light bridge and land on it
const aimUp=()=>{ keys.ArrowUp=true; run(.05); keys.ArrowUp=false; };
// R15 Going up
G.load(S('Going up')); go(420); console.log('R15 the bubbles lift the robot', until(()=>p().y<120,400)); keys.ArrowRight=true; console.log('R15 end', win(), pos()); keys.ArrowRight=false;
G.load(S('Going up')); go(420); until(()=>p().y<330,400); keys.ArrowRight=true; run(1.5); keys.ArrowRight=false; console.log('R15 steering out too low drops you back on the floor', row(p())===11&&!(G.winT>0));
// R16 Bubble bridge
G.load(S('Bubble bridge')); go(180); until(()=>p().y<140,300); shot('KeyZ','ArrowUp'); shot('KeyX','ArrowLeft'); console.log('R16 doors: over the bubbles, and the left wall', J(G.portals.b), J(G.portals.r)); console.log('R16 end', win(900), pos());
G.load(S('Bubble bridge')); go(180); until(()=>p().y<200,300); shot('KeyZ','ArrowUp'); shot('KeyX','ArrowLeft'); console.log('R16 a wall door one row too low runs the bubbles into the ledge', G.portals.r.ty, !win(600), col(p()));
G.load(S('Bubble bridge')); go(180); until(()=>p().y<70,300); keys.ArrowRight=true; run(2); keys.ArrowRight=false; console.log('R16 no doors: steering off the top does not reach', !(G.winT>0));
// R17 Shady box
G.load(S('Shady box')); { const b=G.boxes[0]; run(.2); console.log('R17 orange gate shut while the target is lit', G.kShut, G.receivers[0].lit); keys.ArrowRight=true; run(4); keys.ArrowRight=false; console.log('R17 the gate stops the robot', col(p())<17);
G.load(S('Shady box')); const c=G.boxes[0]; go(c.x); tap('KeyC'); go(375); run(.3); tap('KeyC'); console.log('R17 box let go in the bubbles: stops in the light', until(()=>!G.kShut,400), row(c)); tap('Space'); keys.ArrowRight=true; console.log('R17 end', win(), pos()); keys.ArrowRight=false; }
// R18 Shade over the water
G.load(S('Shade over the water')); { const b=G.boxes[0]; run(.2); console.log('R18 gate shut at the start', G.kShut); go(458); until(()=>p().y<200,300); shot('KeyZ','ArrowUp'); shot('KeyX','ArrowLeft'); console.log('R18 doors', J(G.portals.b), J(G.portals.r));
until(()=>p().x>500,600); tap('Space'); run(1.5); console.log('R18 empty-handed ride ends in the water, back at the start', col(p())); go(b.x); tap('KeyC'); go(458); until(()=>p().x>600,600); tap('KeyC'); run(3); console.log('R18 the bubbles hold the box in the light by the far wall', col(b), !G.kShut); tap('Space'); run(1.5); console.log('R18 jumping out splashes the robot home, box stays', col(p()), !G.kShut); keys.ArrowLeft=true; console.log('R18 end', win(600), pos()); keys.ArrowLeft=false; }
G.load(S('Shade over the water')); { const b=G.boxes[0]; go(b.x); tap('KeyC'); go(500); let open=0; shot('KeyC','ArrowUp','ArrowRight'); for(let i=0;i<200;i++){update(1/60); if(!G.kShut) open++;} console.log('R18 throwing the box from the bank: frames the gate is open (should be 0)', open);
G.load(S('Shade over the water')); const c=G.boxes[0]; go(c.x); tap('KeyC'); go(458); run(4); tap('KeyC'); run(1); console.log('R18 no doors: box at the top of the bubbles, gate still shut', row(c), G.kShut); }
// R19 Fall to fly
{ const fly=r=>{ G.load(S('Fall to fly')); go(140); until(()=>p().y<60,400); keys.ArrowRight=true; until(()=>p().ground,200); keys.ArrowRight=false; p().vx=0; shot('KeyZ','ArrowDown'); go(140); until(()=>p().y<r*40+30,400); shot('KeyX','ArrowLeft'); until(()=>p().y<60,400); keys.ArrowRight=true; const ok=until(()=>p().ground&&p().x>600,300); const w=ok&&win(300); keys.ArrowRight=false; return w; };
console.log('R19 floor door where you land, wall door high up', fly(3), J(G.portals.b), J(G.portals.r)); console.log('R19 end', G.winT>0, pos());
console.log('R19 wall doors that work: rows', [1,2,3,4,5,6,7,8,9].filter(fly).join(' '));
G.load(S('Fall to fly')); go(140); until(()=>p().y<60,400); keys.ArrowRight=true; until(()=>p().ground,200); pushKey('Space'); run(2); keys.ArrowRight=false; console.log('R19 no doors: off the top and a running jump ends in the water', col(p())<4&&!(G.winT>0)); }
// R20 Slam dunk
{ const dunk=(r,walkin)=>{ G.load(S('Slam dunk')); const b=G.boxes[0]; go(260); shot('KeyZ','ArrowDown'); go(380); until(()=>p().y<r*40+30,400); shot('KeyX','ArrowRight'); tap('Space'); until(()=>p().ground,200); go(b.x); tap('KeyC');
 if(walkin){ keys.ArrowLeft=true; until(()=>p().x>600,200); keys.ArrowLeft=false; run(2); } else { go(292); keys.ArrowLeft=true; run(.03); keys.ArrowLeft=false; p().vx=0; tap('KeyC'); run(2); } return G.baskets[0].full; };
console.log('R20 ball set down on the floor door flies out beside the hoop', dunk(3,false), 'gate', G.gateOpen); keys.ArrowLeft=true; console.log('R20 end', win(), pos()); keys.ArrowLeft=false;
console.log('R20 wall rows that score: set down', [1,2,3,4,5,6].filter(r=>dunk(r,false)).join(' '), 'carried through', [1,2,3,4,5,6].filter(r=>dunk(r,true)).join(' '));
let n=0; for(const x of [300,380,440,470]) for(const jt of [-1,0,.1,.2,.3]) for(let a=-170;a<=-10;a+=5){ G.load(S('Slam dunk')); const b=G.boxes[0]; p().x=x; b.held=p(); run(.05); if(jt>=0){ keys.Space=true; pushKey('Space'); update(1/60); for(let i=0;i<jt*60;i++) update(1/60); } p().in.aim={x:Math.cos(a*Math.PI/180),y:Math.sin(a*Math.PI/180)}; G.grab(); p().in.aim=null; keys.Space=false; for(let i=0;i<240&&!G.baskets[0].full;i++) update(1/60); if(G.baskets[0].full) n++; }
for(let a=-80;a<=80;a+=4) for(const h of [60,100,140,200]){ G.load(S('Slam dunk')); const b=G.boxes[0]; p().x=380; p().y=h; b.held=p(); p().in.aim={x:Math.cos(a*Math.PI/180),y:Math.sin(a*Math.PI/180)}; G.grab(); p().in.aim=null; for(let i=0;i<200&&!G.baskets[0].full;i++) update(1/60); if(G.baskets[0].full) n++; }
console.log('R20 plain throws from the floor or the bubbles that score (should be 0):', n);
G.load(S('Slam dunk')); keys.ArrowLeft=true; run(3); keys.ArrowLeft=false; console.log('R20 the yellow gate is shut without the ball', col(p())>2); }
// R21 Sneak up
{ const N='Sneak up', t=(aim,x)=>{ G.load(S(N)); const b=G.boxes[0], w=G.watchers[0]; go(b.x); tap('KeyC'); go(x); keys[aim]=true; keys.ArrowRight=true; run(.05); pushKey('KeyC'); update(1/60); keys[aim]=false; keys.ArrowRight=false; until(()=>w.out||(b.ground&&Math.abs(b.vx)<5),300); return w.out; };
console.log('R21 box thrown down at its back knocks it out', t('ArrowDown',250)); keys.ArrowRight=true; console.log('R21 end', win(600), pos()); keys.ArrowRight=false;
console.log('R21 down-and-right throws work from x =', [100,140,180,220,260,300,330].filter(x=>t('ArrowDown',x)).join(' '), ' up-and-right lobs from x =', [100,140,180,220,260,300,330].filter(x=>t('ArrowUp',x)).join(' '));
G.load(S(N)); keys.ArrowRight=true; let far=0; for(let i=0;i<600;i++){ update(1/60); far=Math.max(far,p().x); } keys.ArrowRight=false; console.log('R21 just running: sent home, farthest col', Math.floor(far/40), !(G.winT>0));
G.load(S(N)); const b=G.boxes[0], w=G.watchers[0]; G.portals.b={tx:5,ty:12,nx:0,ny:-1}; G.portals.r={tx:8,ty:0,nx:0,ny:1}; go(b.x); tap('KeyC'); walkTo(0,'ArrowRight',()=>p().x>=193,60); tap('KeyC'); console.log('R21 or: box set on a floor door drops out of the ceiling onto its head', until(()=>w.out,300)); }
// R22 Bridge of light
{ const N='Bridge of light', tryRow=r=>{ G.load(S(N)); G.portals.b={tx:18,ty:10,nx:-1,ny:0}; G.portals.r={tx:0,ty:r,nx:1,ny:0}; run(.1); go(220); if(!until(()=>p().ground&&p().onBridge&&p().y<(r+1)*40,300)) return false; keys.ArrowRight=true; until(()=>p().x>690,300); keys.Space=true; pushKey('Space'); const ok=win(300); keys.ArrowRight=false; keys.Space=false; return ok; };
G.load(S(N)); run(.1); console.log('R22 the bridge starts low', G.bridgeSegs.length, G.bridgeSegs[0].y0); go(165); shot('KeyX','ArrowUp','ArrowLeft'); console.log('R22 up-left shot from the floor: door on the left wall', J(G.portals.r));
keys.ArrowRight=true; console.log('R22 standing on the low bridge', lift(), row(p())); keys.ArrowRight=false; p().vx=0; shot('KeyZ','ArrowRight'); run(.1); console.log('R22 door where the bridge ends', J(G.portals.b), 'bridges', G.bridgeSegs.length); drop();
go(220); console.log('R22 the pad throws the robot up onto the high bridge', until(()=>p().ground&&p().onBridge&&p().y<380,300), row(p())); keys.ArrowRight=true; until(()=>p().x>690,300); keys.Space=true; pushKey('Space'); console.log('R22 end', win(300), pos()); keys.ArrowRight=false; keys.Space=false;
console.log('R22 left wall rows that work', [4,5,6,7,8,9,10].filter(tryRow).join(' '));
G.load(S(N)); let n=0; for(let x=60;x<320;x+=6) for(let y=260;y<=463;y+=29) for(let a=0;a<360;a+=3){ const c=G.cast(x,y,Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)); if(c.ok&&c.tx>=18&&!(c.tx===18&&c.nx===-1)) n++; } console.log('R22 shots from the bank that put a door on or over the ledge (should be 0):', n); }
// R23 Curtain
{ const N='Curtain', up=()=>{ go(222); keys.ArrowRight=true; keys.Space=true; pushKey('Space'); until(()=>p().x>262,60); keys.ArrowRight=false; p().vx=0; until(()=>p().ground,60); pushKey('Space'); const r=until(()=>p().ground&&p().onBridge,100); keys.Space=false; return r; };
G.load(S(N)); const w=G.watchers[0]; run(.5); console.log('R23 hidden at the start', w.seen[0]===0, 'onto the block and up through the bridge', up(), row(p()));
go(700); shot('KeyZ','ArrowRight'); shot('KeyX','ArrowUp'); run(.1); console.log('R23 doors', J(G.portals.b), J(G.portals.r), 'the bridge stands on end and cuts the view to', w.reach);
go(340); drop(); keys.ArrowRight=true; console.log('R23 end', win(300), pos(), 'seen', w.seen[0]); keys.ArrowRight=false;
G.load(S(N)); go(222); keys.ArrowRight=true; keys.Space=true; pushKey('Space'); let far=0; for(let i=0;i<400;i++){update(1/60); far=Math.max(far,p().x);} keys.ArrowRight=false; keys.Space=false; console.log('R23 no curtain: walking in is sent home, farthest col', Math.floor(far/40), !(G.winT>0));
G.load(S(N)); up(); go(700); drop(); keys.ArrowLeft=true; let near=999; for(let i=0;i<300&&!(G.winT>0);i++){update(1/60); if(p().y>450&&p().x>330) near=Math.min(near,p().x);} keys.ArrowLeft=false; console.log('R23 dropping in by the watcher and running: sent home, nearest col', Math.floor(near/40), !(G.winT>0));
G.load(S(N)); G.portals.b={tx:23,ty:8,nx:-1,ny:0}; const rs=[]; for(const c of [17,18,19]){ G.portals.r={tx:c,ty:12,nx:0,ny:-1}; run(.1); rs.push(G.watchers[0].reach); G.portals.r={tx:c,ty:0,nx:0,ny:1}; run(.1); rs.push(G.watchers[0].reach); } console.log('R23 any floor or ceiling door between the tunnel and the watcher works: view cut to', rs.join(' ')); }
// R24 Mirror box
{ const N='Mirror box'; G.load(S(N)); const m=G.boxes[0]; run(.1); go(860); shot('KeyZ','ArrowDown'); go(815); keys.ArrowRight=true; run(.03); keys.ArrowRight=false; p().vx=0; shot('KeyX'); run(.1); console.log('R24 doors: under the light, and the wall along the floor', J(G.portals.b), J(G.portals.r), 'target lit yet (should be false)', G.receivers[0].lit);
go(m.x); tap('KeyC'); go(580); aimUp(); tap('KeyC'); run(.5); console.log('R24 mirror under the target pointing up', col(m), J(m.dir), 'lit', G.receivers[0].lit, 'gate', G.open.H); keys.ArrowLeft=true; console.log('R24 end', win(), pos()); keys.ArrowLeft=false;
G.load(S(N)); G.portals.b={tx:21,ty:12,nx:0,ny:-1}; let n=0; const map=G.SOLO[S(N)].map; for(let c=1;c<23;c++){ if(map[12][c]!=='#') continue; G.portals.r={tx:c,ty:12,nx:0,ny:-1}; run(.05); if(G.receivers[0].lit) n++; } for(let r=1;r<12;r++){ G.portals.r={tx:23,ty:r,nx:-1,ny:0}; run(.05); if(G.receivers[0].lit) n++; } console.log('R24 doors alone that light the target (should be 0):', n, 'floor under the target takes a door (should be false):', G.cast(580,463,0,1).ok);
G.load(S(N)); keys.ArrowLeft=true; run(2); keys.ArrowLeft=false; console.log('R24 gate shut without the light', col(p())>3); }
// R25 Lights out
{ const N='Lights out'; G.load(S(N)); const w=G.watchers[0]; run(.3); console.log('R25 hidden on the roof', w.seen[0]===0); shot('KeyZ','ArrowRight'); console.log('R25 door where the light lands', J(G.portals.b));
go(445); shot('KeyX','ArrowDown','ArrowLeft'); run(.2); console.log('R25 down-left from the edge of the roof: door facing the watcher', J(G.portals.r), 'dazzled', w.dazzle);
keys.ArrowLeft=true; until(()=>p().ground&&p().y>450,100); keys.ArrowLeft=false; keys.ArrowRight=true; console.log('R25 end', win(), pos(), 'watcher tipped over', w.out, 'seen', w.seen[0]); keys.ArrowRight=false;
G.load(S(N)); const w2=G.watchers[0]; shot('KeyZ','ArrowRight'); keys.ArrowLeft=true; until(()=>p().ground&&p().y>450,200); tap('KeyX'); keys.ArrowLeft=false; run(.1); keys.ArrowRight=true; console.log('R25 or: drop in and shoot left before it zaps you', J(G.portals.r), w2.dazzle, win()); keys.ArrowRight=false;
G.load(S(N)); keys.ArrowLeft=true; until(()=>p().ground&&p().y>450,200); keys.ArrowLeft=false; keys.ArrowRight=true; let far=0; for(let i=0;i<200;i++){update(1/60); if(p().y>450) far=Math.max(far,p().x);} keys.ArrowRight=false; console.log('R25 no light: sent home, farthest col on the floor', Math.floor(far/40), !(G.winT>0)); }
// R26 Mirror on a bridge
{ const N='Mirror on a bridge'; G.load(S(N)); const m=G.boxes[0]; run(.1); console.log('R26 low bridge', lift(), row(p())); shot('KeyZ','ArrowRight'); go(757); shot('KeyX','ArrowUp','ArrowRight'); run(.1); console.log('R26 two doors on the far wall', J(G.portals.b), J(G.portals.r), 'bridges', G.bridgeSegs.length, 'light rows', G.laserSegs.map(s=>s[1]).join(' '));
go(m.x+2); run(.3); drop(); go(m.x); tap('KeyC'); lift(); go(580); aimUp(); tap('KeyC'); run(.5); console.log('R26 mirror on the low bridge, pointing up', col(m), Math.round(m.y), J(m.dir), 'lit', G.receivers[0].lit, 'gate', G.open.H);
go(200); run(.3); drop(); keys.ArrowLeft=true; console.log('R26 end', win(), pos()); keys.ArrowLeft=false;
G.load(S(N)); const m2=G.boxes[0]; G.portals.b={tx:23,ty:9,nx:-1,ny:0}; G.portals.r={tx:23,ty:5,nx:-1,ny:0}; run(.1); go(m2.x); tap('KeyC'); go(262); until(()=>p().y<205,300); keys.ArrowRight=true; const on=until(()=>p().ground&&p().onBridge&&p().y<230,200); until(()=>p().x>575,300); keys.ArrowRight=false; p().vx=0; aimUp(); tap('KeyC'); run(.5);
console.log('R26 or: float up with the mirror and set it on the high bridge', on, Math.round(m2.y), 'lit', G.receivers[0].lit); drop(); console.log('R26 dropping through lands on the low bridge', row(p())); go(200); run(.3); drop(); keys.ArrowLeft=true; console.log('R26 down again and out', win()); keys.ArrowLeft=false;
G.load(S(N)); const m3=G.boxes[0]; go(m3.x); tap('KeyC'); lift(); go(580); aimUp(); tap('KeyC'); run(.5); console.log('R26 mirror on the low bridge with no doors: lit (should be false)', G.receivers[0].lit);
G.load(S(N)); let n=0; const map=G.SOLO[S(N)].map; G.portals.b={tx:23,ty:5,nx:-1,ny:0}; for(let c=0;c<24;c++) for(const d of [[c,0,0,1],[c,12,0,-1]]){ if(map[d[1]][d[0]]!=='#') continue; G.portals.r={tx:d[0],ty:d[1],nx:d[2],ny:d[3]}; run(.05); if(G.receivers[0].lit) n++; } console.log('R26 doors alone that light the target (should be 0):', n); }
// R27 One thing after another
{ const N='One thing after another'; G.load(S(N)); const w=G.watchers[0], box=G.boxes.find(b=>!b.ball), ball=G.boxes.find(b=>b.ball); run(.5); console.log('R27 hidden at the start', w.seen[0]===0);
go(box.x); shot('KeyZ','ArrowDown'); go(290); shot('KeyX','ArrowUp','ArrowRight'); console.log('R27 floor door under the box, ceiling door over the watcher', J(G.portals.b), J(G.portals.r), 'knocked out', until(()=>w.out,200));
go(262); keys.ArrowLeft=true; keys.Space=true; pushKey('Space'); until(()=>p().x<195&&p().ground,100); keys.Space=false; keys.ArrowLeft=false; go(140); until(()=>p().y<110,300); shot('KeyX','ArrowRight'); console.log('R27 from the bubbles: door beside the hoop', J(G.portals.r)); tap('Space'); until(()=>p().ground,200);
keys.ArrowRight=true; until(()=>p().x>700,300); keys.ArrowRight=false; p().vx=0; until(()=>p().ground,200); console.log('R27 through the floor door and out onto the shelf', pos());
keys.ArrowLeft=true; until(()=>p().ground&&p().y>450,200); until(()=>Math.abs(p().x-ball.x)<10,300); keys.ArrowLeft=false; p().vx=0; go(ball.x+14); shot('KeyZ','ArrowDown','ArrowRight'); tap('KeyC'); const had=ball.held===p(); keys.ArrowRight=true; run(.3); keys.ArrowRight=false; keys.ArrowLeft=true; console.log('R27 new floor door one step ahead, then ball in hand, walk onto it, and carry the ball left through the hoop', had, J(G.portals.b), 'hoop', until(()=>G.baskets[0].full,200), 'gate', G.gateOpen);
until(()=>p().ground,200); keys.ArrowLeft=true; until(()=>p().x<770,100); keys.ArrowLeft=false; until(()=>p().ground&&p().y>450,200); keys.ArrowRight=true; console.log('R27 end', win(), pos()); keys.ArrowRight=false;
let n=0; for(const [xs,y] of [[[610,650,690,730,770,790],463],[[810,850,890],343],[[60,100,180,220,300,340],463]]) for(const x of xs) for(const jt of [-1,0,.1,.2,.3]) for(let a=-170;a<=-10;a+=10){ G.load(S(N)); const b=G.boxes.find(q=>q.ball); G.watchers[0].out=true; p().x=x; p().y=y; b.held=p(); run(.05); if(jt>=0){ keys.Space=true; pushKey('Space'); update(1/60); for(let i=0;i<jt*60;i++) update(1/60); } p().in.aim={x:Math.cos(a*Math.PI/180),y:Math.sin(a*Math.PI/180)}; G.grab(); p().in.aim=null; keys.Space=false; for(let i=0;i<240&&!G.baskets[0].full;i++) update(1/60); if(G.baskets[0].full) n++; }
console.log('R27 plain throws that score, from either bank or the exit roof (a few trick shots at most):', n);
G.load(S(N)); n=0; for(let x=600;x<800;x+=2) for(const d of [1,-1]){ const c=G.cast(x,463,d*Math.SQRT1_2,-Math.SQRT1_2); if(c.ok&&c.tx===23&&c.ty<=3) n++; } console.log('R27 diagonal shots from the far bank that reach the wall by the hoop (should be 0):', n);
G.load(S(N)); p().x=780; keys.ArrowLeft=true; let home=false; for(let i=0;i<120;i++){ update(1/60); if(p().x<200) home=true; } keys.ArrowLeft=false; console.log('R27 with the watcher awake, walking the far bank sends you home', home); }
}
// ---- wiring: every button, light target and hoop shows a line to the gates it works
{ G.setMode(1); G.load(7); run(.1); const w=G.wires; console.log('WIRES room 8: one wire, from under the button to the foot of the gate', w.length, JSON.stringify(w[0].pts), 'live', w[0].on()); G.boxes[0].x=12.5*40; run(.3); console.log('WIRES live once the box is on the button', w[0].on());
let bad=[]; for(const m of [1,2]){ G.setMode(m); const Ls=m===1?G.SOLO:G.COOP; Ls.forEach((L,i)=>{ G.load(i); const has=c=>L.map.some(r=>r.includes(c)), ch=new Set(G.wires.map(q=>q.ch)); for(const c of ['G','H','h','k']) if(has(c)!==ch.has(c)) bad.push(m+':'+L.name+':'+c); draw(); }); }
console.log('WIRES every gate in every room has a wire, and no wire leads nowhere', bad.length===0, bad.join(' ')); G.setMode(1); G.load(0); }
// ---- Playground: a third menu card, two robots, toys and no exit
{ pushKey('Escape'); update(1/60); G.T_click({x:790,y:250}); update(1/60); console.log('PLAY clicking the Playground card starts it', G.sandbox, 'players', G.players.length, 'room', G.levelIdx+1, 'of', G.PLAY.length);
for(const L of G.PLAY) for(const r of L.map) if(r.length!==24||L.map.length!==14) console.log('BAD ROW',L.name,r.length);
const P=()=>G.players, toys=()=>G.boxes.length;
G.setMode(3); G.load(0); run(.3); const n0=toys(); at(P()[0],17,11); run(.2); console.log('PLAY standing on the red button drops a toy from the chute', toys()-n0, 'its wire is live', G.wires.find(w=>w.ch==='T').on());
for(let i=0;i<14;i++){ at(P()[0],16,11); run(.1); at(P()[0],17,11); run(.1); } console.log('PLAY pressing it 15 times keeps at most 10 extra toys', toys()-n0);
G.load(0); run(.2); const jump=()=>{ at(P()[1],2,11); run(.1); let top=999; keys.KeyU=true; pushKey('KeyU'); for(let i=0;i<200;i++){ update(1/60); top=Math.min(top,P()[1].y); } keys.KeyU=false; return Math.round(463-top); };
const j1=jump(); at(P()[0],19,11); run(.2); const mt=G.moonT>0; at(P()[0],18,11); const j2=jump(); console.log('PLAY the yellow button turns moon time on', mt, 'jump height before and during', j1, j2); run(16); console.log('PLAY moon time ends by itself', G.moonT===0);
G.load(0); run(.2); const ballsUp=G.boxes.filter(b=>b.y<90).length; at(P()[0],21,11); run(1.5); console.log('PLAY the blue button opens the trapdoor: balls up top before and after', ballsUp, G.boxes.filter(b=>b.y<90).length);
G.load(0); run(.2); { const b=G.boxes.find(q=>q.ball); b.x=15.5*40; b.y=60; b.vx=0; b.vy=0; run(1); const s1=G.score; const c=G.boxes.find(q=>!q.ball&&!q.mirror); c.x=15.5*40; c.y=60; c.vx=0; c.vy=0; run(1); console.log('PLAY a ball through the hoop scores, and so does a box', s1, G.score, 'the ball fell on through', b.y>200); }
G.load(0); run(.1); G.portals.b1={tx:23,ty:3,nx:-1,ny:0}; G.portals.b2={tx:0,ty:7,nx:1,ny:0}; console.log('PLAY light sent to the target', until(()=>G.receivers[0].lit,120), 'no exit, so no win', G.winT===0);
G.load(1); run(3); console.log('PLAY bounce house: toys that start on pads are still bouncing after 3 seconds', G.boxes.filter(b=>!b.ground).length>=3);
G.load(2); run(.3); { const q=P()[0]; keys.ArrowRight=true; const inRiver=until(()=>Math.abs(q.y-260)<12&&q.vx>100,200); keys.ArrowRight=false; const up=until(()=>q.y<70&&Math.abs(q.x-20.5*40)<10,600); keys.ArrowLeft=true; const onB=until(()=>q.ground&&q.onBridge,200); keys.ArrowLeft=false; console.log('PLAY water park: the pad throws you into the river', inRiver, 'the lift takes you to the top', up, 'and you can step onto the bridge', onB);
walkTo(0,'ArrowLeft',()=>q.x<9.5*40,400); keys.ArrowDown=true; pushKey('Space'); update(1/60); keys.ArrowDown=false; run(1.5); console.log('PLAY dropping into the pond pops you back to the start', col(q)); }
for(let i=0;i<3;i++){ G.load(i); run(5); } console.log('PLAY all three playgrounds run for 5 seconds each', true); G.setMode(3); G.load(0); run(.2); { const q=G.players[0]; at(q,10,11); const top=until(()=>q.y<100,400); keys.ArrowRight=true; pushKey('Space'); const shelf=until(()=>q.ground&&row(q)===4,200); keys.ArrowRight=false; console.log('PLAY toy box: the lift takes you to the top', top, 'and you can step off onto the shelf by the hoop', shelf, col(q)); }
G.setMode(1); G.load(0); }
// ---- watcher: it charges up at the robot it sees, then fires a beam at where the robot stood
{ G.setMode(1); const i=G.SOLO.findIndex(l=>l.name==='Sneak up'); G.load(i); run(.1); const w=G.watchers[0], q=G.p, hx=q.x; q.x=w.x+w.dir*100; q.y=w.y; q.vx=0; const sx=q.x; run(.2);
console.log('ZAP seen for 0.2 s: charging at the robot', w.tgt===q, 'not fired yet', !w.shot, 'charge', (w.seen[0]/.45).toFixed(2)); const fired=until(()=>!!w.shot,60);
console.log('ZAP then it fires at where the robot stood', fired, w.shot&&Math.round(w.shot.x)===Math.round(sx), 'robot is back at the start', Math.round(q.x)===Math.round(hx), 'after', G.roomT.toFixed(2)); draw(); run(.5); console.log('ZAP the beam fades', !w.shot); G.load(0); }

// ---- 2 Players rooms 31 to 60. Mouse on the moon goes last: winning the last room ends the game, and nothing updates after that.
{ G.setMode(2);
const K=[{l:'ArrowLeft',r:'ArrowRight',u:'ArrowUp',d:'ArrowDown',j:'Space',a:'KeyZ',b:'KeyX',g:'KeyC'},{l:'KeyJ',r:'KeyL',u:'KeyI',d:'KeyK',j:'KeyU',a:'KeyO',b:'KeyP',g:'KeyH'}];
const pos=n=>`col ${col(P()[n])} row ${row(P()[n])}`, press=(n,k)=>{pushKey(K[n][k]); update(1/60);}, fire=(n,k,...d)=>shot(K[n][k],...d.map(c=>K[n][c]));
const jump=(n,dir,fn,max=300)=>{const b=P()[n]; if(dir) keys[K[n][dir]]=true; keys[K[n].j]=true; pushKey(K[n].j); update(1/60); const r=until(()=>b.ground&&(!fn||fn(b)),max); if(dir) keys[K[n][dir]]=false; keys[K[n].j]=false; b.vx=0; return r;};
const winNow=()=>G.winT>0, both=()=>P()[0].done&&P()[1].done;
const hopOn=(n,jk,rk,x)=>{keys[jk]=true; pushKey(jk); walkTo(n,rk,()=>rk==='ArrowRight'||rk==='KeyL'?P()[n].x>x:P()[n].x<x,120); keys[jk]=false; until(()=>P()[n].ground,60);};
// Helpers for the rooms below
// drive both robots at once: each agent is a function called every frame; auto() runs one way and jumps when it is stuck against a step
const auto=(n,dir,stop)=>{ const b=P()[n], k=K[n]; let lx=null, t=0; return ()=>{ if(stop&&stop(b)){ keys[k.l]=keys[k.r]=keys[k.j]=false; return true; } keys[k.l]=dir==='l'; keys[k.r]=dir==='r'; if(b.ground&&lx!==null&&Math.abs(b.x-lx)<.5&&t>2){ keys[k.j]=true; pushKey(k.j); } else if(b.vy>=0) keys[k.j]=false; lx=b.x; t++; return false; }; };
const calm=()=>{ for(const k of K) keys[k.l]=keys[k.r]=keys[k.j]=false; };
const drive=(agents,max=900)=>{ let n=-1; for(let i=0;i<max&&n<0;i++){ let all=true; for(const a of agents) if(!a()) all=false; if(all) n=i; else { update(1/60); if(winNow()) n=i; } } calm(); return n; };
// 31 Moon boots
G.load(R('Moon boots')); { const p=P()[0], q=P()[1]; run(.2);
to(1,460); console.log('C31 no moon: red jumps at the cliff and stays down', jump(1,'r',null,120), pos(1));
to(0,340); run(.1); console.log('C31 blue on the moon button', G.moonT>0); to(1,460); console.log('C31 red jumps again and lands on top', jump(1,'r',b=>b.y<300,400), pos(1));
to(1,580); run(.1); console.log('C31 red on the top moon button', G.moonT>0, pos(1)); to(0,460); console.log('C31 blue jumps up too', jump(0,'r',b=>b.y<300,400), pos(0));
console.log('C31 to exits', to(0,740)&&p.done, walkTo(1,'KeyL',()=>winNow(),300), 'C31 end', winNow()); }
// 32 Slingshot
G.load(R('Slingshot')); { const p=P()[0], q=P()[1]; run(.3);
to(0,260); fire(0,'b','u'); to(0,293); fire(0,'a','d','l'); console.log('C32 blue: a portal in the ceiling, then one in the floor under it', J(G.portals.b1), J(G.portals.b2));
to(1,330); keys.KeyJ=true; const inn=until(()=>q.y<300,200); keys.KeyJ=false; q.vx=0; let n=0, last=q.y; const pass=until(()=>{ if(q.y<last-200) n++; last=q.y; return n>=1&&q.y>200; },400);
console.log('C32 red walks into the loop and goes round', inn, pass, 'speed', Math.round(q.vy));
to(0,403); fire(0,'b','u','l'); console.log('C32 blue moves the ceiling portal to the wall', J(G.portals.b2));
const fly=until(()=>q.x>500,200); const land=until(()=>q.ground,200); q.vx=0; console.log('C32 red flies over the water and lands on the far side', fly, land, pos(1));
to(1,740); run(.2); console.log('C32 red holds the button: the bridge comes out', G.open.H, G.bridgeSegs? G.bridgeSegs.length:'');
to(0,323); fire(0,'a','u','l'); to(0,140); jump(0,'l',b=>b.y<390); to(0,85); fire(0,'b','u','l'); console.log('C32 blue: a portal where the bridge hits the wall, one lower down', J(G.portals.b1), J(G.portals.b2));
console.log('C32 bridge', J(G.bridgeSegs.map(s=>[s.x0,s.y0,s.dx,s.len]))); keys.Space=true; pushKey('Space'); keys.ArrowRight=true; const up=until(()=>p.ground&&p.y<345,200); keys.Space=false; const over=until(()=>p.x>740,300); keys.ArrowRight=false; p.vx=0; console.log('C32 blue jumps up onto the bridge and walks across', up, over, pos(0));
to(0,820); console.log('C32 to exits', p.done, 'C32 end', walkTo(1,'KeyL',()=>winNow(),300)); }
G.load(R('Slingshot')); { const p=P()[0], q=P()[1]; run(.3);
to(0,260); fire(0,'b','u'); to(0,293); fire(0,'a','d','l'); to(0,403); to(1,330); keys.KeyJ=true; until(()=>q.y<300,200); keys.KeyJ=false; q.vx=0; until(()=>q.y>300,100); const v1=Math.round(q.vy); fire(0,'b','u','l');
console.log('C32 shot during the first fall, red speed', v1);
const wet=until(()=>q.zap>0||q.x>680&&q.ground,300); console.log('C32 move the portal during the first fall: red is too slow, splashes and goes home', wet, pos(1));
fire(1,'a','d'); fire(1,'b','u'); fire(1,'a','l'); console.log('C32 red has nowhere to put a portal on this side', J(G.portals.r1), J(G.portals.r2)); }
// 33 Steal the light
G.load(R('Steal the light')); { const p=P()[0], q=P()[1], w=G.watchers[0]; run(.3);
to(0,240); jump(0,'r',b=>b.x>330); to(0,340); fire(0,'b','d'); to(0,163); fire(0,'a','u','l'); run(.2); console.log('C33 blue: a portal on the floor under the target, one where the light hits: trapdoor', G.open.h, J(G.portals.b1), J(G.portals.b2));
const down=walkTo(0,'ArrowRight',()=>p.y>400&&p.ground,300); console.log('C33 blue drops through the trapdoor, behind the watcher', down, pos(0), 'seen', w.seen[0]);
to(1,277); fire(1,'b','d','l'); console.log('C33 red shoots down through the glass at the wall downstairs', J(G.portals.r2));
to(1,163); fire(1,'a','u','l'); run(.2); console.log('C33 red takes over the light spot: the watcher is dazzled', J(G.portals.r1), 'blue b1', J(G.portals.b1), 'dazzle', w.dazzle, 'trapdoor', G.open.h);
const past=walkTo(0,'ArrowRight',()=>p.done,400); console.log('C33 blue walks past the watcher to its exit', past, 'seen', w.seen[0].toFixed(2));
console.log('C33 end', walkTo(1,'KeyL',()=>winNow(),400)); }
G.load(R('Steal the light')); { const p=P()[0], w=G.watchers[0]; run(.3);
to(0,240); jump(0,'r',b=>b.x>330); to(0,340); fire(0,'b','d'); to(0,163); fire(0,'a','u','l'); walkTo(0,'ArrowRight',()=>p.y>400&&p.ground,300);
fire(0,'b','u'); fire(0,'b','l'); run(.2); console.log('C33 downstairs blue cannot aim the light at the watcher by itself', J(G.portals.b2), 'dazzle', w.dazzle);
const z=walkTo(0,'ArrowRight',()=>p.zap>0,400); console.log('C33 so walking past gets it sent home', z, pos(0)); }
// 34 Trading places
G.load(R('Trading places')); { const p=P()[0], q=P()[1]; run(.3);
keys.ArrowRight=true; const sw=until(()=>p.x>600,200); keys.ArrowRight=false; p.vx=0; q.vx=0; console.log('C34 blue steps on the swap button: they trade places', sw, 'blue', pos(0), 'red', pos(1));
console.log('C34 each walks to the exit on its new side', walkTo(0,'ArrowLeft',()=>p.done,300), 'C34 end', walkTo(1,'KeyL',()=>winNow(),300)); }
G.load(R('Trading places')); { const p=P()[0]; run(.3); to(0,180); console.log('C34 short of the button nothing happens', pos(0)); }
// 35 Long-distance call
G.load(R('Long-distance call')); { const p=P()[0], q=P()[1], bx=G.boxes[0]; run(.3);
to(1,60); run(.1); console.log('C35 red stands on the moon button in its glass room', G.buttons.find(b=>b.kind==='moon').down);
to(0,bx.x-8); press(0,'g'); to(0,300); fire(0,'a','u','r'); const sw=until(()=>col(p)<=3,400); console.log('C35 blue throws the box up and over: it slides onto the swap button, and the robots trade places', sw, 'blue', pos(0), 'red', pos(1), 'box', col(bx), row(bx));
keys.KeyU=true; pushKey('KeyU'); until(()=>q.y<150,200); keys.KeyJ=true; const up=until(()=>q.ground,400); keys.KeyJ=false; keys.KeyU=false; console.log('C35 blue is on the moon button now: red jumps up to its ledge', up, pos(1));
console.log('C35 to exits', walkTo(1,'KeyJ',()=>q.done,200), 'C35 end', walkTo(0,'ArrowRight',()=>winNow(),200)); }
G.load(R('Long-distance call')); { const p=P()[0], bx=G.boxes[0]; run(.3);
to(0,bx.x-8); press(0,'g'); to(0,300); fire(0,'a','u','r'); const wet=until(()=>bx.x===bx.hx&&bx.y===bx.hy,200); console.log('C35 without the moon the box falls short into the water and comes back', wet);
const jmp=jump(0,'r',b=>true); console.log('C35 and a robot cannot jump to its own exit up there', pos(0), 'C35 blue on the ledge', p.y<200); }
G.load(R('Long-distance call')); { const p=P()[0], q=P()[1]; run(.3); to(1,60); run(.1);
to(0,300); keys.ArrowRight=true; until(()=>p.x>=360,100); keys.Space=true; pushKey('Space'); const sw=until(()=>col(p)<=3,400); keys.Space=false; keys.ArrowRight=false;
keys.KeyU=true; pushKey('KeyU'); keys.KeyJ=true; const z=until(()=>q.zap>0,300); keys.KeyU=false; keys.KeyJ=false; console.log('C35 blue moon-jumps onto the swap button itself: they trade, but the watcher sends red home to the glass room', sw, z, pos(1)); }
// 36 Parking space
G.load(R('Parking space')); { const p=P()[0], q=P()[1], bx=G.boxes[0]; run(.3);
console.log('C36 at the start the light is on its target and the orange gate is shut', G.kShut===undefined?'':'', G.open.h);
to(1,363); fire(1,'a','u','l'); to(1,160); fire(1,'b','l'); keys.KeyJ=true; const inn=until(()=>q.y<200&&q.ground,200); keys.KeyJ=false; console.log('C36 red shoots through the glass into the box cupboard and goes in', J(G.portals.r1), J(G.portals.r2), inn, pos(1));
to(1,bx.x+8); press(1,'g'); const out=walkTo(1,'KeyJ',()=>q.y>400&&q.ground,200); console.log('C36 red takes the box out the way it came', !!bx.held, out, pos(1));
to(0,300); fire(0,'a','d'); to(0,243); fire(0,'b','u','l'); run(.2); console.log('C36 blue: a portal under the bubbles, one high on the left wall', J(G.portals.b1), J(G.portals.b2), 'streams', G.streamSegs.length);
to(1,270); press(1,'g'); const park=until(()=>col(bx)===14&&row(bx)===6,400); run(.5); console.log('C36 red sets the box in the bubbles: they carry it round to the glass, in the light', park, col(bx), row(bx), 'target lit', G.open.h);
to(1,240); fire(1,'a','u','r'); console.log('C36 red moves a portal to the ceiling over the far side', J(G.portals.r1));
const a=walkTo(1,'KeyJ',()=>q.x>600,300)&&until(()=>q.ground,200); to(1,700); const b=walkTo(0,'ArrowLeft',()=>p.x>600,400)&&until(()=>p.ground,200); console.log('C36 both go through red\'s portals to the far side', a, b, pos(0), pos(1));
console.log('C36 to exits', walkTo(0,'ArrowRight',()=>p.done,300), 'C36 end', walkTo(1,'KeyL',()=>winNow(),300)); }
G.load(R('Parking space')); { const p=P()[0], q=P()[1], bx=G.boxes[0]; run(.3);
to(1,363); fire(1,'a','u','l'); to(1,160); fire(1,'b','l'); keys.KeyJ=true; until(()=>q.y<200&&q.ground,200); keys.KeyJ=false; to(1,bx.x+8); press(1,'g'); walkTo(1,'KeyJ',()=>q.y>400&&q.ground,200); to(0,300); fire(0,'a','d'); to(0,243); fire(0,'b','u','l');
to(1,270); press(1,'g'); until(()=>col(bx)===14&&row(bx)===6,400); run(.3); fire(0,'b','d'); run(1); console.log('C36 if blue moves its portal the bubbles let go of the box: it falls and the gate shuts again', col(bx), row(bx), 'target lit', G.open.h); }
// 37 Ready, steady, jump
G.load(R('Ready, steady, jump')); { const p=P()[0], q=P()[1]; run(.3);
jump(1,null,null,90); console.log('C37 red cannot reach the high exit with a plain jump', !q.done);
to(0,300); let alone=false; keys.Space=true; pushKey('Space'); for(let i=0;i<50;i++){update(1/60); alone=alone||winNow();} keys.Space=false; console.log('C37 blue jumping alone does not win', !alone); until(()=>p.ground,100);
walkTo(1,'KeyL',()=>q.x>=655,300);
let won=false; for(let i=0;i<600&&!won;i++){ if(p.ground&&q.vy<0&&q.y<400&&q.y>330){keys.Space=true;pushKey('Space');} if(p.vy>0) keys.Space=false; update(1/60); won=winNow(); } keys.Space=false; console.log('C37 blue jumps as red rises', 'C37 end', won); }
// 38 Fly-through
G.load(R('Fly-through')); { const p=P()[0], q=P()[1]; run(.3);
to(0,220); fire(0,'b','u'); to(0,253); fire(0,'a','d','l'); console.log('C38 blue: a loop, ceiling then floor', J(G.portals.b1), J(G.portals.b2));
to(0,403); console.log('C38 blue waits in its exit', p.done);
keys.KeyL=true; until(()=>q.y<300,200); keys.KeyL=false; q.vx=0; let n=0, last=q.y; until(()=>{ if(q.y<last-200) n++; last=q.y; return n>=1&&q.y>150&&q.y<250; },400);
fire(0,'b','u','l'); console.log('C38 after a full turn, blue moves the ceiling portal high on the wall', J(G.portals.b2), 'blue still in exit', p.done);
const won=until(()=>winNow(),120); console.log('C38 red flies out over the water and through its exit', pos(1), 'C38 end', won); }
G.load(R('Fly-through')); { const p=P()[0], q=P()[1]; run(.3);
to(0,220); fire(0,'b','u'); to(0,253); fire(0,'a','d','l'); to(0,403); keys.KeyL=true; until(()=>q.y<300,200); keys.KeyL=false; q.vx=0; let n=0, last=q.y; until(()=>{ if(q.y<last-200) n++; last=q.y; return n>=1&&q.y>150&&q.y<250; },400);
to(0,323); fire(0,'b','u','l'); const z=until(()=>q.zap>0||winNow(),200); console.log('C38 a portal lower on the wall: red flies under its exit and splashes', J(G.portals.b2), 'won', winNow(), pos(1)); }
// 39 Tick tock
G.load(R('Tick tock')); { const p=P()[0], q=P()[1], tb=G.wbtns[0]; run(.3);
to(1,330); jump(1,'r',b=>b.x>400); to(1,640); console.log('C39 red hops the block and waits by the gate', pos(1), 'gate', G.open.H);
to(0,140); run(.1); console.log('C39 blue on the clock button: gate', G.open.H); keys.ArrowRight=true; let t=0; for(let i=0;i<400&&!p.done;i++){ if(p.ground&&p.x>322&&p.x<340){keys.Space=true;pushKey('Space');} if(p.x>420) keys.Space=false; update(1/60); if(p.x>160) t+=1/60; } keys.ArrowRight=false; keys.Space=false; console.log('C39 blue runs, hops the block and gets through', p.done, 'in', t.toFixed(2), 's, clock left', tb.t.toFixed(2));
console.log('C39 end', walkTo(1,'KeyL',()=>winNow(),300)); }
G.load(R('Tick tock')); { const p=P()[0]; run(.3); to(0,140); to(0,200); run(3); keys.ArrowRight=true; for(let i=0;i<300;i++){ if(p.ground&&p.x>322&&p.x<340){keys.Space=true;pushKey('Space');} if(p.x>420) keys.Space=false; update(1/60);} keys.ArrowRight=false; keys.Space=false; console.log('C39 dawdle three seconds first and the gate has shut', !G.open.H, pos(0)); }
// 40 Clockwork slingshot
G.load(R('Clockwork slingshot')); { const p=P()[0], q=P()[1], tb=G.wbtns[0]; run(.3);
to(0,140); fire(0,'b','u'); to(0,173); fire(0,'a','d','l'); console.log('C40 blue: a loop next to the start', J(G.portals.b1), J(G.portals.b2));
to(1,100); keys.KeyL=true; until(()=>q.y<300,200); keys.KeyL=false; q.vx=0; let n=0, last=q.y; until(()=>{ if(q.y<last-200) n++; last=q.y; return n>=1; },400); console.log('C40 red goes round the loop');
to(0,260); to(0,323); console.log('C40 blue steps on the clock button: the far gate opens', G.open.H, 'clock', tb.t.toFixed(2)); fire(0,'b','u','l'); console.log('C40 and moves the ceiling portal onto the wall', J(G.portals.b2));
const over=until(()=>q.x>700&&q.ground,300); console.log('C40 red flies through the open gate', over, pos(1), 'clock', tb.t.toFixed(2));
fire(1,'b','l'); to(1,785); fire(1,'a','d','r'); console.log('C40 red: a portal through the glass on the far left wall, one on the floor here', J(G.portals.r2), J(G.portals.r1));
keys.ArrowLeft=true; const come=until(()=>p.x>700,300); keys.ArrowLeft=false; keys.ArrowRight=true; until(()=>p.ground&&p.x>800,200); keys.ArrowRight=false; p.vx=0; console.log('C40 blue walks into the wall and comes up by red', come, pos(0));
to(0,860); console.log('C40 to exits', p.done); keys.KeyL=true; keys.KeyU=true; pushKey('KeyU'); const won=until(()=>winNow(),200); keys.KeyL=false; keys.KeyU=false; console.log('C40 red hops over its own portal to its exit', 'C40 end', won); }
G.load(R('Clockwork slingshot')); { const p=P()[0], q=P()[1]; run(.3);
to(0,140); fire(0,'b','u'); to(0,173); fire(0,'a','d','l'); to(1,100); keys.KeyL=true; until(()=>q.y<300,200); keys.KeyL=false; q.vx=0; let n=0, last=q.y; until(()=>{ if(q.y<last-200) n++; last=q.y; return n>=1; },400);
to(0,220); jump(0,'r',b=>b.x>290); to(0,323); console.log('C40 blue jumps over the clock button', G.open.H); fire(0,'b','u','l'); const wet=until(()=>q.zap>0||q.x>700&&q.ground,300); console.log('C40 without the clock the gate is shut: red bounces off and splashes', wet, pos(1)); }
// 41 Moon slingshot
G.load(R('Moon slingshot')); { const p=P()[0], q=P()[1], box=G.boxes[0]; run(.2);
to(0,140); fire(0,'b','u'); to(0,175); fire(0,'a','d','l'); run(.2); console.log('C41 blue sets up a loop', J(G.portals.b1), J(G.portals.b2), pos(0));
press(0,'g'); hopOn(0,'Space','ArrowRight',262); until(()=>p.ground,200); to(0,262); press(0,'g'); run(.3); to(0,195); console.log('C41 blue puts the box on the moon button', col(box), row(box), G.moonT>0);
hopOn(1,'KeyU','KeyL',220); until(()=>q.ground,200); to(1,220); fire(1,'b','u'); to(1,255); fire(1,'a','d','l'); run(.2); console.log('C41 red sets up its own loop and leaves it empty', J(G.portals.r1), J(G.portals.r2), pos(1));
hopOn(1,'KeyU','KeyJ',175); until(()=>q.ground||q.y>480,200); walkTo(1,'KeyJ',()=>q.y>500||q.y<300,200); run(2); console.log('C41 red jumps over its own loop and into blue\'s', pos(1), Math.round(q.vy));
until(()=>q.vy>1450&&q.y<250&&q.y>150,600); fire(0,'b','u','l'); console.log('C41 blue moves its roof portal to the wall: red shoots out', J(G.portals.b2));
const over=until(()=>q.ground&&q.x>820,400); console.log('C41 on the moon red flies all the way over the water', over, pos(1));
hopOn(0,'Space','ArrowRight',215); until(()=>p.y>500||p.y<300,200); run(1); console.log('C41 blue jumps into red\'s loop', pos(0));
keys.KeyU=true; pushKey('KeyU'); until(()=>q.y<280,200); keys.KeyU=false; walkTo(1,'KeyL',()=>q.x>885,100); until(()=>q.ground,300); console.log('C41 red moon-jumps onto the post: its exit', pos(1), q.done);
until(()=>p.vy>1450&&p.y<250&&p.y>150,600); fire(1,'b','l'); console.log('C41 red, from over there, moves its roof portal to the wall: blue shoots out', J(G.portals.r2), pos(1));
console.log('C41 end', until(()=>winNow(),400), pos(0)); }
G.load(R('Moon slingshot')); { const p=P()[0], q=P()[1], box=G.boxes[0]; run(.2);
to(0,140); fire(0,'b','u'); to(0,175); fire(0,'a','d','l'); to(0,195); hopOn(1,'KeyU','KeyL',175); walkTo(1,'KeyJ',()=>q.y>500||q.y<300,200); run(1.5);
until(()=>q.vy>1450&&q.y<250&&q.y>150,600); fire(0,'b','u','l'); const wet=until(()=>q.zap>0||row(q)==11&&q.x<100||q.ground&&q.x>820,400); console.log('C41 without the moon the same fling drops into the water and red pops home', wet, pos(1));
box.x=262; box.y=440; run(.5); p.x=266; p.y=463; run(.2); jump(0,'r'); console.log('C41 and with the moon on, a jump from the water\'s edge falls short too', G.moonT>0, pos(0)); }
// 42 Wind-up
G.load(R('Wind-up')); { const p=P()[0], q=P()[1], toy=G.boxes[0]; run(.3);
run(8); console.log('C42 left alone the mouse just paces the floor', col(toy), row(toy), 'gate h', G.open.h);
to(1,370); jump(1,'r',b=>b.y<440); to(1,420); run(.1); console.log('C42 red hops on the step and stands on the button: trapdoor', G.open.H, pos(1));
const near=()=>Math.abs(p.x-toy.x)<16; for(let i=0;i<600&&!near();i++){ keys.ArrowLeft=p.x>toy.x+8; keys.ArrowRight=p.x<toy.x-8; update(1/60);} keys.ArrowLeft=keys.ArrowRight=false; press(0,'g'); console.log('C42 blue catches the mouse', !!toy.held);
to(0,370); jump(0,'r',b=>b.y<440); to(0,460); keys.ArrowRight=true; update(1/60); keys.ArrowRight=false; press(0,'g'); console.log('C42 and sets it down on the step, facing the hole', toy.wdir, pos(0));
const inpit=until(()=>row(toy)===12,900); run(.3); console.log('C42 the mouse walks through the hole and drops through the trapdoor onto the purple button', inpit, col(toy), 'gate h', G.open.h);
to(1,380); console.log('C42 to exits', walkTo(1,'KeyJ',()=>q.done,400), 'C42 end', walkTo(0,'ArrowLeft',()=>winNow(),500)); }
G.load(R('Wind-up')); { const p=P()[0], toy=G.boxes[0]; run(.3); const near=()=>Math.abs(p.x-toy.x)<16; for(let i=0;i<600&&!near();i++){ keys.ArrowLeft=p.x>toy.x+8; keys.ArrowRight=p.x<toy.x-8; update(1/60);} keys.ArrowLeft=keys.ArrowRight=false; press(0,'g'); to(0,370); jump(0,'r',b=>b.y<440); to(0,460); keys.ArrowRight=true; update(1/60); keys.ArrowRight=false; press(0,'g'); const far=until(()=>col(toy)>=21,900); const back=until(()=>col(toy)<=12,1200); console.log('C42 with nobody on the button the mouse walks over the trapdoor to the end and comes back out', far, back, 'gate h', G.open.h); }
// 43 Clockwork mouse
G.load(R('Clockwork mouse')); { const p=P()[0], q=P()[1], toy=G.boxes[0], C=G.wbtns.find(w=>w.timer); run(.3);
run(2); console.log('C43 the mouse paces in its pen', col(toy), 'gate', G.open.H);
to(0,460); fire(0,'b','u'); console.log('C43 blue shoots up through the glass floor of the box at its roof', J(G.portals.b2));
to(0,300); fire(0,'a','d'); console.log('C43 and down through the glass floor at the tunnel', J(G.portals.b1), pos(0));
to(1,260); run(.1); console.log('C43 red stands on the purple button: the pen opens', G.open.h);
const inbox=until(()=>row(toy)<=5,900); console.log('C43 the mouse walks into the tunnel, drops into the portal and lands in the glass box', inbox, col(toy), row(toy));
to(1,500); run(1); let shut=0; for(let i=0;i<600;i++){ update(1/60); if(!G.open.H) shut++; } console.log('C43 pacing back and forth it keeps the clock going: frames shut in 10 s', shut, 'clock', C.t.toFixed(2));
console.log('C43 to exits', walkTo(0,'ArrowRight',()=>p.done,300), 'C43 end', walkTo(1,'KeyL',()=>winNow(),400)); }
G.load(R('Clockwork mouse')); { const toy=G.boxes[0]; run(.3); to(1,260); run(8); console.log('C43 without a portal the mouse paces in the tunnel, and the gate stays shut', col(toy), row(toy), G.open.H); }
// 44 Stand-in
G.load(R('Stand-in')); { const p=P()[0], q=P()[1], toy=G.boxes[0]; run(.3);
to(1,347); fire(1,'b','d','r'); console.log('C44 red shoots through its glass floor onto the shelf', J(G.portals.r2));
to(1,163); fire(1,'a','d','r'); console.log('C44 and down onto the side of the low wall', J(G.portals.r1));
to(1,220); console.log('C44 red waits on blue\'s exit', pos(1));
to(0,560); hopOn(0,'Space','ArrowLeft',500); console.log('C44 blue climbs onto the low wall', pos(0));
const out=until(()=>row(toy)===11&&toy.x<420,900); console.log('C44 the mouse drops through the portals and walks at the watcher', out, col(toy));
walkTo(0,'ArrowLeft',()=>p.ground&&p.y>440,60); let z=0;
const ok=until(()=>{ keys.ArrowLeft=p.x>toy.x+34&&p.x>260; if(Math.abs(p.x-260)<4) z++; return winNow()||G.swapFx; },900); keys.ArrowLeft=false;
console.log('C44 blue sneaks behind it onto red\'s exit; the mouse steps on the swap button', ok, 'blue', pos(0), 'red', pos(1), 'C44 end', winNow()); }
G.load(R('Stand-in')); { const p=P()[0]; run(.3); to(0,560); hopOn(0,'Space','ArrowLeft',500); const z=walkTo(0,'ArrowLeft',()=>p.zap>0,400); console.log('C44 without the mouse in front the watcher zaps blue', z, pos(0)); }
G.load(R('Stand-in')); { const toy=G.boxes[0]; run(8); console.log('C44 without portals the mouse paces on its shelf', col(toy), row(toy)); }
// 45 Let it go
G.load(R('Let it go')); { const p=P()[0], q=P()[1], bal=G.boxes[0], cb=G.wbtns[0]; run(.3);
keys.KeyL=true; until(()=>q.x>300,200); const wet=until(()=>q.x<200,300); keys.KeyL=false; console.log('C45 without the balloon red drops in the water and comes home', wet, pos(1));
to(0,bal.x-8); press(0,'g'); keys.ArrowRight=true; until(()=>p.x>260,200); const land=until(()=>p.ground,600); keys.ArrowRight=false; p.vx=0; console.log('C45 blue walks off with the balloon and drifts over the water', land, pos(0));
to(0,650); press(0,'g'); const pop=until(()=>bal.tied,900); console.log('C45 blue lets go under the open sky: the balloon pops and is back on its peg', pop, col(bal), row(bal));
to(1,bal.x-8); press(1,'g'); keys.KeyL=true; until(()=>q.x>260,200); until(()=>q.ground,600); keys.KeyL=false; q.vx=0; to(1,740); keys.KeyL=true; update(1/60); keys.KeyL=false; press(1,'g'); const up=until(()=>cb.down,400); run(5); console.log('C45 red brings it over and lets go under the ceiling button: it stays', up, cb.down, 'gate', G.open.H);
console.log('C45 to exits', walkTo(0,'ArrowRight',()=>p.done,400), 'C45 end', walkTo(1,'KeyL',()=>winNow(),400)); }
G.load(R('Let it go')); { const p=P()[0], bal=G.boxes[0], cb=G.wbtns[0]; run(.3); to(0,bal.x-8); press(0,'g'); keys.ArrowRight=true; until(()=>p.x>260,200); until(()=>p.ground,600); keys.ArrowRight=false; p.vx=0; to(0,740); keys.ArrowRight=true; update(1/60); keys.ArrowRight=false; press(0,'g'); until(()=>cb.down,400); to(0,740); let got=false; keys.Space=true; pushKey('Space'); for(let i=0;i<50&&!got;i++){ update(1/60); pushKey('KeyC'); update(1/60); got=!!bal.held; } keys.Space=false; until(()=>p.ground,100); console.log('C45 a balloon on the ceiling button can be pulled down again by its string', got, 'gate', G.open.H); }
// 46 Moon glider
G.load(R('Moon glider')); { const p=P()[0], q=P()[1], bal=G.boxes[0]; run(.3);
to(1,60); console.log('C46 red holds the moon button', G.moonT>0);
to(0,160); press(0,'g'); console.log('C46 blue takes the balloon', bal.held===p);
to(0,215); keys.ArrowRight=true; keys.Space=true; pushKey('Space'); const far=until(()=>p.ground,600); keys.ArrowRight=false; keys.Space=false; p.vx=0; console.log('C46 blue jumps high and drifts over the water', far, pos(0));
press(0,'g'); run(.2); to(0,820); run(.1); console.log('C46 blue lets the balloon go and stands on the blue button: a bridge of light', G.open.H, G.bridgeSegs?G.bridgeSegs.length:'');
to(1,230); hopOn(1,'KeyU','KeyL',300); console.log('C46 red jumps up onto the bridge', pos(1)); walkTo(1,'KeyL',()=>q.x>680,300); hopOn(1,"KeyU","KeyL",830); console.log('C46 red walks it and hops up to the ledge', pos(1), q.y);
console.log('C46 to exits', walkTo(1,'KeyL',()=>q.done,200), 'C46 end', walkTo(0,'ArrowRight',()=>winNow(),300)); }
G.load(R('Moon glider')); { const p=P()[0]; run(.3); to(1,60); to(0,215); keys.ArrowRight=true; keys.Space=true; pushKey('Space'); until(()=>p.ground||p.zap>0,600); keys.ArrowRight=false; keys.Space=false; console.log('C46 on the moon without the balloon blue splashes', pos(0), p.zap>0); }
G.load(R('Moon glider')); { const p=P()[0]; run(.3); to(0,160); press(0,'g'); to(0,215); keys.ArrowRight=true; keys.Space=true; pushKey('Space'); until(()=>p.ground||p.zap>0,900); keys.ArrowRight=false; keys.Space=false; console.log('C46 with the balloon but no moon blue drifts into the water', pos(0), p.zap>0); }
// 47 Balloon post
G.load(R('Balloon post')); { const p=P()[0], q=P()[1], bal=G.boxes[0]; run(.3);
to(0,403); fire(0,'a','u','l'); to(0,500); fire(0,'b','u'); console.log('C47 blue: a portal at the start of the tunnel, through its glass floor, and one under the high block', J(G.portals.b1), J(G.portals.b2));
to(1,397); fire(1,'a','u','r'); to(1,637); fire(1,'b','u','r'); console.log('C47 red: a portal at the end of the tunnel and one in the side of the shaft', J(G.portals.r1), J(G.portals.r2));
to(1,160); press(1,'g'); to(1,500); press(1,'g'); console.log('C47 red lets the balloon go under the high block', bal.held);
const up=until(()=>G.open.H,900); console.log('C47 it floats up through blue\'s portals, it slides along the tunnel into red\'s, and it rises onto the button', up, col(bal), row(bal));
run(6); console.log('C47 and it stays there', G.open.H);
console.log('C47 to exits', walkTo(0,'ArrowRight',()=>p.done,400), 'C47 end', walkTo(1,'KeyL',()=>winNow(),400)); }
G.load(R('Balloon post')); { const bal=G.boxes[0]; run(.3); to(0,403); fire(0,'a','u','l'); to(0,500); fire(0,'b','u'); to(1,160); press(1,'g'); to(1,500); press(1,'g'); let far=0; until(()=>{far=Math.max(far,bal.x); return bal.tied;},900); console.log('C47 without red\'s portals the balloon stops at the end of the tunnel and pops back to its peg', far.toFixed(0), bal.tied, G.open.H); }
// 48 Mouse cannon
G.load(R('Mouse cannon')); { const p=P()[0], q=P()[1], toy=G.boxes[0]; run(.3);
to(0,480); hopOn(0,'Space','ArrowLeft',380); walkTo(0,'ArrowLeft',()=>p.ground&&p.y>440,200); console.log('C48 blue hops over the pen', pos(0));
to(0,180); fire(0,'b','u'); to(0,203); fire(0,'a','d','l'); console.log('C48 blue makes a loop over the blue floor', J(G.portals.b1), J(G.portals.b2));
to(1,460); run(.1); console.log('C48 red stands on the purple button and lets the mouse out', G.open.h);
to(0,280); hopOn(0,'Space','ArrowRight',323); console.log('C48 blue waits on the roof of the pen', pos(0)); let n=0, last=toy.y; const fast=until(()=>{ if(toy.y<last-200) n++; last=toy.y; return n>=2; },900); console.log('C48 the mouse walks into the loop and falls round and round', fast, Math.round(toy.vy));
fire(0,'b','u','l'); console.log('C48 blue moves the ceiling portal high on the wall', J(G.portals.b2));
const cup=until(()=>toy.ground&&toy.y<360,300); console.log('C48 the mouse flies over and lands in the cup', cup, col(toy), row(toy));
run(1); let shut=0; for(let i=0;i<600;i++){ update(1/60); if(!G.open.H) shut++; } console.log('C48 it paces over the clock: frames shut in 10 s', shut);
console.log('C48 to exits', walkTo(0,'ArrowRight',()=>p.done,300), 'C48 end', walkTo(1,'KeyL',()=>winNow(),300)); }
G.load(R('Mouse cannon')); { const p=P()[0], toy=G.boxes[0]; run(.3); to(0,480); hopOn(0,'Space','ArrowLeft',380); walkTo(0,'ArrowLeft',()=>p.ground&&p.y>440,200); to(0,180); fire(0,'b','u'); to(0,203); fire(0,'a','d','l'); to(1,460); to(0,310); let n=0, last=toy.y; until(()=>{ if(toy.y<last-200) n++; last=toy.y; return n>=2; },900); fire(0,'b','u','l'); until(()=>toy.ground,300); run(1); console.log('C48 from the floor the portal goes too low on the wall: it hits the side of the cup and falls', J(G.portals.b2), col(toy), row(toy), G.open.H); }
// 49 Stage fright
G.load(R('Stage fright')); { const p=P()[0], q=P()[1]; run(.3);
to(1,723); fire(1,'a','u','l'); fire(1,'b','r'); run(.1); console.log('C49 red catches the light in the roof and lets it out of the wall: the target lights and the lamp shines', J(G.portals.r1), J(G.portals.r2), G.open.H);
to(0,837); fire(0,'a','u','r'); to(0,680); fire(0,'b','u','l'); run(.1); console.log('C49 blue sends the bridge through its portals: it comes down from the roof', J(G.portals.b1), J(G.portals.b2), G.bridgeSegs.filter(s=>s.dy).length);
const w=G.watchers[0]; console.log('C49 the watcher sees only as far as', Math.round(w.reach));
walkTo(0,'ArrowLeft',()=>p.ground&&p.y>440,200); walkTo(1,'KeyJ',()=>q.ground&&q.y>440,200); run(.6); console.log('C49 both drop to the floor behind the curtain', pos(0), pos(1), 'zapped', p.zap>0||q.zap>0);
console.log('C49 to exits', walkTo(0,'ArrowRight',()=>p.done,300), 'C49 end', walkTo(1,'KeyL',()=>winNow(),300)); }
G.load(R('Stage fright')); { const p=P()[0]; run(.3); to(0,680); walkTo(0,'ArrowLeft',()=>p.ground&&p.y>440,200); const z=until(()=>p.zap>0,120); console.log('C49 without the curtain the watcher zaps blue back up', z, pos(0)); }
// 50 Mirror in a bottle
G.load(R('Mirror in a bottle')); { const p=P()[0], q=P()[1], m=G.boxes[0]; run(.3);
to(1,237); fire(1,'a','d','l'); fire(1,'b','l'); run(.1); console.log('C50 red shoots through the glass: the light now crosses its room', J(G.portals.r1), J(G.portals.r2), G.laserSegs.length);
to(0,560); press(0,'g'); console.log('C50 blue picks up the mirror box', m.held===p);
to(0,660); run(.1); console.log('C50 blue steps on the swap button holding it', 'blue', pos(0), 'red', pos(1), m.held===p);
to(0,326); keys.ArrowRight=true; update(1/60); keys.ArrowRight=false; keys.ArrowUp=true; run(.1); press(0,'g'); keys.ArrowUp=false; run(.2); console.log('C50 blue sets it down in the light, arrow up: the target lights', J(m.dir), col(m), G.receivers[0].lit, 'gate', G.open.H);
to(1,700); to(1,650); run(.1); console.log('C50 red steps off the swap button and on again', 'blue', pos(0), 'red', pos(1));
console.log('C50 to exits', walkTo(0,'ArrowRight',()=>p.done,400), 'C50 end', walkTo(1,'KeyL',()=>winNow(),300)); }
G.load(R('Mirror in a bottle')); { const p=P()[0], q=P()[1], m=G.boxes[0]; run(.3); to(1,237); fire(1,'a','d','l'); fire(1,'b','l'); to(0,560); press(0,'g'); keys.ArrowUp=true; to(0,326); jump(0,null); jump(0,null); keys.ArrowUp=false; console.log('C50 a mirror held up outside cannot reach the light', G.receivers[0].lit, G.open.H); }
// 51 Knock knock
G.load(R('Knock knock')); { const p=P()[0], q=P()[1], box=G.boxes[0], w=G.watchers[0]; run(.3);
to(0,197); fire(0,'b','u','r'); to(0,180); fire(0,'a','u'); console.log('C51 blue: a portal in the roof right over the watcher, and one in the roof here', J(G.portals.b2), J(G.portals.b1));
to(1,60); console.log('C51 red holds the moon button', G.moonT>0);
to(0,250); press(0,'g'); to(0,180); keys.ArrowUp=true; update(1/60); press(0,'g'); keys.ArrowUp=false; console.log('C51 blue throws the box straight up', box.held, Math.round(box.vy));
const ko=until(()=>w.out,240); console.log('C51 it goes into the roof, drops out over the watcher and knocks it over', ko, col(box), row(box));
to(1,420); hopOn(1,'KeyU','KeyL',500); hopOn(1,'KeyU','KeyL',540); hopOn(1,'KeyU','KeyL',575); console.log('C51 red climbs the steps', pos(1));
console.log('C51 to exits', walkTo(1,'KeyL',()=>q.done,300)); to(0,420); hopOn(0,'Space','ArrowRight',500); hopOn(0,'Space','ArrowRight',540); hopOn(0,'Space','ArrowRight',575); console.log('C51 end', walkTo(0,'ArrowRight',()=>winNow(),300)); }
G.load(R('Knock knock')); { const p=P()[0], box=G.boxes[0], w=G.watchers[0]; run(.3); to(0,197); fire(0,'b','u','r'); to(0,180); fire(0,'a','u'); to(0,250); press(0,'g'); to(0,180); keys.ArrowUp=true; update(1/60); press(0,'g'); keys.ArrowUp=false; run(2); console.log('C51 without the moon the box falls back short of the roof', w.out, row(box)); }
G.load(R('Knock knock')); { const q=P()[1]; run(.3); to(1,420); hopOn(1,'KeyU','KeyL',500); hopOn(1,'KeyU','KeyL',540); hopOn(1,'KeyU','KeyL',575); const z=walkTo(1,'KeyL',()=>q.zap>0,200); console.log('C51 walking up to the exits the watcher zaps red', z); }
// 52 Double duty
G.load(R('Double duty')); { const p=P()[0], q=P()[1], m=G.boxes[0]; run(.3);
to(1,323); fire(1,'a','u','l'); fire(1,'b','r'); run(.1); console.log('C52 red catches the light on the left wall and lets it out low on the right, along the floor', J(G.portals.r1), J(G.portals.r2));
to(0,680); press(0,'g'); to(0,510); keys.ArrowUp=true; run(.1); press(0,'g'); keys.ArrowUp=false; run(.2); console.log('C52 blue sets the mirror on the button, arrow up', col(m), J(m.dir), 'button', G.wbtns.find(w=>!w.timer).down, 'target', G.receivers[0].lit, 'gate', G.open.H);
to(1,200); to(0,780); run(.1); console.log('C52 red waits by the gate; blue presses the clock', G.open.H); const t0=G.roomT;
console.log('C52 to exits', walkTo(1,'KeyJ',()=>q.done,300), 'C52 end', walkTo(0,'ArrowLeft',()=>winNow(),400), 'in', (G.roomT-t0).toFixed(1), 's'); }
G.load(R('Double duty')); { const p=P()[0], q=P()[1], m=G.boxes[0]; run(.3); to(1,323); fire(1,'a','u','l'); fire(1,'b','r'); to(0,680); press(0,'g'); to(0,510); run(.1); press(0,'g'); run(.2); to(0,780); run(.1); console.log('C52 with its arrow along the floor the button is down but the target is dark', J(m.dir), G.receivers[0].lit, G.open.H); }
// 53 Hand-off
G.load(R('Hand-off')); { const p=P()[0], q=P()[1]; run(.3);
to(1,140); fire(1,'b','u'); to(1,170); fire(1,'a','d','l'); to(1,200); console.log('C53 red makes a loop in its glass room', J(G.portals.r1), J(G.portals.r2));
keys.KeyJ=true; until(()=>q.y<300,200); keys.KeyJ=false; q.vx=0; let n=0, last=q.y; until(()=>{ if(q.y<last-200) n++; last=q.y; return n>=1; },400); console.log('C53 red falls round', Math.round(q.vy));
walkTo(0,'ArrowRight',()=>q.x>600,300); run(.1); console.log('C53 blue steps on the swap button: blue is falling in the loop now, red is out', pos(0), Math.round(p.vy), pos(1));
fire(1,'b','u','l'); console.log('C53 red moves the roof portal to the side of the glass room', J(G.portals.r2));
const far=until(()=>p.ground&&p.x>760,300); console.log('C53 blue flies out and onto the high ledge', far, pos(0));
console.log('C53 to exits', walkTo(0,'ArrowLeft',()=>p.done,200), 'C53 end', walkTo(1,'KeyJ',()=>winNow(),300)); }
G.load(R('Hand-off')); { const p=P()[0], q=P()[1]; run(.3); walkTo(0,'ArrowRight',()=>q.x>600,300); run(.1); console.log('C53 swapping too soon puts blue in the glass room with no loop', pos(0), pos(1));
walkTo(0,'ArrowRight',()=>p.zap>0,300); walkTo(1,'KeyJ',()=>q.zap>0,400); run(.3); console.log('C53 the puddles send each one home: blue outside, red inside', pos(0), pos(1)); }
// 54 Downdraft
G.load(R('Downdraft')); { const p=P()[0], q=P()[1], bal=G.boxes[0]; run(.3);
to(1,363); fire(1,'a','u','l'); to(1,530); fire(1,'b','d','l'); run(.1); console.log('C54 red catches the light on the left wall and lets it out of the floor, up at the target', J(G.portals.r1), J(G.portals.r2), G.receivers[0].lit);
to(0,597); fire(0,'b','u','r'); hopOn(0,'Space','ArrowLeft',440); to(0,410); fire(0,'a','d','l'); console.log('C54 blue: a portal in the roof of the glass shaft and one in the floor under the bubbles', J(G.portals.b2), J(G.portals.b1));
hopOn(0,'Space','ArrowLeft',300); to(0,260); press(0,'g'); console.log('C54 blue jumps the bubbles and takes the balloon', bal.held===p, pos(0));
walkTo(0,'ArrowRight',()=>p.x>362,60); const down=until(()=>p.ground&&p.x>760,300); console.log('C54 walks into the bubbles with it and rides them down into the shaft', down, pos(0));
press(0,'g'); run(1); console.log('C54 lets go: the bubbles hold the balloon down on the button', col(bal), row(bal), G.wbtns[0].down, 'gate', G.open.H);
walkTo(0,'ArrowRight',()=>p.zap>0,200); run(.5); console.log('C54 the puddle sends blue home', pos(0), 'gate', G.open.H);
hopOn(1,'KeyU','KeyJ',460); hopOn(1,'KeyU','KeyJ',300); hopOn(0,'Space','ArrowLeft',460); hopOn(0,'Space','ArrowLeft',300);
console.log('C54 both jump the portal and the bubbles', pos(0), pos(1), 'C54 to exits', walkTo(0,'ArrowLeft',()=>p.done,300), 'C54 end', walkTo(1,'KeyJ',()=>winNow(),300)); }
G.load(R('Downdraft')); { const p=P()[0], bal=G.boxes[0]; run(.3); to(0,597); fire(0,'b','u','r'); hopOn(0,'Space','ArrowLeft',440); to(0,410); fire(0,'a','d','l'); hopOn(0,'Space','ArrowLeft',300); to(0,260); press(0,'g'); press(0,'g'); run(3); console.log('C54 a balloon let go anywhere else floats to the roof', col(bal), row(bal), G.wbtns[0].down); }
// 55 Home run
G.load(R('Home run')); { const p=P()[0], q=P()[1], box=G.boxes[0]; run(.3);
press(1,'g'); console.log('C55 red picks up the box', box.held===q); fire(1,'a','l'); q.vx=0; until(()=>box.ground&&box.y>400,300); console.log('C55 and throws it down out of its room', col(box), row(box));
walkTo(0,'ArrowRight',()=>p.ground&&p.y>440,200); to(0,box.x-20); press(0,'g'); console.log('C55 blue drops down and takes it', box.held===p);
to(0,375); hopOn(0,'Space','ArrowRight',450); to(0,495); press(0,'g'); run(.2); console.log('C55 and sets it on the purple button: the gate in red\'s room opens', col(box), G.open.h);
walkTo(0,'ArrowRight',()=>q.y>400,200); run(.1); console.log('C55 blue steps on the swap button: blue is up in red\'s room, red is down here', pos(0), pos(1));
walkTo(1,'KeyJ',()=>q.zap>0,400); run(.5); console.log('C55 red jumps in the water and pops back home', pos(1));
console.log('C55 to exits', walkTo(0,'ArrowRight',()=>p.done,300), 'C55 end', walkTo(1,'KeyL',()=>winNow(),300)); }
G.load(R('Home run')); { const p=P()[0]; run(.3); walkTo(0,'ArrowRight',()=>p.ground&&p.y>440,200); walkTo(0,'ArrowRight',()=>p.zap>0,300); run(.5); console.log('C55 blue in the water just pops back to its own ledge', pos(0)); }
// 56 Sunshade
G.load(R('Sunshade')); { const p=P()[0], q=P()[1], bal=G.boxes[0]; run(.3);
console.log('C56 light on the target: purple gate open, orange gate shut', G.receivers[0].lit, G.open.h, G.kShut);
to(1,640); hopOn(1,'KeyU','KeyL',740); console.log('C56 red jumps the gap and goes through the purple gate', 'C56 to exits', walkTo(1,'KeyL',()=>q.done,300));
to(0,540); fire(0,'a','d'); fire(0,'b','u'); console.log('C56 blue: through the glass roof, a portal in the floor of the little room, and one in the roof above', J(G.portals.b1), J(G.portals.b2));
to(0,220); press(0,'g'); to(0,540); press(0,'g'); console.log('C56 blue fetches the balloon and lets it go there', bal.held);
const shade=until(()=>!G.receivers[0].lit,400); console.log('C56 it floats up into the roof, out of the floor below and stops under the glass in the light', shade, col(bal), row(bal), 'orange gate open', !G.kShut);
walkTo(0,'ArrowRight',()=>p.y>440,200); console.log('C56 blue drops down by the orange gate', pos(0), 'C56 end', walkTo(0,'ArrowRight',()=>winNow(),300)); }
G.load(R('Sunshade')); { const p=P()[0], bal=G.boxes[0]; run(.3); to(0,220); press(0,'g'); to(0,400); press(0,"g"); run(1.5); const lit1=G.receivers[0].lit; run(6); console.log("C56 let go anywhere else, the light stays on the target and the balloon pops home", lit1, G.receivers[0].lit, bal.tied, G.kShut); }
// 57 Swish
G.load(R('Swish')); { const p=P()[0], q=P()[1], ball=G.boxes[0]; run(.2);
hopOn(1,'KeyU','KeyL',175); to(1,180); fire(1,'a','d'); run(.3); console.log('C57 red climbs on the glass box and shoots through it under the ball', J(G.portals.r1));
hopOn(1,'KeyU','KeyL',250); until(()=>q.ground,60); to(1,262); fire(1,'b','u'); run(.6); console.log('C57 and into the red block in the roof: the ball drops out of it onto the blue block', J(G.portals.r2), col(ball), row(ball));
to(1,400); hopOn(0,'Space','ArrowRight',175); to(0,232); fire(0,'a','u','r'); run(.3); console.log('C57 blue, from the end of the glass box, shoots up through the tube under the blue block in its roof', J(G.portals.b1));
walkTo(0,'ArrowRight',()=>p.x>280&&p.ground,100); to(0,292); fire(0,'b','d','l'); run(1); console.log('C57 and into the floor under the ball: it drops through the hoop', J(G.portals.b2), G.gateOpen, ball.basket&&ball.basket.tx);
console.log('C57 to exits', walkTo(1,'KeyL',()=>q.done,400)); hopOn(0,'Space','ArrowRight',330); console.log('C57 blue jumps the hole, C57 end', walkTo(0,'ArrowRight',()=>winNow(),400)); }
G.load(R('Swish')); { const p=P()[0], q=P()[1], ball=G.boxes[0]; run(.2); hopOn(0,'Space','ArrowRight',175); to(0,232); fire(0,'a','u','r'); walkTo(0,'ArrowRight',()=>p.x>280&&p.ground,100); to(0,292); fire(0,'b','d','l'); run(.3);
to(0,330); at(q,8,11); run(.1); const fell=walkTo(1,'KeyJ',()=>q.y<300,300); console.log('C57 blue floor portal first: red walking over the blue block falls in, up in the tube', fell, pos(1)); run(1.5); console.log('C57 lands in the water and goes home', pos(1), 'gate', G.gateOpen);
hopOn(1,'KeyU','KeyL',175); to(1,215); hopOn(1,'KeyU','KeyL',300); console.log('C57 jumping over the hole works', pos(1)); }
// 58 Night shift
G.load(R('Night shift')); { const p=P()[0], q=P()[1], w=G.watchers[0]; run(.2);
to(1,394); fire(1,'a','u','l'); run(.3); console.log('C58 red shoots up into the red block by the light', J(G.portals.r1));
hopOn(1,'KeyU','KeyL',455); to(1,455); to(0,180); console.log('C58 blue holds the moon button', G.moonT>0);
hopOn(1,'KeyU','KeyL',768); until(()=>q.ground,200); to(1,766); console.log('C58 red moon-jumps from the wall onto the high shelf', pos(1), q.ground);
fire(1,'b','d','l'); run(.3); console.log('C58 and shoots down into the red side of the wall: the light runs along the floor into its eye', J(G.portals.r2), w.dazzle);
walkTo(1,'KeyJ',()=>q.x<640,300); until(()=>q.ground,200); console.log('C58 red drops off the shelf and walks back past the dazzled watcher, not zapped', q.x>600&&row(q)==11, pos(1));
to(1,640); hopOn(1,'KeyU','KeyJ',470); until(()=>q.ground,200); console.log('C58 red jumps back over the water', pos(1)); walkTo(1,'KeyJ',()=>q.x<190,300); console.log('C58 and joins blue on the moon button', pos(1), G.moonT>0);
hopOn(0,'Space','ArrowRight',455); until(()=>p.ground,200); to(0,455); hopOn(0,'Space','ArrowRight',800); until(()=>p.ground,200); console.log('C58 blue moon-jumps onto the shelf', pos(0), 'C58 to exits', walkTo(0,'ArrowRight',()=>p.done,300));
to(1,380); hopOn(1,'KeyU','KeyL',455); until(()=>q.ground,100); hopOn(1,'KeyU','KeyL',640); until(()=>q.ground,100); console.log('C58 red jumps the water, C58 end', walkTo(1,'KeyL',()=>winNow(),400), 'watcher tipped over on the way', w.out); }
G.load(R('Night shift')); { const q=P()[1], w=G.watchers[0]; run(.2); to(1,380); hopOn(1,'KeyU','KeyL',455); until(()=>q.ground,100); to(1,455);
hopOn(1,'KeyU','KeyL',640); const z=walkTo(1,'KeyL',()=>row(q)==11&&q.x<200,300); console.log('C58 without the light, red jumping the water is zapped and sent home', z, pos(1));
to(1,380); hopOn(1,'KeyU','KeyL',455); until(()=>q.ground,100); to(1,455); hopOn(1,'KeyU','KeyL',768); until(()=>q.ground,200); console.log('C58 and without the moon a jump from the wall falls short of the shelf, into the water and home', row(q)==11&&q.x<400, pos(1)); }
// 59 Lighthouse
G.load(R('Lighthouse')); { const p=P()[0], q=P()[1], m=G.boxes[0]; run(.2);
to(0,150); to(1,235); fire(1,'a','d','l'); to(1,400); fire(1,'b','u','l'); run(.3); console.log('C59 red: a portal in the floor under the light and one on the side of the little red block: light across the room', J(G.portals.r1), J(G.portals.r2), G.receivers[0].lit);
to(0,370); hopOn(0,'Space','ArrowRight',470); until(()=>p.ground,60); to(0,500); fire(0,'a','r'); run(.2); console.log('C59 blue jumps the blue block and shoots through the glass into the bottom of the bubble pipe', J(G.portals.b1));
hopOn(0,'Space','ArrowLeft',380); until(()=>p.ground,60); to(0,365); fire(0,'b','u','r'); to(0,260); to(0,280); run(.2); console.log('C59 then into the blue block', J(G.portals.b2));
press(0,'g'); console.log('C59 picks up the mirror box', m.held===p); keys.ArrowUp=true; run(.1); keys.ArrowUp=false; run(.05); console.log('C59 arrow up', J(m.dir)); press(0,'a'); run(4);
console.log('C59 throws it into the portal: the bubbles hold it up under the glass in the light, the light goes up to the target', col(m), row(m), J(m.dir), G.receivers[0].lit, 'gate', G.open.H);
console.log('C59 to exits', walkTo(1,'KeyJ',()=>q.done,400)); console.log('C59 end', walkTo(0,'ArrowLeft',()=>winNow(),400)); }
G.load(R('Lighthouse')); { const p=P()[0], q=P()[1], m=G.boxes[0]; run(.2);
to(0,150); to(1,235); fire(1,'a','d','l'); to(1,400); fire(1,'b','u','l'); to(0,370); hopOn(0,'Space','ArrowRight',470); until(()=>p.ground,60); to(0,500); fire(0,'a','r'); hopOn(0,'Space','ArrowLeft',380); until(()=>p.ground,60); to(0,365); fire(0,'b','u','r'); to(0,260); to(0,280);
press(0,'g'); press(0,'a'); run(4); console.log('C59 thrown with its arrow still pointing the way you walked, it parks in the light but sends it on into the wall', col(m), row(m), J(m.dir), G.receivers[0].lit);
at(q,9,11); run(.1); hopOn(1,'KeyU','KeyL',420); run(2); console.log('C59 a robot that jumps into the blue portal ends up in the bubble pipe', pos(1)); keys.KeyL=true; let out=false; for(let i=0;i<12&&!out;i++){ pushKey('KeyU'); out=until(()=>q.x<700,24); } keys.KeyL=false; run(.5); console.log('C59 and gets back out: jump out of the bubbles, drop and walk into the portal', out, pos(1)); }
// 60 Mouse on the moon
G.load(R('Mouse on the moon')); { const p=P()[0], q=P()[1], mouse=G.boxes.find(b=>b.walker), ball=G.boxes.find(b=>b.ball); run(.2);
hopOn(1,'KeyU','KeyL',445); until(()=>q.ground,60); to(1,460); fire(1,'a','d'); run(.2); hopOn(1,'KeyU','KeyL',540); until(()=>q.ground,60); fire(1,'b','r'); run(1.5);
console.log('C60 red: through the glass box under the ball, and through the glass pipe into its far wall', J(G.portals.r1), J(G.portals.r2));
let top=999; for(let i=0;i<120;i++){ update(1/60); top=Math.min(top,ball.y); } console.log('C60 the ball drops onto the pad in the pipe, but it bounces nowhere near the hoop', col(ball), Math.round(top), 'gate', G.gateOpen);
hopOn(0,'Space','ArrowLeft',190); until(()=>p.ground,60); walkTo(0,'ArrowLeft',()=>p.x<120&&p.ground,200); to(0,85); fire(0,'a','u','r'); fire(0,'b','l'); run(.2);
console.log('C60 blue drops into the corner and shoots through the glass into the side of the mouse cage, then the wall beside it', J(G.portals.b1), J(G.portals.b2));
until(()=>G.moonT>0,600); console.log('C60 the mouse walks into the portal, out by the hole, through it and down onto the moon button', col(mouse), row(mouse), G.moonT>0);
until(()=>G.gateOpen,600); console.log('C60 on the moon the ball bounces up through the hoop: the yellow gate opens', G.gateOpen, ball.basket&&ball.basket.tx);
run(3); console.log('C60 the mouse keeps pacing on the moon button', col(mouse), row(mouse), G.moonT>0);
hopOn(0,'Space','ArrowRight',110); until(()=>p.ground,200); hopOn(0,'Space','ArrowRight',175); until(()=>p.ground,200); to(0,370); hopOn(0,'Space','ArrowRight',445); until(()=>p.ground,300); to(0,490); keys.Space=true; pushKey('Space'); until(()=>p.y<175,200); keys.Space=false; walkTo(0,'ArrowRight',()=>p.x>545,200); until(()=>p.ground,300); console.log('C60 blue moon-jumps up to the gate', pos(0));
hopOn(1,'KeyU','KeyJ',500); until(()=>q.ground,300); to(1,490); keys.KeyU=true; pushKey('KeyU'); until(()=>q.y<175,200); keys.KeyU=false; walkTo(1,'KeyL',()=>q.x>545,200); until(()=>q.ground,300); console.log('C60 red too', pos(1));
console.log('C60 to exits', walkTo(1,'KeyL',()=>q.done,400)); console.log('C60 end', walkTo(0,'ArrowRight',()=>winNow(),400)); }
G.load(R('Mouse on the moon')); { const p=P()[0], q=P()[1]; run(.2);
hopOn(0,'Space','ArrowLeft',190); until(()=>p.ground,60); walkTo(0,'ArrowLeft',()=>p.x<120&&p.ground,200); walkTo(0,'ArrowRight',()=>p.x>140,60); console.log('C60 a robot cannot squeeze through the mouse hole to the moon button', Math.round(p.x)<120, G.moonT>0);
to(1,370); hopOn(1,'KeyU','KeyL',445); until(()=>q.ground,100); to(1,490); keys.KeyU=true; pushKey('KeyU'); until(()=>q.y<175||q.vy>0,200); keys.KeyU=false; walkTo(1,'KeyL',()=>q.x>545,100); until(()=>q.ground,300); console.log('C60 and without the moon, a jump from the glass box does not reach the gate ledge', pos(1)); }
}
