const $=id=>document.getElementById(id), T=THREE, rand=Math.random, pi=Math.PI;
const renderer=new T.WebGLRenderer({canvas:$('world'),alpha:true,antialias:true});
const scene=new T.Scene(), camera=new T.OrthographicCamera(0,1,1,0,1,5000);
camera.position.z=2500;
const ctx=$('weather').getContext('2d'), mode=()=>document.body.dataset.mode;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W,H,mobile,index=0,count=0,balls=[],flights=[],dust=[],last=0,hints=false,enabled=true,dirty=true;
scene.add(new T.HemisphereLight(0xfffaff,0xa8c6ff,1.87));
function light(color,power,x,y,z){
 const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)
}
light(0xecf7ff,.72,-2,0,5);light(0xfff3dc,2.1,4,7,3); light(0xfff0cc,3,3,4,-4);
function texture(draw){
 const c=document.createElement('canvas');c.width=c.height=256;
 draw(c.getContext('2d'));return new T.CanvasTexture(c)
}
const grain=texture(c=>{
 const data=c.createImageData(256,256);
 for(let i=0;i<data.data.length;i+=4){let n=194+rand()*61;data.data.set([n,n,n,255],i)}
 c.putImageData(data,0,0)
});
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,1.5);
const shade=texture(c=>{
 const g=c.createRadialGradient(128,128,0,128,128,128);
 g.addColorStop(0,'#1c417fe6');g.addColorStop(.48,'#31579e80');g.addColorStop(1,'#305dae00');c.fillStyle=g;c.fillRect(0,0,256,256)
});
const shadowMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false});
const snow=new T.MeshStandardMaterial({color:0xffffff,map:grain,bumpMap:grain,bumpScale:.38,roughness:.89});
const sphere=new T.SphereGeometry(1,48,32), rough=sphere.clone(),plane=new T.PlaneGeometry(2,2);
const pos=rough.attributes.position;
for(let i=0;i<pos.count;i++){
 let v=new T.Vector3().fromBufferAttribute(pos,i);
 v.multiplyScalar(1+.012*Math.sin(v.x*12+v.y*8)*Math.cos(14*v.z)+.007*Math.sin(v.y*34+v.z*19));
 pos.setXYZ(i,v.x,v.y,v.z)
}
rough.computeVertexNormals();
const materials=new Map();
function material(color){
 if(color.isMaterial)return color;
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.54}));
 return materials.get(color)
}
function add(parent,obj,x=0,y=0,z=0){
 parent.add(obj);obj.position.set(x,y,z);return obj
}
function oval(parent,color,x,y,z,w,h=w,d=w,geometry=sphere){
 const m=add(parent,new T.Mesh(geometry,material(color)),x,y,z);
 m.scale.set(w,h,d);return m
}
const group=(parent,...xyz)=>add(parent,new T.Group(),...xyz);
const man=group(scene),base=group(man),torso=group(man,0,2.05),head=group(man,0,3.25);
oval(base,snow,0,.84,0,1.04,.96,1,rough);
const ground=oval(man,shadowMat,-.29,-.091,-1.3,1.94,.31,1,plane);
const lumps=Array.from({length:8},(_,i)=>oval(man,snow,Math.cos(i*2.4)*.69,.13,Math.sin(i*2.4)*.62,.38,.28,.37,rough));
oval(torso,snow,0,0,0,.819,.797,.8,rough);
oval(head,snow,0,0,0,.72,.675,.706,rough);
const black=0x202236,red=0xe31938,cream=0xfff7dc,wood=0x663016;
const face=group(head),arms=group(torso),clothes=group(man),smile=group(face),eyes=[],twigs=[];
for(const s of [-1,1]){
 const eye=group(face,s*.248,.055,.655);eyes.push(eye);
 oval(eye,black,0,0,0,.072,.096,.06);
 oval(eye,0xffffff,.018,.036,.054,.021);
 oval(face,0xff9495,s*.417,-.096,.564,.112,.069,.023).rotation.y=s*.66;
 const arm=group(arms,s*.6,.07,0);arm.scale.x=s;twigs.push(arm);
 function stick(x,y,x2,y2,r){
  const seg=add(arm,new T.Mesh(new T.CylinderGeometry(r*.71,r,Math.hypot(x2-x,y2-y),12),material(wood)),(x+x2)/2,(y+y2)/2,0);
  seg.rotation.z=-Math.atan2(x2-x,y2-y);oval(arm,wood,x2,y2,0,r*.74)
 }
 stick(0,0,.52,.24,.062);stick(.51,.23,.92,.6,.05);stick(.69,.39,.69,.68,.039);stick(.75,.44,1,.46,.035)
}
for(let i=-3;i<=3;i++)oval(smile,black,i*.084,-.292+i*i*.012,.63,.03);
const nose=add(face,new T.Mesh(new T.ConeGeometry(.123,.48,32),material(0xff7214)),0,-.055,.884);
nose.rotation.x=1.48;
for(let i=-1;i<=1;i++)oval(arms,black,0,i*.311-.052,i===-1?.713:i===1?.762:.797,.077);
const cap=group(clothes,0,3.56);cap.rotation.z=-.16;
oval(cap,red,0,.057,0,.718,.57,.72);
oval(cap,cream,.075,.696,0,.187,.18,.18,rough);
for(let i=0;i<56;i++){
 const a=pi*i/28;
 oval(cap,red,.69*Math.sin(a),.024,.69*Math.cos(a),.069,.14,.069);
 if(i%2===0)oval(cap,cream,.652*Math.sin(a),.267,.652*Math.cos(a),.032,.05,.032)
}
const scarf=group(clothes,0,2.678);scarf.rotation.z=-.088;
oval(scarf,red,0,0,0,.769,.191,.77);
oval(scarf,0xbe0a28,0,-.092,0,.735,.139,.74);
const tail=group(scarf,.412,-.362,.692);tail.rotation.z=.2;
oval(tail,red,0,0,0,.155,.48,.083);
for(let i=0;i<2;i++)oval(tail,cream,0,-.21-i*.079,.026,.148-i*.02,.028,.058);
oval(scarf,red,.351,-.055,.682,.182,.17,.13);
const decor=group(man);
for(const [x,y,r] of [[-1.09,-.08,.285],[-1.42,-.125,.17],[1.14,-.035,.21]]){
 oval(decor,snow,x,y+r,.83,r,r,r,rough);
 oval(decor,shadowMat,x-.05,y,-.4,r*1.65,r*.35,1,plane)
}
function build(p){
 const part=(start,end)=>Math.max(.0001,Math.min(1,(p-start)/(end-start)));
 const mound=part(0,.25),round=part(.25,.5);
 base.scale.set(.18+.76*mound+.06*round,.06+.31*mound+.63*round,.18+.82*mound);
 ground.scale.x=1.94*base.scale.x;
 lumps.forEach((m,i)=>m.scale.setScalar((.17+i%3*.045)*part(i*.026,i*.026+.06)*(1-round)*1.47));
 torso.scale.setScalar(part(.5,.75));torso.position.y=1.38+.67*torso.scale.x;
 head.scale.setScalar(part(.75,.9));head.position.y=2.53+.72*head.scale.x;
 face.visible=p>.90;nose.visible=p>=.93;arms.visible=p>=.95;clothes.visible=p>=1;smile.visible=p>=1;
 man.visible=p>0;decor.visible=mode()!=='play';
}
let finishTime=0;
function pose(){
 const play=mode()==='play';
 const size=play?Math.min(H*(mobile?.048:.071),W*.174):mobile?Math.min(H*.058,W*.144):Math.min(H*.161,W*.143);
 man.scale.setScalar(size);
 man.position.set(W*(play||mobile?.5:.738),play?H*(mobile?.672:.537):mobile?H*(mode()==='win'?.55:(W/H>.56?.425:.385)):H*.128,0);
 man.rotation.y=play?-.12:-.31;
}
let audioCtx,master;

function stopSound(){

 if(master)master.disconnect();
 if(audioCtx){master=audioCtx.createGain();master.connect(audioCtx.destination)}
}
function unlock(){
 if(!audioCtx&&window.AudioContext){audioCtx=new AudioContext();stopSound()}
 audioCtx?.resume()
}
function tone(hz,len,vol,delay=0,end=hz){
 if(!enabled||!audioCtx)return;
 const t=audioCtx.currentTime+delay,g=audioCtx.createGain(),o=audioCtx.createOscillator();
 o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.035);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(g).connect(master);o.start(t);o.stop(t+len)
}
function impact(){
 if(!audioCtx||!enabled)return;
 let b=audioCtx.createBuffer(1,6400,32000),d=b.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=(rand()-.5)*.24*(1-i/d.length)**3;
 const s=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter();s.buffer=b;f.frequency.value=2450;
 s.connect(f).connect(master);s.start();tone(170,.17,.065,0,60)
}
function label(b){
 const t=document.createElement('span'),i=b.word.indexOf(b.key);
 t.textContent=b.word;
 if(hints&&i>=0){
 const em=document.createElement('em');em.textContent=b.key;
 t.replaceChildren(b.word.slice(0,i),em,b.word.slice(i+b.key.length))
 }
 b.el.replaceChildren(t);
 if(b.width)t.style.transform='scaleX('+Math.min(1,b.width*.88/t.offsetWidth)+')'
}
function layout(){
 W=innerWidth;H=innerHeight;mobile=W<=H;
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio));renderer.setSize(W,H);
 camera.right=W;camera.top=H;camera.updateProjectionMatrix();
 $('weather').width=W;$('weather').height=H;pose();dirty=true;
 if(!balls.length)return;
 let cols=mobile?(index===2?4:5):index===2?9:10;
 if(W/H<.56&&index===2)cols=4;
 const rows=Math.ceil(balls.length/cols),top=mobile?.34:.473;
 const bottom=1-($('restart').offsetHeight+H*.027)/H;
 const dy=(bottom-top)*H/rows;
 for(let r=0;r<rows;r++){
 let row=balls.slice(r*cols,(r+1)*cols);
 const weight=b=>1+Math.max(0,b.word.length-4)*.115;
 let unit=W*.964/row.reduce((s,b)=>s+weight(b),0),x=W*.018;
 row.forEach(b=>{
 const space=unit*weight(b),dia=Math.min(space*.946,dy*(.925+b.j*.1));
 b.width=Math.min(space*.963,dia*(1+Math.max(0,b.word.length-3)*.125));
 b.height=dia;b.x=x+space*(.5+b.k*.044)+((r%2)-.5)*unit*.146;
 b.y=H*(1-top)-(r+.5)*dy+b.j*dy*.103;
 x+=space;
 if(!b.used){
 b.mesh.position.set(b.x,b.y,10);b.mesh.scale.set(b.width/2,dia/2,dia/2);
 b.shadow.position.set(b.x-dia*.106,b.y-dia*.417,-100);
 b.shadow.scale.set(b.width*.72,dia*.188,1);
 }
 Object.assign(b.el.style,{left:b.x-b.width/2+'px',top:H-b.y-dia/2+'px',width:b.width+'px',height:dia+'px',fontSize:Math.min(dia*.393,b.width/(.61*b.word.length+.12))+'px'});
 label(b)
 })
 }
}
function enter(n){
 stopSound();balls.forEach(b=>scene.remove(b.mesh,b.shadow));
 balls=[];flights=[];dust=[];count=0;$('field').replaceChildren();
 document.body.dataset.mode=n===null?'menu':'play';
 if(n===null){build(1);layout();return}
 index=n;
 $('level').textContent='Level '+(n+1)+' · '+levels[n].name;
 const words=Object.entries(levels[n].groups).flatMap(([key,line])=>line.trim().split(/\s+/).map(word=>({key,word})));
 for(let i=words.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[words[i],words[j]]=[words[j],words[i]]}
 for(const item of words){
 const el=document.createElement('button');el.setAttribute('aria-label',item.word);
 const b={...item,el,j:rand()-.5,k:rand()-.5,mesh:oval(scene,snow,0,0,0,1,1,1,rough),shadow:oval(scene,shadowMat,0,0,0,1,1,1,plane)};
 balls.push(b);$('field').append(el);
 el.onclick=()=>{
 if(b.used)return;
 b.used=true;el.disabled=true;el.remove();unlock();
 tone(540,.43,.018,.12,1150);
 b.start=performance.now();b.shadow.visible=false;flights.push(b)
 }
 }
 update();layout()
}
function update(){
 $('score').textContent=count+' / '+balls.length+' words';
 build(count/balls.length);dirty=true
}
function land(b){
 scene.remove(b.mesh,b.shadow);count++;update();impact();
 for(let i=0;i<32;i++)dust.push({x:b.mesh.position.x,y:H-b.mesh.position.y,vx:rand()*220-110,vy:-rand()*165,life:.45+rand()*.32});
 const p=count/balls.length;
 if(count===balls.length){
 document.body.dataset.mode='win';finishTime=performance.now();decor.visible=true;pose();
 $('praise').textContent=index===2?'Amazing reading! Snowball Reading Champion!':'Amazing reading!';
 $('result').textContent=count+' / '+count+' words read';
 [523,659,784,1047,880,988,1047,1319].forEach((v,i)=>tone(v,.68,.074,.38+i*.177))
 }else if([.25,.5,.75,.9].some(t=>p>=t&&(count-1)/balls.length<t)){
 [880,1175,1568].forEach((v,i)=>tone(v,.42,.045,.19+i*.119))
 }
}
levels.forEach(({name},i)=>{
 const btn=document.createElement('button');
 btn.innerHTML='<b>Level '+(i+1)+'</b>'+name;
 btn.style.setProperty('--c',['#09825d','#1266bc','#c62237'][i]);
 btn.onclick=()=>{unlock();enter(i)};$('choices').append(btn)
});
$('restart').onclick=$('again').onclick=()=>enter(index);
$('back').onclick=()=>enter(null);
$('next').onclick=()=>enter((index+1)%levels.length);
$('hints').onclick=()=>{$('hints').setAttribute('aria-pressed',hints=!hints);balls.forEach(label)};
$('sound').onclick=()=>{
 enabled=!enabled;unlock();stopSound();$('sound').setAttribute('aria-pressed',enabled);
 $('waves').setAttribute('d',enabled?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')
};
$('full').onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen().catch(()=>{});
 else window.scrollTo(0,1)
};
const flakes=Array.from({length:230},()=>[rand(),rand(),rand()*2.5+.55]);
function dot(x,y,r,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fill()
}
function weather(t,dt){
 ctx.clearRect(0,0,W,H);
 const win=mode()==='win';
 if(win){
 for(let side of [-1,1])for(let i=0;i<28;i++){
 const x=W*(.5+side*(mobile?1.45:1)*((mobile?.274:.365)+.042*Math.sin(i*2.7)*(i/30+.24))),y=H*(.133+i*.013);
 ctx.shadowBlur=14;ctx.shadowColor='#ffad25';dot(x,y,3+1.6*Math.sin(t*5+i),i%4?'#fff698':'#ff5335')
 }
 ctx.shadowBlur=0
 }
 if(!reduced)for(let i=0;i<(win?230:78);i++){
 const f=flakes[i];f[1]=(f[1]+dt*(12+10*f[2])/H)%1;
 dot(f[0]*W+Math.sin(t+f[0]*77)*15,f[1]*H,f[2],win&&i%3===0?'#fff1a7':'#ffffffae')
 }
 dust=dust.filter(p=>{
 p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*370;p.life-=dt;
 if(p.life>0)dot(p.x,p.y,p.life*6,'white');return p.life>0
 })
}
function draw(now){
 requestAnimationFrame(draw);
 const dt=Math.min(.05,(now-last)/1000),t=now/1000;last=now;
 const active=mode()!=='play';
 if(active&&!reduced){
 if(mode()==='win'&&now-finishTime<850){
  pose();
  const k=Math.pow(Math.max(0,1-(now-finishTime)/800),3);
  man.position.lerp(new T.Vector3(W*.5,H*(mobile?.672:.537),0),k);
  man.scale.setScalar(man.scale.x*(1-k)+Math.min(H*(mobile?.048:.071),W*.174)*k)
 }
 const wave=Math.sin(t*4);
 twigs[1].rotation.z=.39+.34*wave;head.rotation.z=.048*Math.sin(t*2);
 eyes.forEach(e=>e.scale.y=Math.max(.06,Math.min(1,Math.abs((t%3.8)-2)*10)));
 dirty=true
 }else if(!active){head.rotation.z=twigs[1].rotation.z=0;eyes.forEach(e=>e.scale.y=1)}
 flights=flights.filter(b=>{
 const a=Math.max(0,Math.min(1,(now-b.start)/(reduced?320:950))),u=Math.max(0,(a-.14)/.86);
 const jump=a<.14?Math.sin(a/.14*pi)*b.height*.17:0;
 const ratio=(count+1)/balls.length;
 const target=man.position.y+man.scale.x*(ratio<.5?.22+ratio*2.65:ratio<.75?1.47+(ratio-.5)*4:ratio<.9?2.54+(ratio-.75)*5:3.25);
 const s=(1+.09*Math.sin(a*pi*2)-.75*u);
 b.mesh.position.set(b.x+(W*.5-b.x)*u,b.y+(target-b.y)*u+jump+(reduced?0:H*.89*u*(1-u)),500);
 b.mesh.scale.set(b.width*.5*s,b.height*.5*s,b.height*.5*s);b.mesh.rotation.z=u*5;
 dirty=true;if(a===1)land(b);return a<1
 });
 if(dirty){renderer.render(scene,camera);dirty=false}
 weather(t,dt)
}
addEventListener('resize',layout);document.fonts.ready.then(layout);
enter(null);requestAnimationFrame(draw);



