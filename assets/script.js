const $=s=>document.querySelector(s);
$('#th').onclick=e=>{const d=document.body.classList.toggle('dark');e.target.textContent=d?'☾':'☀'};
document.querySelectorAll('h1 span').forEach(s=>s.innerHTML=[...s.textContent].map(c=>'<i>'+c+'</i>').join(''));
// reveal effect
const c=$('#fx'),g=c.getContext('2d'),st=new Image();st.src='assets/statue.webp';
let x=235,y=90,r=0,to=0,last=0;
function move(e){const b=c.getBoundingClientRect();x=(e.clientX-b.left)*470/b.width;y=(e.clientY-b.top)*544/b.height;to=1;last=performance.now()}
$('#me').onpointermove=$('#me').onpointerdown=move;$('#me').onpointerleave=()=>to=0;
function blob(t,R){g.beginPath();for(let a=0;a<6.3;a+=.1){const k=R*(1+.13*Math.sin(a*5+t/240)+.07*Math.sin(a*11-t/150));g.lineTo(x+k*Math.cos(a),y+k*Math.sin(a))}g.closePath()}
(function draw(t){
 // auto preview every few seconds
 const auto=t-last>3500&&t%5000<1800;if(auto){x=219;y=90}
 r+=(((auto||(to&&t-last<2500))?1:0)-r)*.1;g.clearRect(0,0,470,544);
 if(r>.02){const head=y<170,R=(head?85:100)*r;g.save();blob(t,R);g.clip();
  if(head)g.drawImage(st,0,0,470,544);else{g.filter='grayscale(1) contrast(1.2)';g.drawImage($('#p'),0,0,470,544)}
  g.restore();g.save();g.globalCompositeOperation='source-atop';blob(t,R);g.strokeStyle='#a45cff';g.lineWidth=7;g.shadowColor='#8a2bff';g.shadowBlur=18;g.stroke();g.lineWidth=2;g.strokeStyle='#fff';g.stroke();g.restore()}
 requestAnimationFrame(draw)})(0);
// intro: cubes build "MR" then scatter
const I=$('#intro'),q=I.getContext('2d'),W=I.width=innerWidth,H=I.height=innerHeight;
const o=document.createElement('canvas');o.width=80;o.height=40;const u=o.getContext('2d');u.font='italic 900 34px Arial Black,Arial';u.textAlign='center';u.fillText('MR',40,33);
const d=u.getImageData(0,0,80,40).data,S=Math.min(W*.6/70,14),P=[];
for(let j=0;j<40;j++)for(let i=0;i<80;i++)if(d[(j*80+i)*4+3]>128)P.push({x:W/2+(i-40)*S,y:H/2+(j-20)*S,sx:Math.random()*W,sy:Math.random()*H,d:i*9+Math.random()*200,vx:Math.random()-.5,vy:Math.random()-.5});
let t0;requestAnimationFrame(function f(n){t0??=n;const t=n-t0,out=Math.max(0,(t-2100)/900);
 q.clearRect(0,0,W,H);q.globalAlpha=1-out;q.fillStyle='#1b1a20';q.fillRect(0,0,W,H);
 q.globalAlpha=1-out*out;
 for(const p of P){const k=Math.min(1,Math.max(0,(t-p.d)/700)),e=1-(1-k)**3,X=p.sx+(p.x-p.sx)*e+p.vx*out*W,Y=p.sy+(p.y-p.sy)*e+p.vy*out*H,s=S*(.9+out*2);
  q.fillStyle='#08080a';q.fillRect(X+4,Y+5,s,s);q.fillStyle=(p.d|0)%7?'#e8e8ee':'#8d86c9';q.fillRect(X,Y,s,s)}
 if(out<1)requestAnimationFrame(f);else I.remove()});