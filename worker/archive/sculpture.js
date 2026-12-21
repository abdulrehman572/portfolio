(()=>{
const canvas=document.getElementById('sculpture'),wrap=canvas.parentElement,mode=document.getElementById('mode'),pause=document.getElementById('pause');const media=matchMedia('(prefers-reduced-motion: reduce)');
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
function fallback(){
const previous=document.getElementById('sculpture'),soft=previous.cloneNode(false);previous.replaceWith(soft);const ctx=soft.getContext('2d');if(!ctx){wrap.classList.add('fallback');mode.textContent='3D-INSPIRED ARTWORK';pause.hidden=true;return}
mode.textContent='LIVE 3D SCULPTURE';let paused=media.matches,visible=true,angle=.75,tilt=.38,px=0,py=0,tx=0,ty=0,drag=false,lastX=0,last=0,scale=1;
const N=132,M=24,tau=Math.PI*2,mesh=[],faces=[];const center=t=>{let r=1.07+.46*Math.cos(3*t);return[r*Math.cos(2*t),r*Math.sin(2*t),.5*Math.sin(3*t)]};
const sub=(a,b)=>a.map((n,i)=>n-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let l=Math.hypot(...a)||1;return a.map(n=>n/l)};
for(let i=0;i<N;i++){let t=tau*i/N,c=center(t),tangent=unit(sub(center(t+.001),center(t-.001))),b=unit(cross(tangent,[0,0,1])),n=unit(cross(b,tangent));for(let j=0;j<M;j++){let a=tau*j/M,normal=n.map((k,l)=>k*Math.cos(a)+b[l]*Math.sin(a)),th=.34+.035*Math.sin(t*6);mesh.push({p:c.map((k,l)=>k+normal[l]*th),n:normal});let k=i*M+j,k2=((i+1)%N)*M+j,k3=((i+1)%N)*M+(j+1)%M,k4=i*M+(j+1)%M;faces.push([k,k2,k3,k4])}}
const lights=[{d:unit([-.6,.9,.4]),c:[1.6,1.65,1.42],s:18},{d:unit([.8,.36,.7]),c:[.6,1.03,.19],s:10},{d:unit([1,-.3,-.2]),c:[.66,1.40,.22],s:5},{d:unit([-.55,-.6,.5]),c:[.51,.36,1.0],s:11},{d:unit([0,.15,-1]),c:[.5,.7,.85],s:5}];
function render(){
let W=soft.width,H=soft.height;ctx.clearRect(0,0,W,H);let co=Math.cos(angle+px),si=Math.sin(angle+px),cx=Math.cos(tilt+py),sx=Math.sin(tilt+py),cz=Math.cos(-.27),sz=Math.sin(-.27);
function transform(v){let x=co*v[0]+si*v[2],z=-si*v[0]+co*v[2],y=cx*v[1]-sx*z;z=sx*v[1]+cx*z;return[cz*x-sz*y,sz*x+cz*y,z]}
let sc=Math.min(W,H)*.26,projected=mesh.map(m=>{let p=transform(m.p),n=transform(m.n),d=5.7/(5.7-p[2]);return{x:W*.50+p[0]*sc*d,y:H*.49-p[1]*sc*d,z:p[2],n}});
let list=[];for(let f of faces){let ps=f.map(k=>projected[k]),nx=(ps[0].n[0]+ps[1].n[0]+ps[2].n[0]+ps[3].n[0])*.25,ny=(ps[0].n[1]+ps[1].n[1]+ps[2].n[1]+ps[3].n[1])*.25,nz=(ps[0].n[2]+ps[1].n[2]+ps[2].n[2]+ps[3].n[2])*.25;if(nz<-.18)continue;list.push({ps,z:(ps[0].z+ps[1].z+ps[2].z+ps[3].z)*.25,nx,ny,nz})}
list.sort((a,b)=>a.z-b.z);
for(let o of list){let {nx,ny,nz,ps}=o,rx=2*nz*nx,ry=2*nz*ny,rz=2*nz*nz-1;let broad=Math.max(0,(-.25*nx+.65*ny+.65*nz)),fres=Math.pow(1-Math.max(0,nz),3),col=[.042+.12*broad+.15*fres,.061+.18*broad+.23*fres,.055+.07*broad+.085*fres];let stripe=.53+.47*Math.min(1,Math.max(0,(Math.abs(Math.sin(ry*11+rx*3))-.04)/.19));for(const L of lights){let k=Math.pow(Math.max(0,rx*L.d[0]+ry*L.d[1]+rz*L.d[2]),L.s)*stripe;for(let c=0;c<3;c++)col[c]+=L.c[c]*k}let rgb=col.map(v=>Math.round(255*Math.pow(v/(v+.62),.83)));ctx.fillStyle='rgb('+rgb.join(',')+')';ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(ps[0].x,ps[0].y);for(let k=1;k<4;k++)ctx.lineTo(ps[k].x,ps[k].y);ctx.closePath();ctx.fill();ctx.stroke()}
}
function resize(){let r=soft.getBoundingClientRect();scale=Math.min(devicePixelRatio||1,1.4);soft.width=Math.max(1,Math.round(r.width*scale));soft.height=Math.max(1,Math.round(r.height*scale));render()}
function label(){pause.setAttribute('aria-label',paused?'Resume 3D animation':'Pause 3D animation');pause.querySelector('span').textContent=paused?'▶':'Ⅱ'}label();pause.addEventListener('click',()=>{paused=!paused;label()});media.addEventListener('change',()=>{paused=media.matches;label()});
wrap.addEventListener('pointermove',e=>{let r=wrap.getBoundingClientRect();if(drag){angle+=(e.clientX-lastX)*.008;lastX=e.clientX;render()}else if(!paused){tx=(e.clientX-r.left-r.width/2)/r.width*.75;ty=(e.clientY-r.top-r.height/2)/r.height*.45}});
soft.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;soft.setPointerCapture(e.pointerId)});soft.addEventListener('pointerup',()=>drag=false);soft.addEventListener('pointercancel',()=>drag=false);wrap.addEventListener('pointerleave',()=>{tx=ty=0;drag=false});
new ResizeObserver(resize).observe(soft);new IntersectionObserver(es=>visible=es[0].isIntersecting).observe(wrap);resize();
function tick(t){if(t-last>=32){let dt=Math.min(t-last,50);last=t;if(visible&&(!paused||drag)){if(!paused&&!drag)angle+=dt*.0004;px+=(tx-px)*.09;py+=(ty-py)*.09;render()}}requestAnimationFrame(tick)}requestAnimationFrame(tick);
}
if(!gl){fallback();return}
const vert=`
attribute vec3 aPos; attribute vec3 aNormal;
uniform vec2 uAngles; uniform float uAspect; uniform float uZoom;
varying vec3 vNormal; varying vec3 vPos;
mat3 ry(float a){float s=sin(a),c=cos(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rx(float a){float s=sin(a),c=cos(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 rz(float a){float s=sin(a),c=cos(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void main(){mat3 rot=rz(-.27)*rx(uAngles.x)*ry(uAngles.y);vec3 p=rot*aPos;vPos=p;vNormal=rot*aNormal;float d=5.8-p.z;gl_Position=vec4(p.x*uZoom/uAspect,p.y*uZoom, (d-5.8)*.15,d/5.8);}`;
const frag=`
precision mediump float;
varying vec3 vNormal;varying vec3 vPos;
float softbox(vec3 r,vec3 dir,float sharp){return pow(max(dot(r,normalize(dir)),0.),sharp);}
void main(){
vec3 n=normalize(vNormal);vec3 v=normalize(vec3(0.,0.,5.8)-vPos);vec3 r=reflect(-v,n);
float fres=pow(1.-max(dot(n,v),0.),3.5);
vec3 env=vec3(.024,.032,.043);
env+=vec3(.97,1.,.86)*softbox(r,vec3(-.6,.9,.4),16.)*2.1;
env+=vec3(.47,.73,.15)*softbox(r,vec3(.8,.36,.7),9.)*1.5;
env+=vec3(.63,1.,.23)*softbox(r,vec3(1.,-.3,-.2),5.)*1.3;
env+=vec3(.54,.40,1.)*softbox(r,vec3(-.55,-.6,.5),11.)*.85;
env+=vec3(.64,.78,.89)*softbox(r,vec3(0.,.15,-1.),5.)*.7;
float stripes=smoothstep(.05,.22,abs(sin(r.y*11.+r.x*3.)));env*=.45+.55*stripes;
float broad=max(dot(n,normalize(vec3(-.4,.85,1.))),0.);
vec3 base=vec3(.12,.18,.075)*(.4+broad*.8);
vec3 col=base+env*.84+vec3(.20,.37,.09)*fres;
col=col/(col+vec3(.72));col=pow(col,vec3(.8));gl_FragColor=vec4(col,1.);
}`;
function shader(kind,source){const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
try{
const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const tau=Math.PI*2,steps=240,sides=32,verts=[],norms=[],idx=[];
const center=t=>{const rr=1.07+.46*Math.cos(3*t);return[rr*Math.cos(2*t),rr*Math.sin(2*t),.5*Math.sin(3*t)]};
const sub=(a,b)=>a.map((n,i)=>n-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let l=Math.hypot(...a)||1;return a.map(n=>n/l)};
for(let i=0;i<=steps;i++){const t=tau*i/steps,c=center(t),tan=unit(sub(center(t+.0005),center(t-.0005))),b=unit(cross(tan,[0,0,1])),n=unit(cross(b,tan));for(let j=0;j<=sides;j++){let a=tau*j/sides,normal=n.map((k,l)=>k*Math.cos(a)+b[l]*Math.sin(a)),thickness=.31+.035*Math.sin(t*6);norms.push(...normal);verts.push(...c.map((k,l)=>k+normal[l]*thickness));if(i<steps&&j<sides){let k=i*(sides+1)+j,k2=k+sides+1;idx.push(k,k2,k+1,k+1,k2,k2+1)}}}
function bind(name,arr){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0)}
bind('aPos',verts);bind('aNormal',norms);const index=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
const angles=gl.getUniformLocation(program,'uAngles'),aspect=gl.getUniformLocation(program,'uAspect'),zoom=gl.getUniformLocation(program,'uZoom');
gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);let paused=media.matches,visible=true,rotation=.65,rx=.22,mx=0,my=0,tx=0,ty=0,last=0,drag=false,dragX=0;
function setPause(){pause.setAttribute('aria-label',paused?'Resume 3D animation':'Pause 3D animation');pause.querySelector('span').textContent=paused?'▶':'Ⅱ'}setPause();
function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(aspect,canvas.width/canvas.height);gl.uniform1f(zoom,Math.min(canvas.width/canvas.height,1)*.53);draw()}
function draw(){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(angles,rx+my,rotation+mx);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)}
function tick(t){if(visible){let dt=Math.min(40,t-last||16);if(!paused&&!drag)rotation+=dt*.00048;mx+=(tx-mx)*.055;my+=(ty-my)*.055;draw()}last=t;requestAnimationFrame(tick)}
resize();new ResizeObserver(resize).observe(canvas);new IntersectionObserver(es=>{visible=es[0].isIntersecting},{threshold:.01}).observe(wrap);requestAnimationFrame(tick);
wrap.addEventListener('pointermove',e=>{let r=wrap.getBoundingClientRect();if(drag){rotation+=(e.clientX-dragX)*.009;dragX=e.clientX}else if(!paused){tx=(e.clientX-r.left-r.width/2)/r.width*.65;ty=(e.clientY-r.top-r.height/2)/r.height*.5}});
wrap.addEventListener('pointerleave',()=>{tx=0;ty=0;drag=false});canvas.addEventListener('pointerdown',e=>{drag=true;dragX=e.clientX;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);pause.addEventListener('click',()=>{paused=!paused;setPause()});media.addEventListener('change',()=>{paused=media.matches;setPause()});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
}catch(e){fallback();console.warn('3D fallback:',e.message)}
})();
