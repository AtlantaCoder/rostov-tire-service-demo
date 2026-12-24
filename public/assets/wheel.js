/* TORQUE SERVICE · Study 18. Offline/first-party model, no framework or external textures. */
const TAU=Math.PI*2;
const vs=`attribute vec3 ap,an; attribute float am; uniform vec2 angle, fit; uniform float explosion; varying vec3 p,n,lp;varying float m;
vec3 camera(vec3 a){float cy=cos(angle.x),sy=sin(angle.x),cx=cos(angle.y),sx=sin(angle.y);vec3 b=vec3(cy*a.x+sy*a.z,a.y,-sy*a.x+cy*a.z);return vec3(b.x,cx*b.y-sx*b.z,sx*b.y+cx*b.z);}
void main(){float groupId=floor(am/16.);vec3 position=ap;position.z+=explosion*(groupId<.5?1.18:(groupId<1.5?-.05:-1.32));p=camera(position);n=camera(an);lp=ap;m=mod(am,16.); float w=1.0-p.z*.127;gl_Position=vec4(p.xy*fit,-p.z*.34,w);}`;
const fs=`precision highp float; varying vec3 p,n,lp;varying float m;uniform sampler2D marking;
#define PI 3.1415926536
float sat(float x){return clamp(x,0.,1.);}
float band(float x,float edge,float blur){return 1.-smoothstep(edge,edge+blur,abs(x));}
float line(float u,float w,float feather){return 1.-smoothstep(w,w+feather,abs(fract(u+.5)-.5));}
vec3 environment(vec3 r,float g){
 // Studio light cards, not a photo: elongated white strips, warm bounce, ultramarine kicker.
 float top=smoothstep(-.40,.94,r.y),rim=smoothstep(.35,.82,r.x-r.z*.38);
 vec3 c=mix(vec3(.032,.036,.050),vec3(.39,.448,.54),top);
 c+=vec3(.71,.76,.82)*band(r.y-.60+r.x*.18,.075*g,.15*g)*smoothstep(-.65,.06,r.z);
 c+=vec3(.89,.85,.77)*band(r.x+.55+r.z*.26,.036*g,.10*g)*smoothstep(-.48,.24,r.y);
 c+=vec3(.37,.40,.48)*band(r.x-.75+r.z*.16,.079*g,.12*g)*smoothstep(-.69,.06,r.y);
 c+=vec3(.52,.56,.63)*band(r.y+.50-r.x*.24,.021*g,.069*g);
 c+=vec3(.06,.068,.084)*rim;return c;
}
void main(){vec3 N=normalize(n),V=normalize(vec3(-p.x*.12,-p.y*.12,1.-p.z*.12)),R=reflect(-V,N);
 float ang=atan(lp.y,lp.x)/(2.*PI)+.5,rad=length(lp.xy),NL=max(0.,dot(N,normalize(vec3(-.57,.79,.53))));
 float fres=pow(1.-max(0.,dot(N,V)),2.8), sky=smoothstep(-.66,.97,N.y);
 float kicker=pow(max(0.,dot(N,normalize(vec3(.89,.40,-.18)))),3.);
 vec3 col;
 if(m<.5||m>6.5&&m<8.5){
  float t=lp.z,side=smoothstep(.222,.288,abs(t));
  float grain=sin(ang*1177.+t*664.+sin(rad*1233.))*sin(rad*999.-t*1121.); 
  col=mix(vec3(.065,.073,.085),vec3(.112,.127,.144),sky)+vec3(.045,.054,.062)*NL+environment(R,2.1)*(.078+.14*fres)+vec3(.042,.083,.15)*kicker+.005*grain;
  if(m>6.5&&m<7.5)col*=.53;
  if(m<.5){
   // Double sidewall ribs, two bands of fine mold hatch and embossed sidewall type.
   float ribs=band(rad-.746,.0014,.0022)+band(rad-.761,.0009,.0017)+band(rad-.906,.0011,.0020)+band(rad-.921,.0014,.0020);
   float knurl=line(ang*353.+rad*19.,.18,.08)*band(rad-.935,.004,.006);
   float u=fract(1.25-ang),v=(rad-.775)/.118;
   float label=0.,shadow=0.;
   if(v>0.&&v<1.){label=texture2D(marking,vec2(u,1.-v)).r;shadow=texture2D(marking,vec2(u-.00045,1.-v+.025)).r;}
   col+=side*(vec3(.022,.025,.026)*ribs+vec3(.023,.026,.032)*knurl+vec3(.095,.104,.116)*label-vec3(.035)*shadow);
   col*=mix(.72,1.,smoothstep(.722,.817,rad));
  }else if(m>7.5){
   float row=floor((t+.255)/.097), phase=ang*62.+t*(row<2.?12.:-11.)+row*.43;
   float sipe=line(phase+.19+.063*sin(t*92.),.019,.025);
   col*=1.-sipe*.33;
  }
 }else if(m<1.5){
  col=vec3(.068,.084,.103)*(.73+.50*NL)+environment(R,1.33)*.41+vec3(.020,.032,.050)*kicker;
 }else if(m<3.5){
  float brush=sin(rad*1562.+lp.z*63.)*.0065;
  float edge=m>2.5?1.:0.; vec3 metal=environment(R,m>2.5?.71:1.04);
  col=vec3(.185,.204,.230)+vec3(.141,.147,.152)*NL+metal*(.77+.15*edge)+vec3(.026,.043,.075)*kicker+brush;
  col*=mix(.80,1.,smoothstep(.18,.48,rad)); 
 }else if(m<4.5){
  float rings=.009*sin(rad*1364.)+.008*sin(rad*497.);
  col=vec3(.165,.175,.184)*(.81+.70*NL)+environment(R,2.3)*.226+vec3(rings);
  if(rad>.333&&rad<.576&&abs(lp.z)>.021){
   float row=floor((rad-.337)/.045);float dc=(fract((rad-.337)/.045)-.5)*.045;
   float dx=(fract(ang*19.+row*.174+sin(row*.8)*.076)-.5)*(6.283*rad/19.);
   float d=length(vec2(dc,dx)),hole=1.-smoothstep(.005,.009,d),lip=band(d-.009,.0008,.0015);
   col=col*(1.-hole*.90)+lip*(.042-.06*step(0.,dx));
  }
 }else if(m<5.5){
  col=vec3(.76,.19,.021)*(.57+.57*NL)+vec3(.19,.044,.011)*sky+environment(R,.86)*(.18+.21*fres);
 }else if(m>8.5){col=vec3(.17,.048,.013)+environment(R,1.2)*.195;}
 else{col=vec3(.034,.043,.057)*(.78+.46*NL)+environment(R,.9)*(.08+.18*fres);}
 // Cook-Torrance microfacet BRDF, with Schlick Fresnel, Smith masking
 // and GGX roughness. All zones share the same calibrated key area light.
 float rough=(m<.5||m>6.5&&m<8.5)?.79:(m>1.5&&m<3.5?.24:m>3.5&&m<4.5?.43:.37);
 float metallic=(m>1.5&&m<4.5)?.89:(m>.5&&m<1.5?.66:.03);
 vec3 light=normalize(vec3(-.46,.74,.58)),H=normalize(light+V);
 float nv=max(.002,dot(N,V)),nl=max(.001,dot(N,light)),nh=max(0.,dot(N,H)),vh=max(0.,dot(V,H));
 float aa=pow(rough,4.),dd=nh*nh*(aa-1.)+1.,D=aa/(PI*dd*dd);
 float gg=(rough+1.)*(rough+1.)/8.,G=nv/(nv*(1.-gg)+gg)*nl/(nl*(1.-gg)+gg);
 vec3 f0=mix(vec3(.045),vec3(.69,.73,.77),metallic),F=f0+(1.-f0)*pow(1.-vh,5.);
 col+=min(vec3(.28),D*G*F/(4.*nv*nl)*nl*.19);
 // Highlight rolloff preserves shape in the glossiest facets.
 col=col/(1.+max(col-.65,0.)*.65);gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
`;
// A mechanical scale keeps the displayed angle attached to the model.
function indicate(stage,fraction){
 const deg=((Math.round(fraction*360)%360)+360)%360;
 if(stage.dataset.wheelDegrees===String(deg))return;
 stage.dataset.wheelDegrees=String(deg);
 for(const label of document.querySelectorAll('[data-wheel-angle]'))label.textContent=String(deg).padStart(3,'0')+'°';
}
// On devices where WebGL is disabled, scrub the same mesh in 32 real studio views.
function turntable(canvas,stage){
 if(stage.dataset.wheelMode==='turntable')return;
 stage.dataset.wheelMode='turntable';document.querySelector('[data-explode]').disabled=false;stage.classList.remove('wheel-ready');
 canvas.tabIndex=0;canvas.style.touchAction='pan-y';
 let ready=false,begun=false,frame=0,last=null,down=null,id=null;
 const poster=stage.querySelector('.wheel-poster'),plate=document.createElement('span'),im=new Image();
 plate.setAttribute('aria-hidden','true');plate.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none;background-repeat:no-repeat;background-size:800% 400%;';
 plate.className='wheel-turntable';canvas.before(plate);
 function paint(){
  const size=Math.min(canvas.clientWidth,canvas.clientHeight);plate.style.width=size+'px';plate.style.height=size+'px';
  stage.dataset.wheelFrame=String(frame);indicate(stage,frame/32);
  if(!ready||frame===0){plate.style.visibility='hidden';if(poster)poster.style.opacity='1';return;}
  plate.style.visibility='visible';if(poster)poster.style.opacity='0';plate.style.backgroundPosition=((frame%8)*100/7)+'% '+(Math.floor(frame/8)*100/3)+'%';
 }
 function load(){if(begun)return;begun=true;im.onload=()=>{ready=true;plate.style.backgroundImage='url("'+im.src+'")';paint()};im.src=new URL('./wheel-turntable.webp',import.meta.url).href;}
 function set(f){if(stage.dataset.exploded==='true'){stage.dataset.exploded='false';if(poster)poster.src=new URL('./wheel-poster.webp',import.meta.url);updateControl(false);}load();frame=((f%32)+32)%32;paint();}
 canvas.addEventListener('keydown',e=>{switch(e.key){case 'ArrowRight':case 'ArrowDown':set(frame+(e.shiftKey?4:1));break;case 'ArrowLeft':case 'ArrowUp':set(frame-(e.shiftKey?4:1));break;case 'Home':set(0);break;default:return;}e.preventDefault()});
 canvas.addEventListener('pointerdown',e=>{if(id!==null||e.button!==0)return;load();id=e.pointerId;down={x:e.clientX,y:e.clientY,f:frame,lock:e.pointerType!=='touch'};if(down.lock)canvas.setPointerCapture(id);});
 canvas.addEventListener('pointermove',e=>{if(id!==e.pointerId||!down)return;const x=e.clientX-down.x,y=e.clientY-down.y;
 if(!down.lock){if(Math.max(Math.abs(x),Math.abs(y))<5)return;if(Math.abs(y)>Math.abs(x)){id=null;down=null;return;}down.lock=true;canvas.setPointerCapture(id);}
 set(down.f+Math.round(x/Math.max(9,Math.min(15,canvas.clientWidth/29))));});
 const stop=e=>{if(id===e.pointerId){id=null;down=null;}};canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',e=>{if(id===e.pointerId&&down)set(down.f);stop(e)});canvas.addEventListener('lostpointercapture',stop);window.addEventListener('pointerup',stop);
 const exp=document.querySelector('[data-explode]');const setParts=flag=>{stage.dataset.exploded=String(!!flag);if(poster)poster.src=new URL(flag?'./wheel-exploded.webp':'./wheel-poster.webp',import.meta.url);frame=0;updateControl(flag);paint();};exp?.addEventListener('click',()=>setParts(stage.dataset.exploded!=='true'));const reset=()=>{setParts(false);set(0)};document.querySelectorAll('[data-wheel-reset]').forEach(x=>x.addEventListener('click',reset));
 if(window.ResizeObserver)new ResizeObserver(paint).observe(canvas);else window.addEventListener('resize',paint);paint();
 if(!navigator.connection?.saveData){if('requestIdleCallback' in window)requestIdleCallback(load,{timeout:1600});else setTimeout(load,700);}
}
async function startWheel(){
 const canvas=document.getElementById('wheel-canvas');if(!canvas)return;const stage=canvas.closest('.wheel-stage')||canvas.parentElement;
 let gl;try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,powerPreference:'low-power',premultipliedAlpha:true});}catch{}if(!gl){turntable(canvas,stage);return;}
 const media=matchMedia('(prefers-reduced-motion: reduce)'),va=[],defaultYaw=-.64,defaultPitch=.17;
 let explode=0,desiredExplode=0,zoom=0,partUniform;let yaw=defaultYaw,pitch=defaultPitch,ty=yaw,tp=pitch,armed=0,visible=true,frame=0,dpr=1,cw=0,ch=0,pointer=null,first=null,reduced=media.matches,tex,velocity=0,previous=0,wake=0;
 canvas.style.touchAction='pan-y';canvas.tabIndex=0;
 const drawLater=()=>{if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(render)};
 function render(now){frame=0;if(document.hidden||!visible||gl.isContextLost()||stage.dataset.wheelMode==='turntable')return;const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
  dpr=Math.min(devicePixelRatio||1,1.8,1280/Math.max(r.width,r.height));cw=Math.round(r.width*dpr);ch=Math.round(r.height*dpr);
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}gl.viewport(0,0,cw,ch);
  const dt=previous?Math.min(.045,(now-previous)/1000):1/60;previous=now;
  if(pointer===null&&!reduced&&Math.abs(velocity)>.018){ty+=velocity*dt;velocity*=Math.exp(-5.4*dt);}else if(pointer===null)velocity=0;
  const a=reduced||!armed?1:1-Math.exp(-19*dt);yaw+=(ty-yaw)*a;pitch+=(tp-pitch)*a;
  explode+=(desiredExplode-explode)*(reduced?1:1-Math.exp(-9*dt));gl.uniform1f(partUniform,explode);const s=(.92+zoom*.032-explode*.36)*Math.min(cw,ch);gl.uniform2f(va[0],yaw-explode*.47+zoom*.085,pitch);gl.uniform2f(va[1],s/cw,s/ch);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,va[2],gl.UNSIGNED_SHORT,0);stage.classList.add('wheel-ready');stage.dataset.wheelMode='webgl';stage.dataset.wheelYaw=yaw.toFixed(3);indicate(stage,(yaw-defaultYaw)/TAU);
  if(Math.abs(explode-desiredExplode)>.001||Math.abs(ty-yaw)+Math.abs(tp-pitch)>.001||Math.abs(velocity)>.018)drawLater();else previous=0;
 }
 try{
  function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
  const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('wheel program');
  // The compressed-size-friendly indexed mesh is pre-baked: no procedural long task on phones.
  const response=await fetch(new URL('./wheel-mesh.bin',import.meta.url));
  if(!response.ok)throw Error('wheel mesh unavailable');const bytes=await response.arrayBuffer();
  const head=new DataView(bytes);if(head.getUint32(0)!==0x54513138)throw Error('wheel mesh header');
  const v=head.getUint32(4,true),count=head.getUint32(8,true),offset=12+v*14;
  if(offset+count*2!==bytes.byteLength||v>65535)throw Error('wheel mesh length');
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Int16Array(bytes,12,v*7),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(bytes,offset,count),gl.STATIC_DRAW);
  for(const [name,size,of,norm] of [['ap',3,0,true],['an',3,6,true],['am',1,12,false]]){const id=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,size,gl.SHORT,norm,14,of);}
  partUniform=gl.getUniformLocation(program,'explosion');va.push(gl.getUniformLocation(program,'angle'),gl.getUniformLocation(program,'fit'),count);
  tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(program,'marking'),0);
  const im=new Image();im.onload=()=>{if(gl.isContextLost())return;gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);drawLater()};im.src=new URL('./wheel-markings.png',import.meta.url);
  document.querySelector('[data-explode]').disabled=false;gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);drawLater();
 }catch{turntable(canvas,stage);return;}
 if(window.ResizeObserver)new ResizeObserver(drawLater).observe(canvas);else window.addEventListener('resize',drawLater);
 if(window.IntersectionObserver)new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)drawLater()}).observe(canvas);
 document.querySelector('[data-explode]')?.addEventListener('click',()=>{desiredExplode=desiredExplode?0:1;stage.dataset.exploded=String(!!desiredExplode);updateControl(desiredExplode);drawLater()});window.addEventListener('scroll',()=>{if(!visible||reduced)return;zoom=Math.min(1,Math.max(0,-stage.getBoundingClientRect().top/Math.max(1,stage.clientHeight)));drawLater()},{passive:true});
 function target(x,y){armed=1;ty=x;tp=Math.max(-.95,Math.min(.95,y));drawLater();}
 function reset(){desiredExplode=0;stage.dataset.exploded='false';updateControl(0);velocity=0;const turns=Math.round((ty-defaultYaw)/TAU);target(defaultYaw+TAU*turns,defaultPitch);}
 canvas.addEventListener('keydown',e=>{if(stage.dataset.wheelMode==='turntable')return;let s=e.shiftKey?.4:.16;velocity=0;switch(e.key){case 'ArrowLeft':target(ty-s,tp);break;case 'ArrowRight':target(ty+s,tp);break;case 'ArrowUp':target(ty,tp-s);break;case 'ArrowDown':target(ty,tp+s);break;case 'Home':reset();break;default:return;}e.preventDefault();});
 canvas.addEventListener('pointerdown',e=>{if(stage.dataset.wheelMode==='turntable'||pointer!==null||e.button!==0)return;pointer=e.pointerId;velocity=0;first={lastX:e.clientX,lastT:e.timeStamp,speed:0,x:e.clientX,y:e.clientY,yaw:ty,pitch:tp,locked:e.pointerType!=='touch'};if(first.locked)canvas.setPointerCapture(pointer);});
 canvas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId||!first)return;let dx=e.clientX-first.x,dy=e.clientY-first.y;
 if(!first.locked){if(Math.max(Math.abs(dx),Math.abs(dy))<5)return;if(Math.abs(dy)>Math.abs(dx)){pointer=null;first=null;return;}first.locked=true;canvas.setPointerCapture(pointer);}
 const dt=Math.max(.008,(e.timeStamp-first.lastT)/1000),v=Math.max(-3.1,Math.min(3.1,(e.clientX-first.lastX)*.008/dt));first.speed=v*.65+first.speed*.35;first.lastX=e.clientX;first.lastT=e.timeStamp;
 target(first.yaw+dx*.008,first.pitch+dy*.005);});
 const end=e=>{if(e.pointerId===pointer){velocity=e.type==='pointerup'&&first?.locked&&!reduced&&e.timeStamp-first.lastT<90?first.speed:0;pointer=null;first=null;drawLater();}};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',e=>{if(pointer===e.pointerId&&first)target(first.yaw,first.pitch);end(e)});canvas.addEventListener('lostpointercapture',end);window.addEventListener('pointerup',end);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stage.classList.remove('wheel-ready');visible=false;turntable(canvas,stage);});
 document.addEventListener('visibilitychange',()=>{previous=0;velocity=0;if(!document.hidden)drawLater()});media.addEventListener?.('change',e=>{reduced=e.matches;if(reduced)velocity=0;drawLater()});document.querySelectorAll('[data-wheel-reset]').forEach(el=>el.addEventListener('click',reset));
}
function updateControl(exploded){const el=document.querySelector('[data-explode]');if(el){el.setAttribute('aria-pressed',String(!!exploded));el.textContent=exploded?'Собрать колесо':'Разобрать колесо';}const info=document.querySelector('[data-view]');if(info)info.textContent=exploded?'Покрышка / диск / тормозной узел':'Сборка в разрезе';}
const run=()=>startWheel();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();

