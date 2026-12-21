// Depth-buffered CPU rendering of the same meshes on devices without WebGL.
// The fallback reduces surface tessellation and caps raster size for low-powered devices.
import {geometry} from './objects.mjs';
let pixels;
export function software(el,k,atlas,rotation) {
  if(!pixels){
    const surface=document.createElement('canvas');
    surface.width=atlas.width;surface.height=atlas.height;
    const paint=surface.getContext('2d',{willReadFrequently:true});
    paint.drawImage(atlas,0,0);
    pixels=paint.getImageData(0,0,atlas.width,atlas.height).data;
  }
  // WebGL and 2D contexts cannot be interchanged on a canvas.
  const original=el.querySelector('canvas'),canvas=original.cloneNode();
  const size=Math.min(256,Math.max(154,Math.round(el.clientWidth*1.65)));
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  const frame=ctx.createImageData(size,size),buffer=frame.data,depth=new Float32Array(size*size);
  const {v,idx}=geometry(k,true),q=new Float32Array(v.length);
  original.replaceWith(canvas);
  let ready=false;
  return (angles)=>{
    const M=rotation(...angles);
    depth.fill(-3);buffer.fill(0);
    for(let i=0;i<q.length;i+=8){
      const x=v[i],y=v[i+1],z=v[i+2],u=v[i+3],b=v[i+4],c=v[i+5];
      q[i]=size*(.5+.445*(M[0]*x+M[3]*y+M[6]*z));
      q[i+1]=size*(.5-.445*(M[1]*x+M[4]*y+M[7]*z));
      q[i+2]=M[2]*x+M[5]*y+M[8]*z;
      q[i+3]=M[0]*u+M[3]*b+M[6]*c;q[i+4]=M[1]*u+M[4]*b+M[7]*c;q[i+5]=M[2]*u+M[5]*b+M[8]*c;
    }
    for(let m=0;m<idx.length;m+=3){
      const a=idx[m]*8,b=idx[m+1]*8,c=idx[m+2]*8;
      if(q[a+5]<-.03&&q[b+5]<-.03&&q[c+5]<-.03)continue;
      const x=q[a],y=q[a+1],u=q[b]-x,w=q[c]-x,r=q[b+1]-y,s=q[c+1]-y,d=u*s-w*r;
      if(Math.abs(d)<.001)continue;
      const x0=Math.max(0,Math.ceil(Math.min(x,q[b],q[c]))),x1=Math.min(size-1,Math.floor(Math.max(x,q[b],q[c]))),
            y0=Math.max(0,Math.ceil(Math.min(y,q[b+1],q[c+1]))),y1=Math.min(size-1,Math.floor(Math.max(y,q[b+1],q[c+1])));
      const tile=v[a+6],base=(tile%3)*256+((tile/3)|0)*256*768;
      for(let j=y0;j<=y1;j++){
        const c0=(j-y)*w,c1=(j-y)*u;
        for(let i=x0;i<=x1;i++){
          const l=((i-x)*s-c0)/d,t=(c1-(i-x)*r)/d,h=1-l-t;
          if(l<-.00001||t<-.00001||h<-.00001)continue;
          const id=j*size+i,z=h*q[a+2]+l*q[b+2]+t*q[c+2];if(z<depth[id])continue;
          depth[id]=z;
          const X=q[a+3]*h+q[b+3]*l+q[c+3]*t,Y=q[a+4]*h+q[b+4]*l+q[c+4]*t,Z=q[a+5]*h+q[b+5]*l+q[c+5]*t;
          const len=127.47/Math.sqrt(X*X+Y*Y+Z*Z);
          const n=4*(base+((128+X*len)|0)+((128-Y*len)|0)*768),shade=v[a+7]*h+v[b+7]*l+v[c+7]*t;
          buffer[id*4]=pixels[n]*shade;buffer[id*4+1]=pixels[n+1]*shade;buffer[id*4+2]=pixels[n+2]*shade;buffer[id*4+3]=255;
        }
      }
    }
    ctx.putImageData(frame,0,0);
    if(!ready){ready=true;el.classList.add('has-cpu')}
  };
}
