const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
function expand(on){menu.setAttribute('aria-expanded',String(on));nav.classList.toggle('open',on)}
menu.addEventListener('click',()=>expand(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if(!menu.contains(e.target))expand(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){expand(false);menu.focus()}});
const links=Array.from(nav.querySelectorAll('a'));
function track(){let a=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=window.innerHeight*.32).pop()||links[0];if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)a=links[links.length-1];for(const l of links){if(l===a)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current')}}
addEventListener('scroll',track,{passive:true});addEventListener('resize',track);track();
const c=document.createElement('canvas'),ctx=c.getContext('2d');
c.width=800;c.height=680;
const shapes=['M-58 58 C-118 47 -214 224 -213 352 Q-216 446 -169 407 C-110 374 -53 380 -42 346 C-13 278 -25 134 -36 84 Q-39 62 -58 58','M62 58 C120 50 209 220 213 356 Q217 446 166 410 C124 385 70 396 72 361 C90 317 96 290 49 247 Q25 222 29 163 Q31 57 62 58'];
const paths=shapes.map(s=>new Path2D(s));let seed=333;
function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
// Procedural illustration, not patient data. Each lung is lofted from asymmetric cross-sections.
const tau=2*Math.PI;
const profiles=[
 [[58,56,60],[64,46,79],[82,37,106],[120,30,138],[164,27,163],[211,29,183],[252,35,198],[292,33,210],[332,37,217],[360,46,220],[382,85,220],[401,148,218],[419,190,211],[422,199,204]],
 [[58,55,59],[64,45,79],[82,36,103],[120,30,136],[164,27,162],[211,32,184],[252,53,198],[292,81,210],[332,83,217],[360,71,219],[382,86,219],[401,153,216],[419,191,210],[422,198,203]]
];
function outline(side,u){
 const a=profiles[side],i=Math.floor(u),t=u-i;
 return a[0].map((_,k)=>{
  const at=n=>a[Math.min(a.length-1,Math.max(0,i+n))][k],m=at(0),n=at(1);
  return m+.5*t*(n-at(-1)+t*(2*at(-1)-5*m+4*n-at(2)+t*(3*(m-n)+at(2)-at(-1))));
 });
}
function layer(){
 const l=document.createElement('canvas');l.width=1350;l.height=1138;
 const g=l.getContext('2d');g.scale(2.5,2.5);g.translate(270,0);return g;
}
function dot(g,x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function lobe(side){
 const g=layer(),s=side?1:-1;g.scale(s,1);
 let grid=[];
 for(let j=0;j<=146;j++){
  const [y,inside,outside]=outline(side,j*12.98/146),rx=(outside-inside)/2,xc=inside+rx;
  const row=[];
  for(let i=0;i<142;i++){
   const a=tau*i/142+.004*j,z=Math.sin(a),slope=Math.cos(a);
   let x=xc+rx*(slope+.03*Math.sin(3*a)*Math.sin(j*.07));
   const yy=y+rx*(.21*z-.19*z*z)+.042*rx*Math.sin(a*3+j*.07);
   const v=.12+.52*Math.pow(Math.abs(slope),4)+.26*Math.pow(Math.sin(2*a-j*.027),2);
   const tint=z>.12?'12,73,203':(slope<0?'22,115,239':'40,146,250');
   row.push([x,yy]);
   if(i%2===0&&j%2===0)dot(g,x,yy,.55+rand()*.65,'rgba('+tint+','+Math.min(1,v+.14)+')');
   if(rand()<.48)dot(g,x+(rand()-.5)*3,yy+rand()*2,.3+rand()*.7,'rgba('+tint+','+(.1+v*.54)+')');
   if(rand()<.12)dot(g,x+(rand()-.5)*38,yy+(rand()-.5)*23,rand()*.95,'rgba(39,125,236,.36)');
  }
  grid.push(row);
 }
 g.lineWidth=.48;
 for(let a=0;a<142;a+=3){
  g.beginPath();for(let j=0;j<147;j++){const point=grid[j][a];g.lineTo(...point)}
  g.strokeStyle='rgba(23,87,224,.18)';g.stroke()
 }
 for(let j=2;j<146;j+=3){
  g.beginPath();for(const point of grid[j])g.lineTo(...point);g.closePath();
  g.strokeStyle='rgba(25,114,221,.19)';g.stroke()
 }
 return g.canvas;
}
const lobes=[lobe(0),lobe(1)],air=layer();
// Keep terminal branches inside their respective lobes.
let currentSide=0;
function withinLobe(x,y){
 const rows=profiles[currentSide],k=rows.findIndex(row=>row[0]>=y);
 if(k<=0||y<85||y>385)return false;
 const a=rows[k-1],b=rows[k],r=(y-a[0])/(b[0]-a[0]);
 return x>a[1]*(1-r)+b[1]*r+9 && x<a[2]*(1-r)+b[2]*r-10;
}
function stem(g,x,y,tx,ty,w,level){
 const dx=tx-x,dy=ty-y,L=Math.hypot(dx,dy),mx=x+.55*dx+.15*dy,my=y+.55*dy-.15*dx;
 const color=level>3?'#1249bb':'#1768e4';
 g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,tx,ty);
 g.strokeStyle='rgba(255,255,255,.62)';g.lineWidth=w*.96;g.stroke();
 g.strokeStyle=color;g.globalAlpha=.7;g.lineWidth=w*.42;g.stroke();g.globalAlpha=1;
 for(let j=0;j<L*w*.95;j++){
  const t=rand(),v=1-t,d=(.5-.14*t)*w*Math.cos(tau*rand());
  dot(g,x*v*v+2*t*v*mx+t*t*tx+d*dy/L,y*v*v+2*t*v*my+t*t*ty-d*dx/L,rand()*.7+.27,color)
 }
 if(level<1)return;
 for(const dir of [-1,1]){
  const a=Math.atan2(dy,dx)+dir*(.23+rand()*.5),len=Math.min(48,L*.69)*(.77+rand()*.4);
  const end=tx+Math.cos(a)*len,h=ty+Math.sin(a)*len;
  for(const f of [1,.75,.55,.35]){
   const ex=tx+f*(end-tx),ey=ty+f*(h-ty);
   if(withinLobe(ex,ey)){stem(g,tx,ty,ex,ey,w*.59,level-1);break}
  }
 }
}
for(let j=0;j<45;j++){
 const y=25+2.55*j,x=2*Math.sin(j/14);
 for(let i=0;i<35;i++){
 const a=tau*i/35;
 dot(air,x+10*Math.cos(a),y+2.5*Math.sin(a),.58+.58*rand(),'rgba(16,82,191,'+(.35+rand()*.6)+')')
 }
}
for(const s of [-1,1]){
 currentSide=s>0?1:0;air.save();air.scale(s,1);air.lineCap='round';
 stem(air,0,133,66,188,15,0);stem(air,65,188,96,142,8,4);
 stem(air,65,188,127,201,7,4);stem(air,65,188,113,266,10,0);
 stem(air,112,265,154,281,6,3);stem(air,112,265,131,328,6,4);
 stem(air,85,222,s>0?88:65,256,5,3);air.restore();
}
ctx.setTransform(c.width/540,0,0,c.height/455,0,0);
for(const lung of lobes)ctx.drawImage(lung,0,0,540,455);
ctx.drawImage(air.canvas,0,0,540,455);
// Schematic illustrations of explanation maps and case selection.
function tile(id){
 const g=document.getElementById(id).getContext('2d'),cam=id==='cam';
 const bg=g.createLinearGradient(0,0,460,310);
 bg.addColorStop(0,cam?'#102755':'#e6f4ff');bg.addColorStop(1,cam?'#081631':'#c3d7ff');
 g.fillStyle=bg;g.fillRect(0,0,510,314);
 if(cam){
  g.save();g.translate(255,5);g.scale(.65,.65);
  g.globalAlpha=.75;g.drawImage(c,-270,0,540,455);g.globalAlpha=1;
  for(const [x,y,r] of [[-126,256,89],[130,174,64],[161,365,45]]){
   const heat=g.createRadialGradient(x,y,0,x,y,r);
   ['#ff4e3b','#ffb438e8','#5affe39b','#02b3ff4a','#2074ff00'].forEach((col,i)=>heat.addColorStop(i/4,col));dot(g,x,y,r,heat)
  }
  g.restore()
 }else{
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
   const x=17+j*97,y=18+i*98,chosen=i===0&&j===3||i===1&&j===1||i===2&&j===4;
   g.fillStyle=chosen?'#1656d8':'#f3f9ffcc';g.beginPath();g.roundRect(x,y,85,80,9);g.fill();
   g.save();g.translate(x+42,y+3);g.scale(.145,.158);
   g.fillStyle=chosen?'#dcf7ff':'#8baaE2';paths.forEach(p=>g.fill(p));g.restore();
   if(chosen)dot(g,x+74,y+12,4,'#7df5db')
  }
 }
}
tile('cam');tile('sampling');
