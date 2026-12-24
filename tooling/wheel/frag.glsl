precision highp float; varying vec3 p,n,lp;varying float m;uniform sampler2D marking;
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
