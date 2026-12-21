/* Visor 3D de escritorio: WebGL nativo, mallas de baja densidad y dibujo bajo demanda.
   Sin texturas externas, dependencias, bucle continuo ni sombras en tiempo real. */
(() => {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const add = (a,b) => a.map((v,i)=>v+b[i]);
  const sub = (a,b) => a.map((v,i)=>v-b[i]);
  const scale = (a,s) => a.map(v=>v*s);
  const dot = (a,b) => a.reduce((s,v,i)=>s+v*b[i],0);
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm = a => scale(a,1/(Math.hypot(...a)||1));
  const light = norm([-0.65,0.95,0.65]);
  const fill = norm([0.85,0.45,-0.5]);
  const rgb = h => [parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
  const colors = new Map();
  function color(s) { if (!colors.has(s)) colors.set(s,rgb(s)); return colors.get(s); }
  class Mesh {
    constructor(){this.data=[];}
    vertex(p,c,n,alpha=1,unlit=false) {
      const l = unlit ? 1 : .53 + .40*Math.max(0,dot(n,light)) + .15*Math.max(0,dot(n,fill));
      this.data.push(...p,...c.map(v=>clamp(v*l,0,1)),alpha);
    }
    tri(a,b,c,hex,normal,unlit=false) {
      const n = normal || norm(cross(sub(b,a),sub(c,a))), col=color(hex);
      for(const p of [a,b,c]) this.vertex(p,col,n,1,unlit);
    }
    quad(a,b,c,d,hex,n,unlit=false){this.tri(a,b,c,hex,n,unlit);this.tri(a,c,d,hex,n,unlit);}
    box(x,y,z,w,h,d,c,rot=0) {
      const co=Math.cos(rot),si=Math.sin(rot);
      const p = (a,b,e) => [x+a*co+e*si,y+b,z-a*si+e*co];
      const l=-w/2,r=w/2,b=-h/2,t=h/2,k=-d/2,f=d/2;
      const faces=[
        [[l,t,k],[l,t,f],[r,t,f],[r,t,k],[0,1,0]],
        [[l,b,f],[l,b,k],[r,b,k],[r,b,f],[0,-1,0]],
        [[l,b,f],[r,b,f],[r,t,f],[l,t,f],[0,0,1]],
        [[r,b,k],[l,b,k],[l,t,k],[r,t,k],[0,0,-1]],
        [[r,b,f],[r,b,k],[r,t,k],[r,t,f],[1,0,0]],
        [[l,b,k],[l,b,f],[l,t,f],[l,t,k],[-1,0,0]]
      ];
      for(const [a,b,c1,d,n] of faces) this.quad(p(...a),p(...b),p(...c1),p(...d),c,[n[0]*co+n[2]*si,n[1],-n[0]*si+n[2]*co]);
    }
    // Prisma de esquinas redondeadas, con bisel y caras superiores suaves.
    rounded(x,y,z,w,h,d,r,c) {
      r=Math.min(r,w/2-.01,d/2-.01);
      const bevel=Math.min(h*.28,r*.48,1);
      const ring=(yy, inset) => {
        const a=w/2-inset,b=d/2-inset,rr=Math.max(.08,r-inset),p=[];
        for(const [cx,cz,start] of [[a-rr,b-rr,0],[-a+rr,b-rr,PI/2],[-a+rr,-b+rr,PI],[a-rr,-b+rr,PI*1.5]])
          for(let j=0;j<=4;j++){const th=start+j*PI/8;p.push([x+cx+rr*Math.cos(th),yy,z+cz+rr*Math.sin(th)]);}
        return p;
      };
      const rings=[ring(y-h/2,bevel),ring(y-h/2+bevel,0),ring(y+h/2-bevel,0),ring(y+h/2,bevel)];
      for(let j=0;j<rings.length-1;j++){
        const a=rings[j],b=rings[j+1];
        for(let i=0;i<a.length;i++){let k=(i+1)%a.length;this.quad(a[i],b[i],b[k],a[k],c);}
      }
      const top=rings[3],bot=rings[0];
      for(let i=0;i<top.length;i++){const k=(i+1)%top.length;this.tri([x,y+h/2,z],top[k],top[i],c,[0,1,0]);this.tri([x,y-h/2,z],bot[i],bot[k],c,[0,-1,0]);}
    }
    rod(a,b,r,c,segments=12,r2=r) {
      const v=norm(sub(b,a)), u=norm(cross(v,Math.abs(v[1])>.9?[1,0,0]:[0,1,0])), w=cross(v,u), col=color(c);
      const at=(p,rad,t)=>add(p,scale(add(scale(u,Math.cos(t)),scale(w,Math.sin(t))),rad));
      const n=t=>norm(add(scale(u,Math.cos(t)),scale(w,Math.sin(t))));
      for(let i=0;i<segments;i++){
        const t=i*TAU/segments,s=(i+1)*TAU/segments,p=at(a,r,t),q=at(a,r,s),j=at(b,r2,t),k=at(b,r2,s),n1=n(t),n2=n(s);
        for(const [pt,nn] of [[p,n1],[q,n2],[j,n1],[q,n2],[k,n2],[j,n1]])this.vertex(pt,col,nn);
        this.tri(a,q,p,c,scale(v,-1));this.tri(b,j,k,c,v);
      }
    }
    oval(x,y,z,rx,ry,rz,c,segments=16,rows=8) {
      const col=color(c);
      const pt=(a,b)=>{const n=[Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)];return [[x+n[0]*rx,y+n[1]*ry,z+n[2]*rz],norm([n[0]/rx,n[1]/ry,n[2]/rz])];};
      for(let j=0;j<rows;j++)for(let i=0;i<segments;i++){
        const a=pt(i*TAU/segments,j*PI/rows),b=pt((i+1)*TAU/segments,j*PI/rows),d=pt(i*TAU/segments,(j+1)*PI/rows),e=pt((i+1)*TAU/segments,(j+1)*PI/rows);
        for(const item of [a,b,d,b,e,d])this.vertex(item[0],col,item[1]);
      }
    }
    shadow(x,y,z,rx,rz,a=.2,c='#42362A') {
      const co=color(c),segments=28;
      for(let i=0;i<segments;i++){
        const t=i*TAU/segments,s=(i+1)*TAU/segments;
        for(let r=0;r<4;r++){
          const r0=r/4,r1=(r+1)/4, p=(rad,ang)=>[x+rx*rad*Math.cos(ang),y,z+rz*rad*Math.sin(ang)];
          const aa=a*(1-r0*r0)**2,bb=a*(1-r1*r1)**2;
          for(const [v,alpha] of [[p(r0,t),aa],[p(r0,s),aa],[p(r1,t),bb],[p(r0,s),aa],[p(r1,s),bb],[p(r1,t),bb]])this.vertex(v,co,[0,1,0],alpha,true);
        }
      }
    }
  }

  function build({gap,desk,kit,coding}) {
    const floor=new Mesh(), shadows=new Mesh(), m=new Mesh(), glow=new Mesh(), wall=new Mesh();
    const W=desk.w,D=desk.d,H=75,cz=D+32, floorW=Math.max(gap,W)+24, floorD=D+76;
    const dark='#343B3C', frame='#3A4140', steel='#9BA6A4', wood='#DDB88D', seat='#285B56', black='#252C30', paper='#F3EEE3';
    floor.rounded(0,-2.5,floorD/2-5,floorW,5,floorD+10,3,'#E7D5B8');
    // Vetado y juntas de tarima, marcas del ancho disponible.
    for(let i=1;i<Math.ceil((floorD+5)/17);i++){
      const z= i*17-6;
      if(z<floorD-1)floor.box(0,.035,z,floorW-4,.07,.17,'#CBB69A');
    }
    for(const x of [-gap/2,gap/2])floor.box(x,.13,(floorD-8)/2,.65,.16,floorD-8,'#25867B');
    // Zócalo de referencia, no oculta ninguna vista al orbitar.
    floor.rounded(0,2,-7,floorW-3,4,3,1,'#C5B19A');
    shadows.shadow(0,.25,D/2,W*.54,D*.62,.25);
    shadows.shadow(0,.26,cz,34,32,.28);
    // Mobiliario real a escala en centímetros.
    if(W===70){
      // Pared de apoyo recortable: visible desde delante, oculta al girar detrás.
      wall.rounded(0,44,-4,W+12,88,7,2,'#E5DCCB');
      wall.box(0,3,-.25,W+9,6,.45,'#C5B19A');
      m.box(0,H-8,1,W-3,12,2.2,frame);
      for(const x of [-W/2+7,W/2-7]){
        m.box(x,H-17,1.5,2.8,30,3,frame);
        m.rod([x,H-30,2],[x,H-4,D*.8],1.3,frame,10);
      }
    } else if(desk.name.includes('elevable')){
      for(const x of [-W/2+9,W/2-9]){
        m.rounded(x,2,D/2,8,4,D-5,2,frame);
        m.box(x,26,D/2,6,48,7,frame);
        m.box(x,59,D/2,4.6,28,5.4,steel);
        m.box(x,H-5,D/2,6,4,D-7,frame);
        shadows.shadow(x,.3,D/2,9,D*.48,.18);
      }
      m.box(0,H-8,D/2,W-17,5,4,frame);
      m.box(W/2-12,H-4,D-.5,10,2.4,4,black);
    } else{
      for(const x of [-W/2+4,W/2-4]){
        for(const z of [4,D-4]){
          m.rounded(x,(H-3)/2,z,4, H-3,4,.5,frame);
          shadows.shadow(x,.3,z,7,7,.28);
        }
        m.box(x,H-8,D/2,3.8,4,D-6,frame);
      }
      m.box(0,H-7,4,W-8,5,3.2,frame);
    }
    m.rounded(0,H-1.6,D/2,W,3.2,D,2,wood);
    // Veta sutil de roble, determinista y barata.
    for(let i=0;i<24;i++){
      const z=1.5+(D-3)*(i+.5)/24, len=W*(.20+((i*37)%77)/100),x=(W-len)*Math.sin(i*8.34)*.42;
      m.box(x,H+.018,z,len,.036,.10,i%4===0?'#CCAA80':'#D7B387');
    }
    const lampBar=kit.lamp.name.includes('Neatfi'), lx=-W/2+6;
    const led='#FFE2A0';
    if(kit.lamp.name.includes('Lendoo'))m.rounded(lx,H+.65,8,11,1.3,11,4,black);
    else m.rounded(lx,H-.9,3.5,6,4.5,7,1,black);
    const lampEnd=[lx+4,H+39,19];
    if(lampBar){
      m.rod([lx,H,4],[lx,H+51,4],1.25,black);
      m.rod([lx,H+51,4],[0,H+51,13],1.15,black);
      m.rounded(0,H+51,13,50,2.8,6,2,black);
      m.box(0,H+49.56,13,48,.09,3.6,led);
      glow.shadow(0,H+.05,22,Math.min(W*.46,34),Math.min(D*.37,22),.22,'#FFC064');
    }else{
      const a=[lx,H+22,5],b=[lx-1,H+42,7];
      m.rod([lx,H,5],a,1.1,black);
      m.rod(a,b,1.05,black);
      m.rod(b,lampEnd,1.05,black);
      for(const p of [a,b])m.oval(...p,1.8,1.8,1.8,steel,10,6);
      if(kit.lamp.name.includes('SKYLEO')){
        m.rounded(lx+8,H+39,19,23,2.6,4,1.6,black);
        m.box(lx+8,H+37.66,19,21,.08,2.8,led);
      }else{
        m.rod([lx+4,H+35,19],[lx+4,H+42,19],5.3,black,20,2.7);
        m.rod([lx+4,H+34.94,19],[lx+4,H+35.02,19],4.7,led,20);
      }
      glow.shadow(lx+10,H+.05,19,Math.min(W*.3,23),Math.min(D*.37,19),.25,'#FFC064');
    }
    function display(x,y,z,w,h,body) {
      m.box(x,y,z,w,h,1.8,body);
      const a=x-w/2+1,b=y+h/2-1,sw=w-2,sh=h-2,front=z+.92;
      const rect=(x0,y0,ww,hh,col)=>m.quad([x0,y0,front+.02],[x0+ww,y0,front+.02],[x0+ww,y0+hh,front+.02],[x0,y0+hh,front+.02],col,[0,0,1],true);
      m.quad([a,b-sh,front],[a+sw,b-sh,front],[a+sw,b,front],[a,b,front],coding?'#202B38':'#F7F1E8',[0,0,1],true);
      // Secciones gráficas legibles sin cargar imágenes ni tipografía.
      rect(a,b-sh*.11,sw,sh*.11,coding?'#354657':'#DCCFBB');
      if(coding){
        rect(a,b-sh,sw*.18,sh*.89,'#293948');
        for(let i=0;i<10;i++){
          const indent=[0,1,2,2,1,0,1,2,1,0][i]*sw*.035;
          rect(a+sw*.23+indent,b-sh*(.18+i*.072),sw*(.23+(i*3%5)*.064),sh*.025,['#7EE0C6','#F3C878','#A0BAFB','#D9A6D8'][i%4]);
        }
      } else {
        rect(a+sw*.08,b-sh*.25,sw*.34,sh*.06,'#2E4A47');
        rect(a+sw*.08,b-sh*.34,sw*.23,sh*.028,'#BD733F');
        for(let i=0;i<7;i++)rect(a+sw*.08,b-sh*(.42+.065*i),sw*(.32-(i%3)*.035),sh*.023,'#AAAEA8');
        rect(a+sw*.51,b-sh*.83,sw*.40,sh*.61,'#E0EAE3');
        for(let i=0;i<4;i++){const hh=[.24,.39,.46,.31][i]*sh;rect(a+sw*(.56+.08*i),b-sh*.78,sw*.048,hh,'#669F92');}
      }
    }
    if(kit.screen.type==='monitor'){
      const mw=kit.screen.size,mh=mw*.57,zm=9;
      m.rounded(0,H+.7,zm+3,23,1.4,15,3,black);
      m.box(0,H+8,zm,4,15,3.5,black);
      display(0,H+13+mh/2,zm,mw,mh,black);
    }else{
      const z=5;
      for(const x of [-11,11]){
        m.rod([x,H,z+17],[x,H+10,z+3],1.1,steel);
        m.rod([x,H,z+2],[x,H+10,z+3],1,steel);
      }
      m.rounded(0,H+10,z+10,32,1.7,21,1.7,'#C1C9C8');
      m.box(0,H+10.94,z+10,28,.15,9.7,black);
      m.rounded(0,H+10.99,z+17,10,.1,4,1,'#A9B2B4');
      display(0,H+20,z,32,19,'#AEBAB9');
    }
    // Periféricos, teclado y ratón; teclas agrupadas en una sola malla.
    const kw=kit.mech?36:43, kx=-5, kz=D-7.5, keys=kit.mech?'#68787A':'#D9DFDA';
    m.rounded(kx,H+.85,kz,kw,1.7,12,1.6,kit.mech?black:'#BFCAC5');
    for(let row=0;row<5;row++){
      const cols=15, step=(kw-2)/cols;
      for(let i=0;i<cols;i++){
        if(row===4&&i>=4&&i<=9)continue;
        m.box(kx-kw/2+1+step*(i+.5),H+1.94,kz-5+row*2.12,step-.25,.48,1.72,keys);
      }
    }
    m.box(kx-kw/2+1+(kw-2)/15*7,H+1.94,kz+3.48,(kw-2)/15*6-.25,.48,1.72,keys);
    const mx=kx+kw/2+8;
    m.rounded(mx,H+.18,kz,11,.36,16,2,'#75918C');
    m.oval(mx,H+1.2,kz,3.2,2.1,5,kit.mech?black:'#D9DFDA');
    m.box(mx,H+3.18,kz-1.3,.5,.18,2.1,black);
    // Libros, maceta y taza proporcionados al espacio libre.
    if(W>=100){
      const bx=-W/2+10;
      m.rounded(bx,H+1.05,D-13,15,2.1,19,1,'#A65D37');
      m.box(bx,H+1.05,D-13,14,1.3,18,paper);
      m.rounded(bx,H+2.9,D-13,13,1.6,16,.7,'#497D72');
    }
    if(W>=100){
      const px=W/2-10,pz=10;
      m.rod([px,H,pz],[px,H+6,pz],4,'#C58260',16,5.2);
      m.rod([px,H+6.01,pz],[px,H+6.08,pz],4.5,'#625443',16);
      for(let i=0;i<6;i++){
        const a=i*TAU/6, v=[px+3.4*Math.cos(a),H+10+(i%3),pz+3.4*Math.sin(a)];
        m.rod([px,H+6,pz],v,.35,'#386D51',6);
        m.oval(...v,2.1,3,1.9,i%2?'#4D916B':'#6CAA71',10,5);
      }
    }
    // Silla ergonómica: base radial con ruedas, pistón, asiento, respaldo y brazos.
    const tier=kit.chair.name.includes('Hbada')?800:kit.chair.name.includes('041')?500:300;
    for(let i=0;i<5;i++){
      const a=i*TAU/5,x=25*Math.sin(a),z=cz+25*Math.cos(a);
      m.rod([0,8,cz],[x,5,z],2.2,frame,10,1.8);
      m.rod([x-2,3.1,z],[x+2,3.1,z],3.1,black,12);
      shadows.shadow(x,.32,z,5,5,.23);
    }
    m.rod([0,6,cz],[0,30,cz],3.2,black);
    m.rod([0,28,cz],[0,44,cz],2.1,steel);
    m.rounded(0,45,cz,46,7,42,8,black);
    m.rounded(0,49,cz,45,4.5,40,9,seat);
    // Estructura trasera y respaldo curvo mediante elipsoides de baja resolución.
    m.rod([0,45,cz+16],[0,75,cz+21],2.5,frame);
    m.oval(0,76,cz+20,24,29,4.4,frame,20,12);
    m.oval(0,77,cz+17.6,21.8,26.8,3.8,tier===300?'#3C605B':seat,20,12);
    // Trama de malla sobre la superficie curvada, sin segmentos flotantes.
    for(let i=0;i<8;i++){
      const y=58+i*4.9, ratio=(y-77)/26.8, w=19.5*Math.sqrt(Math.max(0,1-ratio*ratio));
      const points=[];
      for(let j=0;j<=8;j++){
        const x=-w+2*w*j/8;
        const z=cz+17.6-3.8*Math.sqrt(Math.max(0,1-(x/21.8)**2-ratio**2))-.06;
        points.push([x,y,z]);
      }
      for(let j=1;j<points.length;j++)m.rod(points[j-1],points[j],.12,'#3A7069',5);
    }
    for(const x of [-24,24]){
      m.rod([x*.84,48,cz+5],[x,63,cz+5],1.7,frame,10);
      m.rounded(x,64,cz+1,5.5,3.2,24,2.2,black);
    }
    if(tier>=500){
      m.rod([0,99,cz+20],[0,109,cz+21],1.4,frame);
      m.oval(0,110,cz+18,15,6.6,4.6,seat,16,8);
    }
    if(tier===800){
      m.rounded(0,64,cz+13.2,30,6,5.8,2,black);
      m.rounded(0,42,cz-13,34,2,12,2,frame);
    }
    return { floor: new Float32Array(floor.data), wall: new Float32Array(wall.data), shadows: new Float32Array(shadows.data), furniture: new Float32Array(m.data), glow: new Float32Array(glow.data), gap, D, radius: Math.hypot(floorW/2, floorD/2+5, 58), center: [0,49,(D+64)/2] };
  }

  function perspective(fov,aspect,near,far){
    const t=1/Math.tan(fov/2);
    return [t/aspect,0,0,0,0,t,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0];
  }
  function lookAt(eye,target){
    const z=norm(sub(eye,target)), x=norm(cross([0,1,0],z)), y=cross(z,x);
    return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1];
  }
  function multiply(a,b){
    const out=new Float32Array(16);
    for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let i=0;i<4;i++)out[c*4+r]+=a[i*4+r]*b[c*4+i];
    return out;
  }
  function renderer(canvas) {
    const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'low-power',preserveDrawingBuffer:false});
    if(!gl)throw new Error('WebGL no disponible');
    const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;};
    const vs=shader(gl.VERTEX_SHADER,'attribute vec3 p; attribute vec4 c; uniform mat4 m; varying vec4 v; void main(){gl_Position=m*vec4(p,1.);v=c;}');
    const fs=shader(gl.FRAGMENT_SHADER,'precision mediump float; varying vec4 v; void main(){gl_FragColor=v;}');
    const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    gl.deleteShader(vs);gl.deleteShader(fs);gl.useProgram(program);
    const p=gl.getAttribLocation(program,'p'),c=gl.getAttribLocation(program,'c'),mat=gl.getUniformLocation(program,'m');
    const order=['floor','wall','shadows','furniture','glow'],buffers=order.map(()=>gl.createBuffer()),counts=[];
    let scene;
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enableVertexAttribArray(p);gl.enableVertexAttribArray(c);
    function upload(data){
      scene=data;
      order.forEach((key,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,buffers[i]);gl.bufferData(gl.ARRAY_BUFFER,data[key],gl.STATIC_DRAW);counts[i]=data[key].length/7;});
    }
    function draw(cam){
      if(!scene||gl.isContextLost())return;
      const aspect=canvas.width/canvas.height, fov=40*PI/180, distance=scene.radius/Math.sin(fov/2)*1.04 / Math.min(1,aspect)*cam.zoom;
      const eye=add(scene.center,[distance*Math.sin(cam.az)*Math.cos(cam.el),distance*Math.sin(cam.el),distance*Math.cos(cam.az)*Math.cos(cam.el)]);
      gl.viewport(0,0,canvas.width,canvas.height); gl.clearColor(.947,.932,.906,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(mat,false,multiply(perspective(fov,aspect,2,1800),lookAt(eye,scene.center)));
      for(let i=0;i<buffers.length;i++){
        if(order[i]==='wall'&&Math.cos(cam.az)<.12)continue;
        const transparent=order[i]==='shadows'||order[i]==='glow';
        if(transparent){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}
        else{gl.disable(gl.BLEND);gl.depthMask(true);}
        gl.bindBuffer(gl.ARRAY_BUFFER,buffers[i]);gl.vertexAttribPointer(p,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(c,4,gl.FLOAT,false,28,12);gl.drawArrays(gl.TRIANGLES,0,counts[i]);
      }
      gl.depthMask(true);gl.disable(gl.BLEND);
    }
    return { upload,draw,dispose(){buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext();} };
  }

  const defaultCamera=()=>({az:1.04,el:.53,zoom:1});
  function create(canvas,controls,onFailure){
    let r, scene, pending=null, lastKey='', raf=0, dirty=false, visible=true, cam=defaultCamera(), lost=false;
    const schedule=()=>{if(!raf&&visible&&!lost)raf=requestAnimationFrame(render);};
    function render(){
      raf=0;
      if(!visible||lost)return;
      const rect=canvas.getBoundingClientRect();
      if(rect.width<1||rect.height<1)return;
      const dpr=Math.min(window.devicePixelRatio||1,1.5,960/Math.max(rect.width,rect.height));
      const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      if(pending){scene=build(pending);pending=null;dirty=true;}
      if(dirty&&scene){r.upload(scene);dirty=false;}
      r.draw(cam);
    }
    try{r=renderer(canvas);}catch(e){return null;}
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cancelAnimationFrame(raf);raf=0;onFailure?.();});
    canvas.addEventListener('webglcontextrestored',()=>{try{r=renderer(canvas);lost=false;dirty=true;schedule();}catch(e){onFailure?.();}});
    if('ResizeObserver'in window)new ResizeObserver(schedule).observe(canvas);else window.addEventListener('resize',schedule);
    const change=(da,de,dz=1)=>{cam.az=(cam.az+da)%TAU;cam.el=clamp(cam.el+de,.12,1.39);cam.zoom=clamp(cam.zoom*dz,.56,1.8);schedule();};
    const pointers=new Map();
    const dist=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
    canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.classList.add('is-dragging');});
    canvas.addEventListener('pointermove',e=>{
      const old=pointers.get(e.pointerId);if(!old)return;
      const before=pointers.size===2?dist():0;
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pointers.size===2){const after=dist();if(before>0&&after>0)change(0,0,before/after);}
      else if(pointers.size===1)change((old.x-e.clientX)*.009,(e.clientY-old.y)*.007);
    });
    const up=e=>{pointers.delete(e.pointerId);if(!pointers.size)canvas.classList.remove('is-dragging');};
    for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,up);
    // La rueda solo amplía si el usuario ha enfocado el visor: evita atrapar el scroll de la página.
    canvas.addEventListener('wheel',e=>{if(document.activeElement!==canvas&&!e.ctrlKey)return;e.preventDefault();change(0,0,Math.exp(clamp(e.deltaY,-150,150)*.002));},{passive:false});
    const reset=()=>{cam=defaultCamera();schedule();};
    canvas.addEventListener('keydown',e=>{
      const acts={ArrowLeft:()=>change(-.17,0),ArrowRight:()=>change(.17,0),ArrowUp:()=>change(0,.13),ArrowDown:()=>change(0,-.13),'+':()=>change(0,0,.86),'=':()=>change(0,0,.86),'-':()=>change(0,0,1.16),Home:reset};
      if(acts[e.key]){e.preventDefault();acts[e.key]();}
    });
    controls?.addEventListener('click',e=>{
      const b=e.target.closest('button[data-camera]');if(!b)return;
      ({left:()=>change(-.25,0),right:()=>change(.25,0),in:()=>change(0,0,.85),out:()=>change(0,0,1.18),reset})[b.dataset.camera]?.();
    });
    return { update(data){const key=JSON.stringify(data);if(key!==lastKey){lastKey=key;pending=data;}schedule();},show(v){visible=v;if(v)schedule();else if(raf){cancelAnimationFrame(raf);raf=0;}},ready(){return !lost;} };
  }

  // Miniaturas en 3D: se reutiliza el mismo contexto y se copia cada fotograma
  // a un canvas 2D. No quedan cuatro contextos WebGL activos ni animaciones.
  function thumbnails(cards){
    if(!cards.length)return false;
    const temp=document.createElement('canvas');temp.width=480;temp.height=400;
    let r;try{r=renderer(temp);}catch(e){return false;}
    try{
      for(const {canvas,data} of cards){
        const ctx=canvas.getContext('2d');canvas.width=480;canvas.height=400;
        r.upload(build(data));r.draw(defaultCamera());ctx.drawImage(temp,0,0);
      }
      return true;
    }finally{r.dispose();}
  }
  window.Desk3D={create,thumbnails};
})();
