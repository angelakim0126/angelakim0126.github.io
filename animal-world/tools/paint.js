/* A small "sculpt and paint" engine: animals are built from rounded body parts with real volume,
   lit from the top left, then covered with fur, hide or wet skin. */
(function(){
const cap=(x0,y0,r0,x1,y1,r1,o)=>Object.assign({k:'cap',x0,y0,r0,x1,y1,r1,z:0,flat:1},o);
const ell=(x,y,rx,ry,o)=>Object.assign({k:'ell',x,y,rx,ry,rot:0,z:0,flat:1},o);
const chain=(pts,o)=>{const g=i=>pts[Math.max(0,Math.min(pts.length-1,i))],q=[],n=(o&&o.n)||12;for(let i=0;i<pts.length-1;i++)for(let k=0;k<n;k++){const t=k/n,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);q.push([0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}q.push(pts[pts.length-1]);q.forEach(v=>v[2]=Math.max(.3,v[2]));const R=Math.max(...q.map(v=>v[2]));return[Object.assign({k:'chain',q,z:0,flat:1,bb:[Math.min(...q.map(v=>v[0]))-R,Math.min(...q.map(v=>v[1]))-R,Math.max(...q.map(v=>v[0]))+R,Math.max(...q.map(v=>v[1]))+R]},o)]};
const hex=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]};
let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const P=new Uint8Array(512);(()=>{let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;const a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)P[i]=a[i&255]})();
const vn=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>P[(P[a&255]+b)&255]/255;return(h(X,Y)*(1-u)+h(X+1,Y)*u)*(1-v)+(h(X,Y+1)*(1-u)+h(X+1,Y+1)*u)*v};
const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1+7,y*2.1)*.28+vn(x*4.3,y*4.3+3)*.22;
/* returns {canvas, W,H,S, ox, oy} */
function sculpt(A,st){
 const S=st.S||4.2,B=A.box,W=Math.ceil((B[2]-B[0])*S),H=Math.ceil((B[3]-B[1])*S),N=W*H,h=new Float32Array(N).fill(-1e3),cr=new Float32Array(N),cg=new Float32Array(N),cb=new Float32Array(N),dx=new Float32Array(N),dy=new Float32Array(N),fu=new Float32Array(N),mat=new Float32Array(N),sum=new Float32Array(N);
 const K=st.K||2.2;
 A.parts.forEach(p=>{const c=hex(p.c),b=p.k==='chain'?p.bb:p.k==='cap'?[Math.min(p.x0-p.r0,p.x1-p.r1),Math.min(p.y0-p.r0,p.y1-p.r1),Math.max(p.x0+p.r0,p.x1+p.r1),Math.max(p.y0+p.r0,p.y1+p.r1)]:[p.x-Math.max(p.rx,p.ry),p.y-Math.max(p.rx,p.ry),p.x+Math.max(p.rx,p.ry),p.y+Math.max(p.rx,p.ry)];
  const X0=Math.max(0,Math.floor((b[0]-B[0])*S)),X1=Math.min(W-1,Math.ceil((b[2]-B[0])*S)),Y0=Math.max(0,Math.floor((b[1]-B[1])*S)),Y1=Math.min(H-1,Math.ceil((b[3]-B[1])*S));
  let ax,ay,L2,al;if(p.k==='chain'){al=p.dir!=null?[Math.cos(p.dir),Math.sin(p.dir)]:null}else if(p.k==='cap'){ax=p.x1-p.x0;ay=p.y1-p.y0;L2=ax*ax+ay*ay||1e-6;const l=Math.sqrt(L2);al=p.dir!=null?[Math.cos(p.dir),Math.sin(p.dir)]:[ax/l,ay/l]}else{al=[Math.cos(p.dir||0),Math.sin(p.dir||0)]}const cs=Math.cos(p.rot||0),sn=Math.sin(p.rot||0);
  for(let j=Y0;j<=Y1;j++)for(let i=X0;i<=X1;i++){const x=i/S+B[0],y=j/S+B[1];let q,r,tan=al;
   if(p.k==='chain'){let best=-1e9;q=2;r=1;const Q=p.q;for(let u=0;u<Q.length-1;u++){const a=Q[u],b=Q[u+1],ux=b[0]-a[0],uy=b[1]-a[1],l=ux*ux+uy*uy||1e-6,t=Math.max(0,Math.min(1,((x-a[0])*ux+(y-a[1])*uy)/l)),R=a[2]+(b[2]-a[2])*t,ex=x-a[0]-ux*t,ey=y-a[1]-uy*t,v=R*R-ex*ex-ey*ey;if(v>best){best=v;q=(ex*ex+ey*ey)/(R*R);r=R;if(!al){const m=Math.sqrt(l);tan=[ux/m,uy/m]}}}}else if(p.k==='cap'){const t=Math.max(0,Math.min(1,((x-p.x0)*ax+(y-p.y0)*ay)/L2));r=p.r0+(p.r1-p.r0)*t;const ex=x-p.x0-ax*t,ey=y-p.y0-ay*t;q=(ex*ex+ey*ey)/(r*r)}else{const ex=x-p.x,ey=y-p.y,u=(ex*cs+ey*sn)/p.rx,v=(-ex*sn+ey*cs)/p.ry;q=u*u+v*v;r=Math.min(p.rx,p.ry)}
   if(q>=1)continue;const z=p.z+r*p.flat*Math.sqrt(1-q),n=j*W+i,e=Math.exp(Math.max(-60,Math.min(60,z/K)));
   sum[n]+=e;cr[n]+=c[0]*e;cg[n]+=c[1]*e;cb[n]+=c[2]*e;let D=tan;if(p.radial){const a=Math.atan2(y-p.radial[1],x-p.radial[0]);D=[Math.cos(a),Math.sin(a)]}dx[n]+=D[0]*e;dy[n]+=D[1]*e;fu[n]+=(p.fur==null?A.fur:p.fur)*e;mat[n]+=(p.m||0)*e;}
 });
 for(let n=0;n<N;n++)if(sum[n]){h[n]=K*Math.log(sum[n]);cr[n]/=sum[n];cg[n]/=sum[n];cb[n]/=sum[n];fu[n]/=sum[n];mat[n]/=sum[n];const l=Math.hypot(dx[n],dy[n])||1;dx[n]/=l;dy[n]/=l}
 const inn=n=>h[n]>-900;
 /* markings */
 if(A.mark)for(let j=0;j<H;j++)for(let i=0;i<W;i++){const n=j*W+i;if(!inn(n))continue;const c=[cr[n],cg[n],cb[n]];A.mark(i/S+B[0],j/S+B[1],c,fbm,mat[n]);cr[n]=c[0];cg[n]=c[1];cb[n]=c[2]}
 const h0=h.slice();{const r=Math.max(1,Math.round(.55*S)),t=new Float32Array(N);for(let pass=0;pass<2;pass++){for(let j=0;j<H;j++)for(let i=0;i<W;i++){const n=j*W+i;if(!inn(n))continue;let a=0,w=0;for(let q=-r;q<=r;q++){const z=n+q;if(i+q>=0&&i+q<W&&inn(z)&&Math.abs(h[z]-h[n])<2.4){a+=h[z];w++}}t[n]=a/w}for(let j=0;j<H;j++)for(let i=0;i<W;i++){const n=j*W+i;if(!inn(n))continue;let a=0,w=0;for(let q=-r;q<=r;q++){const z=n+q*W;if(j+q>=0&&j+q<H&&inn(z)&&Math.abs(t[z]-t[n])<2.4){a+=t[z];w++}}h[n]=a/w}}}
 /* ambient occlusion from blurred height */
 const bl=new Float32Array(N),R=Math.round(5*S/2);{const t=new Float32Array(N);for(let j=0;j<H;j++){let s=0,w=0;for(let i=-R;i<W;i++){const a=i+R,b=i-R-1;if(a<W&&inn(j*W+a)){s+=h[j*W+a];w++}if(b>=0&&inn(j*W+b)){s-=h[j*W+b];w--}if(i>=0)t[j*W+i]=w>0?s/w:-1e3}}for(let i=0;i<W;i++){let s=0,w=0;for(let j=-R;j<H;j++){const a=j+R,b=j-R-1;if(a<H&&t[a*W+i]>-900){s+=t[a*W+i];w++}if(b>=0&&t[b*W+i]>-900){s-=t[b*W+i];w--}if(j>=0)bl[j*W+i]=w>0?s/w:-1e3}}}
 const lt=new Float32Array(N),sp=new Float32Array(N),L=[-.42,-.72,.56],bump=st.cel?0:A.bump||0;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const n=j*W+i;if(!inn(n)){lt[n]=-1;continue}
  const g=(a,b)=>{const q=(j+b)*W+i+a;return i+a>=0&&i+a<W&&j+b>=0&&j+b<H&&inn(q)?h[q]:h[n]-1.6/S*1.6};
  const e=2;let gx=(g(e,0)-g(-e,0))/(2*e)*S,gy=(g(0,e)-g(0,-e))/(2*e)*S;const x=i/S,y=j/S;
  if(bump){const f=(a,b)=>{const q=fbm(a*.34,b*.42),r=Math.abs(vn(a*.5+q*3,b*.9)-.5)*2;return r*1.1+q*.8};gx+=(f(x+.35,y)-f(x-.35,y))*bump;gy+=(f(x,y+.35)-f(x,y-.35))*bump}
  gx=Math.max(-3,Math.min(3,gx));gy=Math.max(-3,Math.min(3,gy));const l=Math.sqrt(gx*gx+gy*gy+1),nx=-gx/l,ny=-gy/l,nz=1/l;
  let d=nx*L[0]+ny*L[1]+nz*L[2];const ao=Math.max(.42,Math.min(1.08,1+(h[n]-bl[n])*.055)),depth=Math.max(.6,Math.min(1,1+(h[n]-2)*.018));
  lt[n]=(.36+.74*Math.max(0,d)+.12*Math.max(0,-ny))*ao*depth;const hz=nz+L[2],hy=ny+L[1],hx=nx+L[0],hl=Math.hypot(hx,hy,hz);sp[n]=Math.pow(Math.max(0,(nx*L[0]*0+hz/hl*.0+(nx*(L[0])+ny*(L[1])+nz*(L[2]+1))/Math.hypot(L[0],L[1],L[2]+1))),38)*(A.gloss||0)}
 return{A,S,W,H,B,N,h:h0,cr,cg,cb,dx,dy,fu,lt,sp,inn}}
const mix=(a,b,t)=>a+(b-a)*t;
function toneCol(b,n,l,st){ /* warm light, cool shadow */
 const t=l;let r=b.cr[n],g=b.cg[n],bl=b.cb[n];if(t<1){const k=1-t,sh=st.shadow||[54,42,62];const q=Math.min(1,k*1.15);r=mix(r,r*.16+sh[0]*.42,q);g=mix(g,g*.14+sh[1]*.42,q);bl=mix(bl,bl*.2+sh[2]*.5,q)}else{const k=Math.min(1,(t-1)*2);r=mix(r,255,k*.5);g=mix(g,246,k*.5);bl=mix(bl,214,k*.45)}return[r,g,bl]}
function render(A,st){seed=9;const b=sculpt(A,st),cv=document.createElement('canvas'),{W,H,S,N}=b;cv.width=W;cv.height=H;const c=cv.getContext('2d'),im=c.createImageData(W,H),D=im.data;
 for(let n=0;n<N;n++){if(!b.inn(n))continue;let l=b.lt[n];if(st.cel){const w=l+(fbm((n%W)/S*.42,(n/W|0)/S*.42)-.5)*.13+(st.lift||0);l=w<.56?.44:w<.82?.73:w<1.04?1:1.17}const q=toneCol(b,n,l,st);let s=st.cel?(b.sp[n]>.45?95:0):b.sp[n]*235;D[n*4]=q[0]+s;D[n*4+1]=q[1]+s;D[n*4+2]=q[2]+s;D[n*4+3]=255}
 c.putImageData(im,0,0);
 const ink=st.ink||'#2a2238';
 const X=x=>(x-b.B[0])*S,Y=y=>(y-b.B[1])*S;
 if(st.cel){ /* bold ink contour that gets thicker underneath, plus inner lines where one part overlaps another */
  const o=document.createElement('canvas');o.width=W;o.height=H;const q=o.getContext('2d'),m=document.createElement('canvas');m.width=W;m.height=H;const mc=m.getContext('2d');mc.drawImage(cv,0,0);mc.globalCompositeOperation='source-in';mc.fillStyle=ink;mc.fillRect(0,0,W,H);for(let a=0;a<24;a++){const an=a/24*6.283,r=(1.05+.5*Math.sin(an)+.2*Math.cos(an))*S*.62;q.drawImage(m,Math.cos(an)*r,Math.sin(an)*r)}
  const im2=c.getImageData(0,0,W,H),E=im2.data;for(let j=2;j<H-2;j++)for(let i=2;i<W-2;i++){const n=j*W+i;if(!b.inn(n))continue;let mx=0;for(const [a,e] of [[2,0],[-2,0],[0,2],[0,-2]]){const v=n+a+e*W;if(b.inn(v))mx=Math.max(mx,b.h[v]-b.h[n])}if(mx>2.2){const k=Math.min(1,(mx-2.2)/1.6);const I=hex(ink);for(let z=0;z<3;z++)E[n*4+z]=mix(E[n*4+z],I[z],k)}}c.putImageData(im2,0,0);
  q.drawImage(cv,0,0);c.clearRect(0,0,W,H);c.drawImage(o,0,0);
 }
 /* fur */
 const fur=(cnt,len,wd,al)=>{c.lineCap='round';const pts=[];for(let k=0;k<cnt;k++){const i=Math.floor(rnd()*W),j=Math.floor(rnd()*H),n=j*W+i;if(b.inn(n)&&b.fu[n]>.05)pts.push([b.h[n]+rnd()*3,i,j,n])}pts.sort((a,e)=>a[0]-e[0]);pts.forEach(([,i,j,n])=>{let l=b.lt[n]+(rnd()-.5)*.3;const q=toneCol(b,n,l,st),a=Math.atan2(b.dy[n],b.dx[n])+(rnd()-.5)*.55,L=b.fu[n]*len*S*(.6+rnd()*.7),x=i,y=j,cx=Math.cos(a),sy=Math.sin(a),bend=(rnd()-.35)*.35;c.strokeStyle=`rgba(${q[0]|0},${q[1]|0},${q[2]|0},${al})`;c.lineWidth=S*wd*(.6+rnd()*.7);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+cx*L*.55,y+sy*L*.55,x+cx*L-sy*L*bend,y+sy*L+cx*L*bend);c.stroke()})};
 if(!st.cel&&A.fur){fur(A.n||26000,1,.2,.72);fur((A.n||26000)*.5,.75,.13,.85)}
 if(!st.cel&&!A.fur&&A.speck){for(let k=0;k<2600;k++){const i=Math.floor(rnd()*W),j=Math.floor(rnd()*H),n=j*W+i;if(!b.inn(n))continue;c.fillStyle=A.speck;c.globalAlpha=.1+rnd()*.3;c.beginPath();c.arc(i,j,S*(.12+rnd()*.32),0,7);c.fill()}c.globalAlpha=1}
 c.save();c.scale(S,S);c.translate(-b.B[0],-b.B[1]);c.lineCap='round';c.lineJoin='round';A.face&&A.face(c,st,{ink});c.restore();return{cv,b}}
/* cells: distance to the nearest and second nearest centre, for spots, rosettes, scutes and giraffe patches */
const cells=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y);let a=9,b=9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=P[(P[(X+i)&255]+Y+j)&255]/255,r=P[(P[(X+i+37)&255]+Y+j+11)&255]/255,d=Math.hypot(X+i+.18+q*.64-x,Y+j+.18+r*.64-y);if(d<a){b=a;a=d;id=q}else if(d<b)b=d}return[a,b,id]};
window.Paint={cap,ell,chain,render,fbm,vn,cells,hex};
})();
