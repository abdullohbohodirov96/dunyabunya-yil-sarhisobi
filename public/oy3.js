// Jonli 3D oy (NASA LRO / LOLA xaritalari). OyYarat('s') telefon, OyYarat('b') katta ekran
function OyYarat(tur){const cv=document.createElement('canvas'),o={el:cv,tut:0};cv.className='oy3';cv.width=cv.height=tur=='b'?1000:Math.min(520,Math.round(230*Math.min(2,devicePixelRatio||1)));
const g=cv.getContext('webgl2',{alpha:true,antialias:false});if(!g)return null;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`,FS=`#version 300 es
precision highp float;out vec4 o;uniform sampler2D A,X,Y;uniform float R,f,tt;const float PI=3.14159265;
vec3 sph(vec3 d){float u=atan(d.y,d.x)/(2.*PI)+.5,w=.5-asin(clamp(d.z,-1.,1.))/PI;vec2 a=vec2(u,w),b=vec2(fract(u+.5),w);vec2 gx=dFdx(a),gy=dFdy(a),hx=dFdx(b),hy=dFdy(b);if(abs(hx.x)<abs(gx.x))gx=hx;if(abs(hy.x)<abs(gy.x))gy=hy;return vec3(textureGrad(A,a,gx,gy).r,textureGrad(X,a,gx,gy).r,textureGrad(Y,a,gx,gy).r);}
void main(){vec2 p=(gl_FragCoord.xy-R)/(R-1.);float r=length(p),aa=clamp((1.-r)*R+.5,0.,1.);if(aa<=0.){o=vec4(0);return;}if(r>.999)p*=.999/r;
vec3 n=vec3(p,sqrt(1.-dot(p,p)));float c=cos(f),s=sin(f),q=cos(.22),z=sin(.22);mat3 M=mat3(vec3(-s,c,0),vec3(-c*z,-s*z,q),vec3(c*q,s*q,z));
vec3 d=M*n,t=sph(d);vec2 e=t.yz*2.-1.;e=.6*e*abs(e);float cl=max(length(d.xy),.02);vec3 lo=vec3(-d.y,d.x,0)/cl,la=cross(d,lo);
vec3 nn=normalize(n-(e.x*lo+e.y*la)*M*3.8);vec3 L=normalize(mix(vec3(-.7,.42,.42),vec3(-.5,.62,-.42),tt));float a=pow(t.x,1.5)*1.1,mu=max(n.z,.03),m=max(dot(nn,L),0.);
vec3 k=a*(vec3(1.12,1.06,1.)*m*(1.1/(m+mu+.12)+.55)*1.3*smoothstep(-.06,.1,dot(n,L))+vec3(.03,.032,.04)+tt*vec3(.26,.1,.03));
k+=vec3(1.,.45,.1)*pow(1.-n.z,3.5)*(.3+a)*(.35+tt*1.6);k=pow(1.-exp(-k*1.55),vec3(1./2.2));o=vec4(k,1)*aa;}`;
const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)){console.warn(g.getShaderInfoLog(h));return null}g.attachShader(p,h)}g.bindAttribLocation(p,0,'p');g.linkProgram(p);g.useProgram(p);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.viewport(0,0,cv.width,cv.width);
const u=n=>g.getUniformLocation(p,n),uf=u('f'),ut=u('tt');g.uniform1f(u('R'),cv.width/2);['A','X','Y'].forEach((n,i)=>g.uniform1i(u(n),i));
let f=.6,v=0,tt=0,on=0,last=0,x0=null;cv.style.opacity=0;cv.style.transition='opacity .8s';
Promise.all(['a','x','y'].map(k=>fetch('/oy3-'+tur+k+'.webp').then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>createImageBitmap(b)))).then(T=>{T.forEach((b,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,b);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)});on=1;cv.style.opacity=1;cv.dispatchEvent(new Event('tayyor'))}).catch(()=>{});
cv.style.touchAction='none';cv.onpointerdown=e=>{x0=e.clientX;try{cv.setPointerCapture(e.pointerId)}catch{}};cv.onpointermove=e=>{if(x0!=null){const d=(e.clientX-x0)/cv.clientWidth*2.2;f-=d;v=-d*30;x0=e.clientX}};cv.onpointerup=cv.onpointercancel=()=>x0=null;
const tez=matchMedia('(prefers-reduced-motion:reduce)').matches?0:.28;
(function kadr(t){requestAnimationFrame(kadr);if(!on||!cv.isConnected||document.hidden||t-last<30)return;const dt=Math.min(.1,(t-last)/1000);last=t;if(x0==null){v*=Math.exp(-dt*1.6);f-=dt*tez;f+=v*dt}tt+=(o.tut-tt)*Math.min(1,dt*2);g.uniform1f(uf,f);g.uniform1f(ut,tt);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLES,0,3)})(0);return o}
