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
// intro: animated signature "Yassein Zaher" (tap to skip)
(()=>{
const I=$('#intro'),q=I.getContext('2d'),W=innerWidth,H=innerHeight,D=Math.min(devicePixelRatio||1,2);
I.width=W*D;I.height=H*D;
const S=Math.min(W*.94/1560,H*.7/560),TEAL=[30,232,214];
const o=document.createElement('canvas');o.width=I.width;o.height=I.height;const c=o.getContext('2d');
c.setTransform(S*D,0,0,S*D,(W/2-990*S)*D,(H/2-545*S)*D);c.lineCap=c.lineJoin='round';
// [start, end, width, points, fly-in points]
const DATA=[[0.5,1.35,10,[[300,470],[235,440],[245,375],[340,315],[475,290],[580,310],[610,365],[565,420],[505,450]],[[-60,60],[120,300],[230,460],[300,470]]],[1.3,1.75,12,[[360,390],[372,370],[385,385],[380,450],[392,505],[425,515],[468,470],[505,395],[522,365]],0],[1.7,2.15,11,[[522,365],[495,450],[455,580],[405,690],[362,725],[345,700],[378,650],[450,595],[540,540],[575,515]],0],[2.15,3.25,9,[[575,515],[615,475],[655,462],[625,470],[590,505],[592,538],[620,530],[660,468],[648,515],[660,538],[688,522],[718,485],[738,456],[740,492],[748,520],[725,540],[700,530],[735,525],[768,500],[795,458],[798,494],[804,522],[782,540],[758,532],[795,525],[830,508],[862,482],[860,464],[840,472],[828,505],[840,535],[872,535],[905,505],[925,465],[912,515],[915,538],[940,525],[968,470],[960,505],[950,540],[972,495],[1000,465],[1012,480],[1000,520],[1008,540],[1035,525],[1058,500]],0],[3.22,3.34,14,[[940,420],[933,432]],0],[3.45,4.35,11,[[1090,385],[1130,345],[1205,330],[1265,335],[1270,355],[1210,425],[1140,500],[1090,550],[1110,545],[1155,535],[1180,565],[1160,640],[1100,715],[1045,735],[1038,700],[1085,640],[1170,580],[1230,540]],[[1700,-60],[1330,90],[1060,330],[1090,385]]],[4.35,5.35,9,[[1230,540],[1268,485],[1305,468],[1275,478],[1245,512],[1248,540],[1275,532],[1312,472],[1300,518],[1312,540],[1338,522],[1385,440],[1425,350],[1430,318],[1412,325],[1395,380],[1370,470],[1352,542],[1372,495],[1405,466],[1422,478],[1408,520],[1418,540],[1445,528],[1478,505],[1505,478],[1500,464],[1482,474],[1472,508],[1486,536],[1515,534],[1545,505],[1565,462],[1570,478],[1592,480],[1600,492],[1588,535],[1605,542],[1640,515]],0],[5.35,6.05,10,[[1640,515],[1710,440],[1750,370],[1735,335],[1690,345],[1640,395],[1600,440]],0],[5.8,6.45,8,[[560,620],[760,598],[1000,590],[1230,596],[1420,590],[1560,575]],[[2000,850],[1500,760],[900,700],[560,620]]]];
function curve(p){const a=[p[0],...p,p[p.length-1]],r=[];
 for(let i=1;i<a.length-2;i++)for(let j=0;j<14;j++){const t=j/14,pt=[0,1].map(k=>{const A=a[i-1][k],B=a[i][k],C=a[i+1][k],E=a[i+2][k];
  return .5*(2*B+(C-A)*t+(2*A-5*B+4*C-E)*t*t+(3*B-A-3*C+E)*t*t*t)});r.push(pt)}
 r.push(p[p.length-1]);return r}
const strokes=DATA.map(([t0,t1,w,p,f])=>({t0,t1,w,p:curve(p),f:f&&curve(f)}));
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=k=>'rgb('+TEAL.map(v=>Math.round(255+(v-255)*k))+')';
function line(a,b,w,col){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function frame(t){
 c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,o.width,o.height);c.restore();
 for(const s of strokes){const lead=s.f?.28:0;if(t<s.t0-lead)continue;
  if(s.f&&t<s.t0+.3){const f=s.f,n=f.length-1,a=Math.floor(ease((t-s.t0+.08)/.34)*n),b=Math.floor(ease((t-s.t0+lead)/lead)*n);
   for(let i=a;i<b;i++)line(f[i],f[i+1],s.w*(.35+.65*(i-a)/Math.max(1,b-a)),mix(1))}
  if(t<s.t0)continue;
  const p=s.p,n=p.length-1,m=ease((t-s.t0)/(s.t1-s.t0))*n,hot=clamp(1-(t-s.t1)/.25);
  for(let i=0;i<Math.floor(m);i++){const w=s.w>8?s.w*(.6+.4*Math.sqrt(Math.sin(Math.PI*clamp(i/n*.9+.05)))):s.w;
   line(p[i],p[i+1],w,mix(clamp(1-(m-i)/22)*hot))}}
 c.textBaseline='top';c.textAlign='left';
 let a=ease((t-6)/.5);if(a>0){c.globalAlpha=a;c.fillStyle='#fff';c.font='600 44px Inter,sans-serif';c.fillText('Mr.',262,368);c.globalAlpha=1}
 const sub='ARABIC  TEACHER';c.font='600 56px Inter,sans-serif';
 const ws=[...sub].map(ch=>c.measureText(ch).width+16);let x=990-ws.reduce((u,v)=>u+v)/2;
 [...sub].forEach((ch,i)=>{const k=(t-6.2-i*.055)/.25;if(k>0){const e=ease(k);c.globalAlpha=clamp(k*2);c.fillStyle=mix(1-e);c.fillText(ch,x,765+(1-e)*22);c.globalAlpha=1}x+=ws[i]});
 q.clearRect(0,0,I.width,I.height);q.shadowBlur=0;q.fillStyle='#000';q.fillRect(0,0,I.width,I.height);
 q.shadowColor='rgba(255,255,255,.75)';q.shadowBlur=12*D;q.drawImage(o,0,0);
}
let t0,done=false;
function end(){if(done)return;done=true;I.style.opacity=0;I.style.pointerEvents='none';setTimeout(()=>I.remove(),450)}
I.onclick=end;
requestAnimationFrame(function f(n){if(done)return;t0??=n;const real=(n-t0)/1000,t=.25+real*1.75;frame(t);
 real<4.6?requestAnimationFrame(f):end()});
})();
