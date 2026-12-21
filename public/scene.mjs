import {geometry,defaults,rotation} from './objects.mjs';
const vs=`
attribute vec3 position,normal;
attribute vec2 material;
uniform mat3 rotation;
varying mediump vec3 N;
varying mediump vec2 M;
void main(){
 vec3 p=rotation*position;
 gl_Position=vec4(.89*p.xy,-.46*p.z,1.);
 N=rotation*normal;
 M=material;
}`;
const fs=`
precision mediump float;
varying mediump vec3 N;
varying mediump vec2 M;
uniform sampler2D studio;
void main(){
 vec3 n=normalize(N);
 float mat=floor(M.x+.5);
 vec2 tile=vec2(mod(mat,3.),floor(mat/3.));
 vec2 uv=(tile+(vec2(n.x,-n.y)*.498+.5))/vec2(3.,2.);
 vec3 col=texture2D(studio,uv).rgb*M.y;
 gl_FragColor=vec4(col,1.);
}`;
const shared=new Image(); shared.src='studio/studio.png';
const models=[...document.querySelectorAll('.satellite')];
function objectRenderer(item,k){
 const canvas=item.querySelector('canvas');
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power',depth:true});
 if(!gl)return;
 function shader(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  return sh;
 }
 const p=gl.createProgram();
 gl.attachShader(p,shader(gl.VERTEX_SHADER,vs));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,fs));
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.useProgram(p);
 const {v,idx}=geometry(k);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
 for(let [key,size,offset] of [['position',3,0],['normal',3,12],['material',2,24]]){
  let a=gl.getAttribLocation(p,key);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,32,offset);
 }
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,shared);
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 const rot=gl.getUniformLocation(p,'rotation');
 let ready=false;
 function draw(angle){
   if(gl.isContextLost())return;
   gl.viewport(0,0,canvas.width,canvas.height);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniformMatrix3fv(rot,false,rotation(...angle));gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
   if(!ready){ready=true;item.classList.add('has-gl')}
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();item.classList.remove('has-gl')});
 canvas.addEventListener('webglcontextrestored',()=>{renderers[k]=objectRenderer(item,k)});
 draw(defaults[k]);return draw;
}
const renderers=[],hot=[0,0,0];
let last=0,interval=15;
const space=document.querySelector('.portrait-space');
const stars=space.querySelector('.sky'),front=space.querySelector('.streak');
const rear=stars.getContext('2d'),fore=front.getContext('2d');
let w=0,h=0;
let s=445;function random(){s=(s*1664525+1013904223)>>>0;return s/4294967296}
const points=Array.from({length:186},()=>[random(),random(),random(),random()*6.28]);
const orbit=(a,b,rot,x,y,start,end)=>({a,b,rot,x,y,start,end});
const tracks=[
 orbit(.468,.389,-.78,.497,.492,0,Math.PI*2),
 orbit(.502,.296,-.70,.497,.499,0,Math.PI*2),
 orbit(.469,.343,.61,.494,.502,0,Math.PI*2),
 orbit(.52,.187,-.345,.5,.537,Math.PI*.91,Math.PI*2.08)
];
const trackPoint=(o,t)=>[(o.x+o.a*Math.cos(o.rot)*Math.cos(t)-o.b*Math.sin(o.rot)*Math.sin(t))*w,(o.y+o.a*Math.sin(o.rot)*Math.cos(t)+o.b*Math.cos(o.rot)*Math.sin(t))*h];
function flare(c,x,y,r,alpha){
  c.save();c.globalAlpha=alpha;
  let light=c.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,'#fff');light.addColorStop(.06,'#d2efff');light.addColorStop(.16,'#6dc4ffbc');light.addColorStop(.38,'#4598ff50');light.addColorStop(1,'#2872ff00');
  c.fillStyle=light;c.fillRect(x-r,y-r,r*2,r*2);
  c.beginPath();c.arc(x,y,r*.062,0,6.29);c.fillStyle='#fff';c.fill();c.restore();
}
function line(ctx,o,from,to,stroke,width){
  ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.beginPath();
  let n=Math.max(14,Math.ceil(Math.abs(to-from)*42));
  for(let i=0;i<=n;i++){const [x,y]=trackPoint(o,from+(to-from)*i/n);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
  ctx.stroke()
}
function paint(t){
 if(!w||!h)return;
 rear.clearRect(0,0,w,h);fore.clearRect(0,0,w,h);
 for(let [x,y,r,p] of points){
  let a=.14+(.33+.32*Math.cos(t*.9+p))*r,X=x*w,Y=y*h;
  rear.beginPath();rear.arc(X,Y,r*r*1.23+.26,0,6.29);
  rear.fillStyle='rgba(175,210,255,'+a+')';rear.fill();
  if(r>.957)flare(rear,X,Y,8+r*4,a*.84);
 }
 for(let [j,o] of tracks.entries()){
  const grad=rear.createLinearGradient(0,h*.21,w,h*.6);
  grad.addColorStop(0,'#638afa0a');grad.addColorStop(.21,j===0?'#7dc6ff9a':'#76a6ff53');grad.addColorStop(.48,'#4375ff19');grad.addColorStop(.85,'#86caff82');grad.addColorStop(1,'#4c65ff05');
  line(rear,o,o.start,o.end,grad,j===0?1.1:.85);
  const a=t*(j%2?-.085:.068)+[3.22,5.83,3.98,5.21][j];
  const [x,y]=trackPoint(o,a);flare(rear,x,y,j%2?14:23,.91);
  if(j===1||j===2){const p=trackPoint(o,a+2.65);flare(rear,...p,12,.78)}
 }
 // One continuous ribbon travels behind the shoulders and back across the lower jacket.
 const frontTrack=tracks[3],sweep=.40+.16*Math.cos(t*.49),g=fore.createLinearGradient(w*.014,h*.73,w*.991,h*.41);
 g.addColorStop(0,'#5385ff00');g.addColorStop(.075,'#619aff96');g.addColorStop(sweep-.12,'#629bfc35');
 g.addColorStop(sweep,'#7fb6ff70');g.addColorStop(.77,'#548aff28');g.addColorStop(.94,'#78bfffbc');g.addColorStop(1,'#618aff00');
 line(fore,frontTrack,-.14,Math.PI*1.075,g,.98);
 const u=(t*.103+2.42)%Math.PI,F=trackPoint(frontTrack,u);
 const light=fore.createLinearGradient(...trackPoint(frontTrack,u+.6),...F);
 light.addColorStop(0,'#7ac4ff00');light.addColorStop(1,'#b8e4ffb3');
 fore.globalAlpha=Math.min(1,Math.sin(u)*2.9);line(fore,frontTrack,u+.61,u,light,1.15);flare(fore,...F,16,.92);fore.globalAlpha=1;
}
function resize(){
 const d=Math.min(window.devicePixelRatio||1,1.75);w=space.clientWidth;h=space.clientHeight;
 for(const c of [stars,front]){c.width=w*d;c.height=h*d;c.getContext('2d').setTransform(d,0,0,d,0,0)}
 paint(last/1000)
}
new ResizeObserver(resize).observe(space);resize();
shared.decode().then(()=>{
 models.forEach((el,k)=>{try{renderers[k]=objectRenderer(el,k)}catch{el.classList.remove('has-gl')}});
 if(renderers.filter(Boolean).length<models.length){
   import('./software.mjs').then(({software})=>{
    interval=30;
    models.forEach((el,k)=>{if(!renderers[k]){const draw=software(el,k,shared,rotation);draw(defaults[k]);renderers[k]=draw}});
   }).catch(()=>{});
 }
}).catch(()=>{});
export function updateScene(ms,x,y,progress,paused=false){
 if(!paused&&ms-last<interval&&last)return;last=ms;
 const t=ms/1000,begin=performance.now();
 paint(t);
 models.forEach((el,i)=>{
   const h=el.matches(':hover,:focus-visible')&&!paused;
   hot[i]+=((h?1:0)-hot[i])*.13;
   let [a,b,c]=defaults[i],f=i*2.13;
   const r=paused?defaults[i]:[a+Math.sin(t*.64+f)*.096-y*.19+hot[i]*.09,b+x*.28+Math.cos(t*.54+f)*.14+hot[i]*(i===1?.56:.32)+progress*(i===1?-.6:.85),c+Math.sin(t*.49+f)*.137+x*.08+hot[i]*.15];
   if(renderers[i])renderers[i](r);
   const dx=x*[10,15,20][i]+Math.cos(t*.55+f)*4,dy=y*[12,10,18][i]+Math.sin(t*.89+f)*8-progress*[54,76,22][i];
   el.style.setProperty('--dx',(paused?0:dx).toFixed(2)+'px');el.style.setProperty('--dy',(paused?0:dy).toFixed(2)+'px');
   if(!renderers[i])el.style.setProperty('--turn',(r[2]-c)+'rad');
 });
 if(interval>=30&&!paused){const cost=performance.now()-begin;interval=Math.min(75,Math.max(30,interval*.9+cost*.28))}
}
