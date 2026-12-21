// Bake studio reflection textures and matching static fallback images. No portrait assets are processed.
const min=Math.min,max=Math.max,cos=Math.cos,sin=Math.sin,exp=Math.exp,pow=Math.pow,atan2=Math.atan2;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*sat(t)),plus=(a,b,t=1)=>a.map((x,i)=>x+b[i]*t);
const soft=(a,b,x)=>{let t=sat((x-a)/(b-a));return t*t*(3-2*t)};
const band=(x,lo,hi,feather=.06)=>soft(lo-feather,lo+feather,x)*(1-soft(hi-feather,hi+feather,x));
const clamp=x=>max(0,min(255,Math.round(x)));
function studio(m,x,y){
 const r=Math.hypot(x,y);if(r>1){x/=r;y/=r}
 let z=Math.sqrt(max(0,1-x*x-y*y)),X=2*x*z,Y=2*y*z,Z=2*z*z-1;
 let f=pow(1-z,2.7),s=Y+.24*X-.22*Z+.08*sin(7*X+Z),a=atan2(y,x);
 let sky=soft(-.42,.88,s),c=m===5?[5,14,48]:[6,19,61];
 c=mix(c,[44,112,252],sky);
 c=plus(c,[75,99,170],band(s,.43,.92,.29));
 c=mix(c,[5,10,32],band(s,-.25,.29,.055)*.97);
 c=plus(c,[75,125,240],band(s,-.56,-.31,.13));
 c=plus(c,[178,222,255],band(s,.39,.48,.03)*.95);
 c=plus(c,[161,206,253],band(s,.5,.7,.12)*.67);
 c=plus(c,[90,39,170],sat(-X+.17)*band(s,-.9,-.13,.2));
 c=plus(c,[78,170,254],band(X+.17*Z-.13*Y,-.95,-.83,.041)*soft(-.54,.8,Y+.16));
 c=plus(c,[150,205,249],band(X+.14*Z-.21*Y,.73,.84,.026)*band(Y,-.5,.65,.1));
 c=plus(c,[142,219,255],band(s,-.87,-.81,.03)*.69);
 c=plus(c,[32,74,192],exp(-Math.pow((X+.13*Z+.1*Y-.93)/.21,2)));
 c=mix(c,[110,180,255],f*.88);
 c=plus(c,[115,167,250],f*(.4+.6*cos(5*a)));
 if(m===5)return c;
 if(m===1)return plus(mix(c,[138,214,255],.36),[30,49,77],.67);
 if(m===3)return mix(c,[231,249,255],.87);
 if(m===2)return plus(mix([5,15,50],[24,74,171],.36+.48*y-.25*x),c,.10+.82*f);
 if(m===4)return plus(mix([13,37,121],[52,132,233],.47+.55*y-.21*x),c,.24+.73*f);
 return plus([2,15,54],c,.60+.21*sky);
}
(async()=>{
 const {default:sharp}=await import('sharp');
 const {geometry,rotation,defaults}=await import('./dist/objects.mjs');
 const S=256,A=S*3,atlas=Buffer.alloc(A*S*2*4);
 for(let m=0;m<6;m++)for(let i=0;i<S;i++)for(let j=0;j<S;j++){
    let idx=4*((i+Math.floor(m/3)*S)*A+j+(m%3)*S),p=studio(m,2*j/(S-1)-1,1-2*i/(S-1));
    atlas[idx]=clamp(p[0]);atlas[idx+1]=clamp(p[1]);atlas[idx+2]=clamp(p[2]);atlas[idx+3]=255;
 }
 await sharp(atlas,{raw:{width:A,height:S*2,channels:4}}).png().toFile('dist/studio/studio.png');
 for(let k=0;k<3;k++){
   const {v,idx}=geometry(k),R=rotation(...defaults[k]),N=780,b=Buffer.alloc(N*N*4),depth=new Float32Array(N*N).fill(-1e3),verts=[];
   function rot(i){return [0,1,2].map(j=>v[i]*R[j]+v[i+1]*R[j+3]+v[i+2]*R[j+6])}
   for(let i=0;i<v.length;i+=8){const [x,y,z]=rot(i);verts.push([N*(.5+x*.445),N*(.5-y*.445),z,...rot(i+3),v[i+6],v[i+7]])}
   for(let i=0;i<idx.length;i+=3){
     let a=verts[idx[i]],l=verts[idx[i+1]],r=verts[idx[i+2]],m=a[6],u=l[0]-a[0],v1=l[1]-a[1],w=r[0]-a[0],q=r[1]-a[1],den=u*q-w*v1;
     if(Math.abs(den)<.00001)continue;
     let x0=max(0,Math.floor(min(a[0],l[0],r[0]))),x1=min(N-1,Math.ceil(max(a[0],l[0],r[0]))),y0=max(0,Math.floor(min(a[1],l[1],r[1]))),y1=min(N-1,Math.ceil(max(a[1],l[1],r[1])));
     for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
       let j=((x-a[0])*q-(y-a[1])*w)/den,g=((y-a[1])*u-(x-a[0])*v1)/den,h=1-j-g;
       if(j<0||g<0||h<0)continue;
       const get=d=>a[d]*h+l[d]*j+r[d]*g;
       let z=get(2),id=y*N+x;if(z<depth[id])continue;depth[id]=z;
       let nx=get(3),ny=get(4),nz=get(5),len=Math.hypot(nx,ny,nz)||1;
       let c=studio(m,nx/len,ny/len),shade=get(7);
       for(let t=0;t<3;t++)b[4*id+t]=clamp(c[t]*shade);
       b[4*id+3]=255;
     }
   }
   await sharp(b,{raw:{width:N,height:N,channels:4}}).resize(384).png().toFile('dist/studio/'+k+'.png');
 }
})();
