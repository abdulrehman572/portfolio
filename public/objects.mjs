// Geometric objects shared by WebGL and the static renderer.
// +Z faces the visitor. Positions are in object space, with the origin at the centre of each object.
const tau=Math.PI*2, sin=Math.sin,cos=Math.cos;
const unit=a=>{let d=Math.hypot(...a)||1;return a.map(n=>n/d)};
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]);
function mesh(lite){
  const data=[],indices=[];
  function grid(m,n,fn){
    const start=data.length/8;
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
      const [p,N,mat,shade=1]=fn(i/m,j/n,i,j);data.push(...p,...N,mat,shade);
      if(!i||!j)continue;
      const a=start+(i-1)*(n+1)+j-1,b=a+n+1;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
  }
  return {lite,grid,finish:()=>({v:new Float32Array(data),idx:new Uint16Array(indices)})};
}
// Extrude a rounded rectangle, with independent corner and bevel radii and gradual edge normals.
function slab(m,w,h,d,r,b,mat,xf=(p,n)=>[p,n],shade=1){
  const loop=[],nC=m.lite?5:10,nB=m.lite?4:8;
  for(let k=0;k<4;k++)for(let i=0;i<=nC;i++){
    let a=tau*(k+i/nC)/4,xc=k===0||k===3?w-r:r-w,yc=k<2?h-r:r-h;
    loop.push([xc,yc,cos(a),sin(a)]);
  }
  loop.push(loop[0]);
  const rows=[[-d,0,-1,0]];
  for(let i=0;i<=nB;i++){
    let a=(i/nB-1)*tau/4;rows.push([-d+b+b*sin(a),cos(a),sin(a),r-b+cos(a)*b]);
  }
  for(let i=0;i<=nB;i++){
    let a=i/nB*tau/4;rows.push([d-b+b*sin(a),cos(a),sin(a),r-b+cos(a)*b]);
  }
  rows.push([d,0,1,0]);
  m.grid(rows.length-1,loop.length-1,(s,t,i,j)=>{
    let [z,c,v,q]=rows[i],[x,y,nx,ny]=loop[j];
    const face=i===0||i===rows.length-1;
    const P=face?[0,0,z]:[x+q*nx,y+q*ny,z],N=[nx*c,ny*c,v];
    const [p,n]=xf(P,unit(add(N,P,mat===3?.04:mat===4?.39:mat===2?.29:.19)));
    return [p,n,mat,shade*(.94+.06*P[1]/h)];
  });
}
function code(m){
  const offset=z=>(p,n)=>[[p[0],p[1],p[2]+z],n];
  slab(m,.695,.695,.31,.17,.075,0);
  slab(m,.675,.675,.027,.158,.019,1,offset(.292));
  slab(m,.647,.647,.029,.142,.022,2,offset(.308));
  // Raised glyph strokes
  function stroke(x,y,x1,y1){
    const a=Math.atan2(y1-y,x1-x),c=cos(a),s=sin(a);
    const R=([x,y,z])=>[x*c-y*s,x*s+y*c,z];
    slab(m,Math.hypot(x1-x,y1-y)*.5+.047,.054,.026,.049,.014,3,(p,n)=>[add(R(p),[(x+x1)*.5,(y+y1)*.5,.358]),R(n)]);
  }
  stroke(-.258,.2,-.49,0);stroke(-.49,0,-.258,-.2);
  stroke(.258,.2,.49,0);stroke(.49,0,.258,-.2);stroke(-.107,-.31,.107,.31);
}
function stack(m){
 for(let i=0;i<3;i++){
   const lift=(i-1)*.37;
   const xf=offset=>([x,y,z],[a,b,c])=>[[x,z+lift+offset,-y],[a,c,-b]];
   slab(m,.622,.622,.098,.095,.041,i===1?4:0,xf(0),i===0?.92:1);
   slab(m,.62,.62,.018,.10,.009,1,xf(.038),.95);
   slab(m,.596,.596,.014,.093,.009,i===2?4:2,xf(.089));
 }
}
function knot(m){
  const pos=t=>[.254*(sin(t)+2*sin(2*t)),.254*(cos(t)-2*cos(2*t)+.41),-.309*sin(3*t)];
  m.grid(m.lite?100:240,m.lite?24:48,(u,v)=>{
    let t=u*tau,p=pos(t),d=unit(add(pos(t+.001),pos(t-.001),-1)),t1=unit(cross(d,[0,0,1])),t2=cross(d,t1),
        a=v*tau,n=add(t1.map(x=>x*cos(a)),t2,sin(a)),q=add(p,n,.174);
    return [q,n,5,.84+.16*p[2]/.31];
  });
}
export const defaults=[[.32,-.48,.30],[.49,.72,-.12],[.22,-.28,.32]];
export function geometry(k,lite=false){let m=mesh(lite);[code,stack,knot][k](m);return m.finish()}
export function rotation(a,b,c){
 const A=cos(a),B=sin(a),C=cos(b),D=sin(b),E=cos(c),F=sin(c);
 return [E*C-F*B*D,F*C+E*B*D,-A*D,-F*A,E*A,B,E*D+F*B*C,F*D-E*B*C,A*C];
}
