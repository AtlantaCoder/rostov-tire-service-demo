/* TORQUE / T-18 · original procedural wheel, WebGL 1. No libraries or network dependencies. */
const TAU=Math.PI*2;
const P=(r,a,z)=>[r*Math.cos(a),r*Math.sin(a),z];
const minus=(a,b)=>a.map((v,i)=>v-b[i]), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
function buildWheel(){
 let group=0; const data=[];const vertex=(p,n,m)=>data.push(...p,...n,m+group*16);
 function triangle(a,b,c,mat,na,nb,nc){let n=na||norm(cross(minus(b,a),minus(c,a)));vertex(a,n,mat);vertex(b,nb||n,mat);vertex(c,nc||n,mat)}
 function quad(a,b,c,d,mat){triangle(a,b,c,mat);triangle(a,c,d,mat)}
 function lathe(profile,mat=0,steps=144){ // Profile traces front inner edge, across crown, to rear inner edge.
   const N=profile.length, ns=profile.map(([r,z],i)=>{
    const a=profile[Math.max(0,i-1)],b=profile[Math.min(N-1,i+1)];return norm([a[1]-b[1],b[0]-a[0]])});
   for(let j=0;j<N-1;j++){let [r1,z1]=profile[j],[r2,z2]=profile[j+1];
    for(let i=0;i<steps;i++){let a=TAU*i/steps,b=TAU*(i+1)/steps;
     let v0=P(r1,a,z1),v1=P(r2,a,z2),v2=P(r2,b,z2),v3=P(r1,b,z1);
     let n0=P(ns[j][0],a,ns[j][1]),n1=P(ns[j+1][0],a,ns[j+1][1]),n2=P(ns[j+1][0],b,ns[j+1][1]),n3=P(ns[j][0],b,ns[j][1]);
     triangle(v0,v1,v2,mat,n0,n1,n2);triangle(v0,v2,v3,mat,n0,n2,n3);
    }
   }
 }
 // Molded square-shoulder tire with four physical water evacuation channels.
 // The carcass sits below the tread lands, so all block channels are real negative space.
 const side=[[.696,.268],[.702,.283],[.718,.297],[.736,.303],[.756,.312],[.785,.321],[.824,.326],[.877,.323],[.914,.311],[.946,.291],[.965,.267],[.976,.247],[.98,.224]];
 const profile=[...side,[.978,.206],[.979,.16],[.980,.08],[.98,0],[.98,-.08],[.979,-.16],[.978,-.206],...side.slice().reverse().map(([r,z])=>[r,-z])];lathe(profile,0,180);
 // Five staggered banks of directional rubber blocks. Curved lands terminate in a rolled bevel;
 // the actual gaps and shoulder silhouette are visible even when the light catches the tread edge-on.
 function tread(){
  const count=62,pitch=TAU/count;
  const rows=[[-.260,-.142,-.18,.15],[-.132,-.050,.18,.59],[-.041,.039,-.05,.10],[.049,.132,-.20,.59],[.143,.260,.20,.15]];
  const crown=z=>1-.032*Math.pow(Math.max(0,(Math.abs(z)-.162)/.100),2);
  for(let row=0;row<5;row++){let [z0,z1,sweep,offset]=rows[row];
   for(let i=0;i<count;i++){
    const a=(i+offset)*pitch;const rect=[[-.388,.0],[.296,.0],[.445,.145],[.445,.80],[.365,1],[-.268,1],[-.447,.845],[-.447,.16]];
    function ring(width,inn,height){return rect.map(([u,f])=>{let t=inn+f*(1-2*inn),z=z0+(z1-z0)*t,th=a+pitch*(u*width+sweep*(t*2-1));return P(crown(z)+height,th,z)})}
    let low=ring(1.02,-.01,-.013),mid=ring(1,0,-.0048),top=ring(.93,.034,0);
    for(let n=0;n<8;n++){let k=(n+1)%8;quad(low[n],mid[n],mid[k],low[k],7);quad(mid[n],top[n],top[k],mid[k],8);}
    // Curved normal interpolation across each crowned top cures the flat-toy faceting.
    const center=top.reduce((p,x)=>p.map((v,k)=>v+x[k]/8),[0,0,0]),normal=p=>{let z=p[2],dr=(crown(z+.0002)-crown(z-.0002))/.0004;return norm([p[0],p[1],-dr]);};
    for(let n=0;n<8;n++){let k=(n+1)%8;triangle(center,top[k],top[n],8,normal(center),normal(top[k]),normal(top[n]));}
   }
  }
 }tread();
 // Diamond-turned lip and internal barrel, repeated on reverse side.
 group=1;
 let lip=[[.64,.225],[.65,.245],[.668,.267],[.678,.287],[.682,.302],[.685,.308],[.696,.310],[.707,.303],[.711,.294],[.709,.265],[.704,.245]];
 lathe(lip,2);lathe(lip.slice().reverse().map(([r,z])=>[r,-z]),2);lathe([[.677,.279],[.662,.225],[.64,.125],[.644,-.147],[.663,-.24],[.682,-.278]],1);
 group=2;
 // Brake disc: concentric braking surface with perforations shaded in object space.
 lathe([[.194,.024],[.221,.031],[.239,.028],[.247,.018],[.286,.019],[.298,.033],[.316,.035],[.57,.035],[.588,.032],[.592,.024],[.592,-.012],[.582,-.02],[.316,-.02]],4,120);
 lathe([[.06,.08],[.17,.08],[.19,.065],[.25,.04],[.263,.02]],1,72);
 group=1;
 // Flow-formed Y-spoke wheel: a deep concave throat rises towards the outer lip.
 function blade(rows){
  const sections=rows.map(([r,a,w,z])=>{
   const tangent=[-Math.sin(a),Math.cos(a)],radial=[Math.cos(a),Math.sin(a)];
   return [[-1,-.059],[-1,-.017],[-.94,-.007],[-.76,.001],[-.49,.008],[.41,.012],[.76,.008],[.94,.001],[1,-.013],[1,-.059]].map(([u,h])=>[r*radial[0]+u*w*tangent[0],r*radial[1]+u*w*tangent[1],z+h]);});
  const M=10,ns=sections.map((line,i)=>line.map((p,j)=>{
   const fore=sections[Math.min(i+1,sections.length-1)][j],aft=sections[Math.max(i-1,0)][j],tangent=norm(minus(fore,aft)),
   left=norm(minus(p,line[(j+M-1)%M])),right=norm(minus(line[(j+1)%M],p));
   return norm(cross(tangent,norm(left.map((x,k)=>x+right[k]))));}));
  for(let i=0;i<sections.length-1;i++){let x=sections[i],y=sections[i+1];for(let j=0;j<M;j++){
    const k=(j+1)%M,mat=[1,1,3,2,2,3,2,3,1,1][j];
    triangle(x[j],y[j],y[k],mat,ns[i][j],ns[i+1][j],ns[i+1][k]);triangle(x[j],y[k],x[k],mat,ns[i][j],ns[i+1][k],ns[i][k]);}}
 }
 for(let i=0;i<5;i++){
  const a=TAU*(i+.22)/5;
  blade([[.145,a,.060,.158],[.198,a+.008,.060,.145],[.248,a+.023,.055,.135],[.306,a+.04,.047,.147],[.355,a+.061,.040,.169],[.388,a+.072,.035,.189]]);
  for(let sign of [-1,1])blade([[.287,a+.034,.040,.145],[.324,a+.042+sign*.026,.034,.153],[.372,a+.057+sign*.071,.030,.17],[.438,a+.073+sign*.12,.028,.194],[.526,a+.084+sign*.168,.026,.222],[.609,a+.102+sign*.193,.031,.253],[.662,a+.111+sign*.203,.040,.273],[.681,a+.112+sign*.199,.045,.276]]);
 }
 // Anodized cylindrical valve: a visible collar, rubber stem and silver cap.
 {let t=2.83,x=.636*Math.cos(t),y=.636*Math.sin(t);
 puck(x,y,[.0001,.017,.024,.021],[.255,.256,.270,.277],1,18);
 puck(x,y,[.012,.013,.012,.009],[.271,.300,.310,.321],6,16);
 puck(x,y,[.012,.013,.011,.0001],[.306,.321,.326,.326],3,12);}
 group=2;
 // Ventilated rotor edge and a second braking face reveal the inner architecture in rear views.
 lathe([[.282,-.065],[.588,-.065],[.595,-.061],[.595,-.046],[.585,-.043],[.305,-.043]],4,112);
 for(let i=0;i<52;i++){let a=TAU*i/52,b=a+.036;
  quad(P(.503,a,-.045),P(.586,b,-.045),P(.586,b,-.010),P(.503,a,-.010),1);}
 group=1;
 // Brushed center hub, chrome cap, five recessed lug sockets and bevelled hex bolts.
 lathe([[.001,.206],[.102,.206],[.127,.201],[.135,.19],[.156,.184],[.183,.178],[.205,.166],[.225,.143],[.225,.103]],1,96);
 lathe([[.001,.221],[.089,.221],[.099,.218],[.104,.214],[.108,.210],[.11,.2]],2,80);
 lathe([[.001,.224],[.091,.224],[.095,.220]],1,72);
 function puck(cx,cy,rs,zs,material,seg=20){for(let j=0;j<rs.length-1;j++)for(let i=0;i<seg;i++){let a=TAU*i/seg,b=TAU*(i+1)/seg;const p=(k,t)=>[cx+rs[k]*Math.cos(t),cy+rs[k]*Math.sin(t),zs[k]];quad(p(j,a),p(j+1,a),p(j+1,b),p(j,b),material);}}
 for(let i=0;i<5;i++){const a=TAU*(i+.72)/5,x=.151*Math.cos(a),y=.151*Math.sin(a);puck(x,y,[.0001,.026,.034],[.186,.188,.186],6,28);puck(x,y,[.0001,.015,.020,.020],[.201,.201,.198,.188],2,6);}
 // Recessed enamel cap with a CNC-cut V and an inlaid cobalt detail.
 lathe([[.034,.226],[.090,.226],[.097,.223],[.097,.220]],6,72);
 function capLogo(x,y,w,h,z,mat){quad([x,y,z],[x+w,y,z],[x+w+h*.56,y+h,z],[x+h*.56,y+h,z],mat);}
 capLogo(-.029,-.035,.015,.069,.227,3);
 capLogo(-.006,-.035,.015,.069,.227,3);
 capLogo(.016,-.024,.010,.060,.2275,5);
 group=2;
 // Caliper: extruded factory-style casting, tucked behind the spokes.
 function caliper(){
  const corners=[[-.043,-.19],[.023,-.205],[.062,-.142],[.077,-.078],[.077,.098],[.038,.174],[-.016,.189],[-.072,.152],[-.075,.074],[-.078,-.118]];
  const pos=(q,z,k=1)=>{let x=.50+q[0]*k,y=q[1]*k,t=-.26;return [x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t),z]};
  const l=corners.length;
  for(let i=0;i<l;i++){let q=corners[i],o=corners[(i+1)%l];quad(pos(q,-.031,1.08),pos(o,-.031,1.08),pos(o,.072,1.08),pos(q,.072,1.08),5);quad(pos(q,.072,1.08),pos(o,.072,1.08),pos(o,.092),pos(q,.092),5);triangle(pos([0,0],.092),pos(q,.092),pos(o,.092),5);}
  for(let y=-.109;y<=.113;y+=.056)quad(pos([-.044,y],.094),pos([.035,y+.013],.094),pos([.035,y+.020],.094),pos([-.044,y+.006],.094),9);
   for(let yy of [-.138,.139]){let q=pos([.01,yy],.097);puck(q[0],q[1],[.001,.014,.017],[.099,.098,.094],2,10);}
 }caliper();
 return new Float32Array(data);
}

import fsx from 'node:fs';
const mesh=buildWheel();const verts=[],indices=[],seen=new Map();
for(let i=0;i<mesh.length;i+=7){const vals=[0,1,2,3,4,5].map(k=>Math.round(Math.max(-1,Math.min(1,mesh[i+k]))*32767));vals.push(mesh[i+6]);let str=vals.join(),idx=seen.get(str);if(idx===undefined){idx=verts.length/7;verts.push(...vals);seen.set(str,idx)}indices.push(idx);}
if(verts.length/7>65535)throw Error('needs WebGL2; split mesh');
const vb=Buffer.from(new Int16Array(verts).buffer),ib=Buffer.from(new Uint16Array(indices).buffer),header=Buffer.alloc(12);header.write('TQ18');header.writeUInt32LE(verts.length/7,4);header.writeUInt32LE(indices.length,8);
fsx.writeFileSync(new URL('../../public/assets/wheel-mesh.bin',import.meta.url),Buffer.concat([header,vb,ib]));
console.log(mesh.length/21+' triangles; '+verts.length/7+' unique vertices; '+(vb.length+ib.length)+' bytes');
