'use strict'
function initCity(){
const $=s=>document.querySelector(s)
const T=THREE, scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,400)
const renderer=new T.WebGLRenderer({antialias:true}), canvas=renderer.domElement
document.body.prepend(canvas)
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
const sky=new T.HemisphereLight(0xb4caff,0x877790,1.18),sun=new T.DirectionalLight(0xffe0bb,1.32),rim=new T.DirectionalLight(0x93baff,1.45)
sun.position.set(-35,55,26);rim.position.set(10,20,-35);scene.add(sky,sun,rim)
const tram=new T.Group(), movingLight=new T.Group(),snow=new T.Group();tram.add(movingLight)
const street=new T.Group(),metro=new T.Group(),lights=new T.Group()
scene.add(street,metro);street.add(lights,tram,snow)
let group=metro,seed=187
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const PI=Math.PI, cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,16),ball=new T.DodecahedronGeometry(.5),cone=new T.ConeGeometry(.5,1,12)
const batches=new Map(),tmp=new T.Object3D(),lit=new T.MeshLambertMaterial(),bulb=new T.MeshBasicMaterial()
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true
sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-38,right:38,bottom:-38,top:38,near:1,far:140})
sun.shadow.normalBias=.045
sun.shadow.bias=-.00015
renderer.shadowMap.autoUpdate=false
const dusk={value:1},neon={value:0}
// Evaluate light falloff in world space so lamps also illuminate nearby people and trees.
lit.onBeforeCompile=shader=>{
 shader.uniforms.dusk=dusk;shader.uniforms.neon=neon
 shader.vertexShader='varying vec3 world;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 #include <project_vertex>
 world=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`)
 shader.fragmentShader=`
 varying vec3 world;
 uniform float dusk;uniform float neon;
 float hash2(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 float source(vec3 ray,vec3 n){
   float r=dot(ray,ray);
   return max(dot(n,normalize(ray)),.08)*max(0.,1.-r/110.)/(2.+r);
 }
 `+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 p=world;
 vec3 n=inverseTransformDirection(normal,viewMatrix);
 float grain=hash2(floor(p.xz*38.+p.y*19.));
 outgoingLight*=.88+.19*grain;
 if(p.y>=0.){
   float lx=p.x<-17.5?-24.:p.x< -5.?-11.:p.x<7.5?1.:p.x<19.5?14.:25.;
   vec3 lamp=vec3(lx,5.,p.z<4.?-3.63:11.86);
   float intensity=source(lamp-p,n)*39.;
   vec3 shop=vec3(p.x,2.25,-6.25);
   intensity+=source(shop-p,n)*7.;
   if(p.z< -5.5 && p.y>3.8){
     vec3 wallLight=vec3(floor(p.x/5.)*5.+2.5,4.45,-5.7);
     intensity+=source(wallLight-p,n)*5.;
   }
   if(p.y<.14 && p.y>.045 && n.y>.98){
     bool road=p.z> -3. && p.z<11.;
     vec2 uv=p.xz*(road?vec2(2.4,3.8):vec2(1.1,1.8));
     uv.x+=.5*mod(floor(uv.y),2.);
     vec2 seam=abs(fract(uv)-.5);
     outgoingLight*=.83+.33*hash2(floor(uv))-.29*smoothstep(.43,.5,max(seam.x,seam.y));
     if(road){
       vec2 dir=normalize(cameraPosition.xz+vec2(.001));
       vec2 q=p.xz-lamp.xz;
       float ripple=hash2(vec2(floor(dot(q,dir)*12.),floor(dot(q,vec2(dir.y,-dir.x))*3.)));
       float across=dot(q,vec2(dir.y,-dir.x))+(ripple-.5)*1.6;
       float trail=exp(-abs(across)*1.55-length(q)*.19);
       outgoingLight+=dusk*vec3(1.,.39,.085)*trail*(.08+ripple*ripple*.64);
     }
   }
   outgoingLight+=dusk*diffuseColor.rgb*mix(vec3(1.,.41,.095),vec3(.62,.17,1.85),neon)*intensity;
 }else{
   outgoingLight+=diffuseColor.rgb*vec3(.24,.23,.22)*exp(-abs(p.y+2.)*.38);
 }
 #include <opaque_fragment>`)
}
function shape(g,x,y,z,w,h,d,c,a=0,rx=0,rz=0){
 let mat=typeof c==='string'&&c[0]==='!'?bulb:lit
 let key=[group.id,g.id,mat.id].join('/')
 if(!batches.has(key))batches.set(key,{group,g,mat,items:[]})
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,a,rz,'YXZ');tmp.updateMatrix()
 batches.get(key).items.push([tmp.matrix.clone(),new T.Color(mat===bulb?c.slice(1):c)])
}
const b=(...p)=>shape(cube,...p),round=(x,y,z,w,h,c)=>shape(cyl,x,y,z,w,h,w,c)
const ink=0x202637,steel=0x56657a,cream=0xf6dfb7,red=0xcd3026,gold='!#ffc365',white='!#fff1c6',glass=0x193549
function paint(w,h,fn){let cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'));let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t}
function sign(text,x,y,z,w,h,color='#192738',a=0){
 const tex=paint(512,96,q=>{q.fillStyle=color;q.fillRect(0,0,512,96);q.fillStyle='#fff1ce';q.font='bold 63px Arial';q.textAlign='center';q.fillText(text,256,70,470)})
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);m.rotation.y=a;group.add(m)
}
const fade=paint(128,128,q=>{let f=q.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'white');f.addColorStop(.35,'#ffffff66');f.addColorStop(1,'#fff0');q.fillStyle=f;q.fillRect(0,0,128,128)})
function glow(x,y,z,size,alpha=.38,parent=lights,color=0xff8829){
 if(group===tram)parent=movingLight
 let s=new T.Sprite(new T.SpriteMaterial({map:fade,color,opacity:alpha,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.position.set(x,y,z);s.scale.setScalar(size);parent.add(s)
}
function pool(x,y,z,w,d,shadow=false){
 let p=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:fade,color:shadow?0x070920:0xff8d32,transparent:true,depthWrite:false,opacity:shadow?.8:.29,blending:shadow?T.NormalBlending:T.AdditiveBlending}))
 p.position.set(x,y,z);p.rotation.x=-PI/2;(shadow?group:lights).add(p)
}
// Station shell, platform, track bed
b(0,-7,0,60,1,40,ink);b(0,-6.46,0,59.9,.12,39.9,steel)
b(0,-3.45,-19.6,60,6,.8,ink);b(-29.6,-3.45,0,.8,6,40,ink)
b(0,-3.45,5,59.7,6,.45,0x347580)
b(0,-5.99,-4.2,60,1,31.5,0x798797)
for(let x=-29;x<30;x+=2){
 b(x,-3.25,5.25,1.96,4.6,.08,0x8eafae)
 b(x,-6.32,15,.32,.18,6,0x39404a)
}
for(let z of [14,16])b(0,-6.16,z,60,.16,.16,steel)
b(0,-3.1,5.32,60,.62,.1,0x176778)
b(0,-5.46,11,60,.09,.32,gold)
for(let x=-27;x<=27;x+=6){
 b(x,-3,8,.65,5.4,.65,0x466778);b(x,-3,8,.69,.6,.69,0x09a9ac)
 b(x,-.97,10,4.8,.14,.32,white);glow(x,-1.1,10,4,.36,metro,0x75eeff)
 if(x%3===0) b(x,-1.1,17,4.2,.12,.18,white)
}
for(let x of [-20,-8,4,16,26])sign('AMBER CITY',x,-3,5.4,4,.8,'#096376')
for(let z=-17;z<6;z+=5){
 b(26,-3.1,z,.8,5.7,.8,0x518690);b(26,-3.6,z,.82,.52,.82,cream)
 b(29.5,-1.65,z,.28,.15,4,white);glow(29.5,-1.75,z,5,.68,metro,0x76edff)
 b(29.5,-1.25,z,.12,.74,.12,steel)
 b(28,-5.455,z,.15,.06,5,gold)
}
for(let x=-25;x<20;x+=6){
 for(let z of [-15,-6,2]){
 b(x,-3.1,z,.78,5.5,.78,0x426979)
 b(x,-3.45,z,.8,.6,.8,cream)
 b(x,-.97,z,4.5,.16,.24,white)
 }
 b(x,-5.44,-10,6,.08,.24,gold)
}
b(21,-3,-7,.4,6,24,0x326070);sign('AMBER CITY',21.25,-3,-6,5,1,'#096376',PI/2)
for(let j=0;j<16;j++)b(23,-5.42+j*.27,3-j*.55,3.3,.2+j*.27,.55,steel)
for(let x of [-21,-6.6,7.8]){
 b(x,-4,15,14,3.45,3.6,0xbec9cb);b(x,-3.65,15,14.04,1.6,3.64,ink)
 b(x,-4.71,15,14.08,.35,3.68,red);b(x,-2.18,15,13.4,.25,3.3,steel)
 for(let i=-6;i<=6;i+=1.5){
 let door=Math.abs(i)==4.5
 if(door)b(x+i,-4.04,16.84,1.4,3.12,.13,0x70869b)
 b(x+i,-3.65,16.93,1.24,1.04,.08,i%3?white:gold)
 if(door)b(x+i,-4.1,17,.09,3,.08,ink)
 }
 for(let dx of [-5,5])shape(cyl,x+dx,-5.72,16,1,.7,1,ink,0,PI/2)
}
for(let z of [14,16])b(14.9,-4.8,z,.12,.28,.34,white)
group=street
b(0,-.47,0,60,.9,40,0x343747);b(0,-.12,0,60,.24,40,0x889098)
b(0,.01,4,60,.12,14,0x363c4b)
for(let z of [-3.2,11.2])for(let x=-29.5;x<30;x++)b(x,.13,z,.96,.26,.4,0xb4ada4)
for(let x=-29;x<30;x+=2.5)b(x,.08,6,1.4,.02,.13,cream)
for(let z of [1,3])b(0,.09,z,60,.04,.14,0xa1a6af)
for(let x of [-22,19])for(let z=-2.3;z<11;z+=1.1)b(x,.105,z,2.9,.03,.58,0xd9d4bd)
for(let z of [-11.5,15.6])b(0,.06,z,60,.12,z<0?16.6:8.8,0x92909a)

// Buildings
function building(x,w,f,c,name,awning,roof){
 const z=-6.4-rand()*1.3,d=z+19.6,h=f*3.15+1,trim=0xd7c5ad
 pool(x,.13,z,w*1.8,6,true)
 b(x,h/2,z-d/2,w,h,d,c)
 for(let y of [4.1,h-.45,h])b(x,y,z-d/2,w+.32,.26,d+.65,trim)
 b(x,h+.18,z-d/2,w,.23,d,0x414355)
 group=snow
 if(roof){for(let s of [-1,1])b(x,h+1.39,z-d/2+s*d/4,w+.35,.16,d*.54,0xf3f9ff,0,s*.3)}else b(x,h+.4,z-d/2,w,.1,d,0xe3f4ff)
 group=street
 if(roof){
 for(let s of [-1,1])b(x,h+1.16,z-d/2+s*d/4,w+.28,.36,d*.54,roof,0,s*.3)
 for(let i=0;i<34;i++)for(let side of [-1,1])
   b(x-w/2+(i+.5)*w/34,h+1.33,z-d/2+side*d/4,.105,.115,d*.54,rand()<.5?0xa85230:roof,0,side*.3)
 for(let i=0;i<10;i++)b(x,h+.32+i*.186,z-d/2,w,.19,d*(1-i*.1),c)
 b(x,h+2.15,z-d/2,w+.3,.35,.36,ink)
 }else{
 for(let s of [-1,1]){
 b(x+s*w/2,h+.51,z-d/2,.23,.7,d,trim)
 b(x,h+.51,z-d/2+s*d/2,w,.7,.23,trim)}
 for(let i=0;i<3;i++){b(x-w*.32+2*i,h+.7,z-7,1.7,.96,2,steel);round(x-w*.32+2*i,h+1.2,z-7,1,.12,ink)}
 }
 for(let i of [-1,1]){
 b(x+i*w*.32,h+1.6,z-d*.63,1.1,3,1.2,c);b(x+i*w*.32,h+3.1,z-d*.63,1.3,.25,1.4,trim)
 for(let y=4.6;y<h-.45;y+=.74)b(x+i*(w/2-.28),y,z,.55,.61,.28,trim)
 }
 for(let y=7.22;y<h-1;y+=3.15){
   b(x,y,z-d/2,w+.14,.13,d+.25,trim)
   b(x,y-.14,z-d/2,w+.09,.12,d+.18,0x604635)
 }
 for(let X of [x-w*.43,x+w*.43]){
   round(X,h/2,z+.24,.13,h,0x644735)
   round(X,h+.18,z+.24,.3,.27,0x644735)
 }
 function windowBay(X,y,Z,a,bal){
 let on=rand()>.19,col=on?['!#ffa74f','!#ffc074','!#ffda92'][Math.floor(rand()*3)]:glass
 function box(dx,dy,dz,W,H,D,C){b(X+dx*Math.cos(a)+dz*Math.sin(a),y+dy,Z+dz*Math.cos(a)-dx*Math.sin(a),W,H,D,C,a)}
 box(0,0,.06,1.63,2.38,.18,trim);box(0,0,.17,1.34,2.12,.09,ink)
 box(0,0,.23,1.14,1.92,.05,col);box(0,0,.28,.075,2,.07,ink);box(0,.46,.28,1.24,.08,.07,ink)
 box(0,-1.15,.24,1.9,.16,.58,trim);box(0,1.2,.15,1.84,.17,.42,trim)
 if(on){
   let curtain=.08+rand()*.25
   for(let side of [-1,1])box(side*(.56-curtain/2),0,.259,curtain,1.9,.008,rand()>.45?'!#cb7336':'!#ae5428')
   if(rand()<.45)box(0,.76,.266,1.16,.38,.015,0x83412a)
   if(rand()<.28){
     box(-.22,-.69,.27,.24,.49,.02,0x483122)
     box(-.22,-.36,.27,.44,.23,.02,white)
   }
 }
 if(on)glow(X+Math.sin(a)*.37,y,Z+Math.cos(a)*.37,4.6,.32)
 if(bal){
 if(rand()<.7){
   box(0,-.68,1.26,1.62,.32,.32,0xac512f)
   for(let k=-4;k<=4;k++){
     box(k*.18,-.48,1.26,.22,.22+rand()*.32,.34,0x45713a)
     box(k*.18,-.31+rand()*.1,1.3,.14,.13,.13,k%2?0xff7350:0xffc4aa)
   }
 }
 box(0,-1.18,.55,2.44,.18,1.29,trim);box(0,-.28,1.14,2.4,.08,.09,ink)
 for(let i=-5;i<=5;i++)box(i*.23,-.73,1.14,.05,.9,.05,ink)
 for(let i of [-1,1])box(i*1.16,-.28,.61,.08,.08,1.12,ink)
 }}
 let n=Math.round(w/2.85)
 for(let i=1;i<f;i++){
 for(let k=0;k<n;k++)windowBay(x+w*((k+.5)/n-.5),2.44+i*3.15,z,0,(i%2===1&&k>0&&k<n-1))
 for(let k=0;k<4;k++)windowBay(x+w/2,2.44+i*3.15,z-1.65-2.88*k,PI/2,k===1)
 }
 b(x,1.94,z+.1,w-.5,3.8,.28,ink)
 for(let i=0;i<n*2;i++){
   let X=x+(w-.74)*((i+.5)/(2*n)-.5),width=(w-.74)/(2*n)-.13
   b(X,1.55,z+.28,width,2.49,.1,i%3?'!#f59842':'!#ffd484')
   b(X,2.3,z+.35,width,.08,.055,ink)
   b(X,.7,z+.35,width,.8,.09,0x552f21)
   if(i%2){
     b(X,2.15,z+.36,.04,.56,.07,ink)
     shape(cone,X,1.93,z+.42,.53,.31,.4,0x773e20)
     round(X,1.78,z+.42,.29,.14,white);glow(X,1.8,z+.55,2,.6)
   }else for(let j=0;j<5;j++){
     let h=.2+rand()*.51
     b(X+(j-2)*.19,1.1+h/2,z+.4,.15,h,.18,[0x5a442f,0xb64728,0x375442][j%3])
   }
 }
 for(let side of [-1,1]){
   let X=x+side*(w/2-.42)
   round(X,2,z+.35,.37,3.92,trim)
   round(X,3.88,z+.35,.55,.23,cream)
   round(X,.45,z+.35,.54,.65,steel)
 }
 sign(name,x,3.64,z+.38,w-1.4,.84,awning===0x963323?"#50291e":"#243129")
 for(let i=0;i<16;i++){
 let X=x-w/2+w*(i+.5)/16,C=i%2?awning:cream
 b(X,2.98,z+.93,w/16,.16,1.54,C,0,.28);b(X,2.64,z+1.65,w/16,.29,.12,C)}
 pool(x,.145,z+1.65,w*1.4,6)
}
building(-24,11.6,4,0xb87552,'KAHVE',0x8f2926,0x903e31)
building(-12,11.6,6,0x637583,'PALAS',0x274b46,0)
building(-.4,10.8,5,0xd5aa7e,'KİTAP',0x963323,0x844333)
building(10.4,10,3,0x975452,'FIRIN',0x2b6861,0x53455a)
building(23,13,5,0x9f9e90,'LOKANTA',0x963323,0)
function tree(x,z,s){
 pool(x,.15,z,7*s,6*s,true);round(x,1.8*s,z,.42*s,3.6*s,0x4c3026)
 for(let j=0;j<5;j++){
   let a=j*2.4
   shape(cyl,x+Math.cos(a)*.54*s,3*s,z-Math.sin(a)*.54*s,.17*s,2.6*s,.17*s,0x523622,a,0,-.6)
 }
 for(let i=0;i<86;i++){
 let a=i*2.4,r=Math.sqrt(rand())*1.85*s,t=(.5+rand()*.98)*s
 shape(ball,x+r*Math.cos(a),(4.6+rand()*1.45)*s-r*.65,z+r*Math.sin(a),t,t*1.22,t,[0x567336,0x778439,0xa5782a,0x395931][i%4],a)}
}
for(let x of [-26,-15,12,26]){
 b(x,.25,15.7,7,.38,5.6,0xc0b5a1);b(x,.47,15.7,6.6,.14,5.2,0x365942)
 tree(x,15.6,.81+rand()*.32)
 for(let i=0;i<14;i++)shape(ball,x-3+i*.46,.73,18,.82,.84,.92,0x578053)
}
for(let x of [-28,-18,5,16,29])tree(x,-4.6,.84)
group=snow
for(let x of [-26,-15,12,26])b(x,.58,15.7,6.64,.14,5.23,0xf1f6ff)
for(let x of [-20,-10,5,20])b(x,.78,15.36,3.3,.11,.95,0xf7faff)
for(let z of [-3.35,11.4,19.75])b(0,.26,z,60,.12,.38,0xecfaff)
group=street
function lamp(x,z){
 round(x,2.34,z,.15,4.6,ink);round(x,.53,z,.39,.92,ink);round(x,4.52,z,.68,.15,ink)
 round(x,5,z,.54,.84,white);shape(cone,x,5.63,z,.95,.55,.95,ink)
 glow(x,5,z,8,.56);glow(x,5,z,2.4,1);pool(x,.16,z,9,8)
}
for(let x of [-24,-11,1,14,25]){lamp(x,-3.63);lamp(x,11.86)}
for(let x of [-20,-10,5,20]){
 for(let i=0;i<4;i++)b(x,.67,15+i*.24,3.25,.12,.2,0xad633d)
 for(let i=0;i<3;i++)b(x,1+i*.21,15.8,3.25,.17,.12,0xad633d)
 for(let i of [-1,1])b(x+i*1.25,.52,15.5,.15,.8,.86,ink)
}
// Festoon lights sag between the lamp posts.
for(let z of [-3.63,11.86]){
 const posts=[-24,-11,1,14,25]
 for(let j=1;j<posts.length;j++){
   let span=posts[j]-posts[j-1],N=14
   function height(t){return 4.45-3.45*t*(1-t)}
   for(let k=0;k<N;k++){
     let x=posts[j-1]+span*k/N,y=height(k/N),dy=height((k+1)/N)-y
     b(x+span/N/2,y+dy/2,z,Math.hypot(span/N,dy),.038,.038,ink,0,0,Math.atan2(dy,span/N))
     if(!k)continue
     round(x,y-.095,z,.073,.2,ink)
     shape(ball,x,y-.24,z,.185,.24,.185,k%3?white:gold)
     glow(x,y-.24,z,1.65,.63)
   }
 }
}
for(let x of [-22,-19,16.6,19.6]){
 let z=17.9
 pool(x,.148,z,3.6,3.4,true)
 round(x,.58,z,.13,.89,ink);round(x,1.01,z,1.48,.12,0xba7443)
 round(x,1.2,z,.21,.29,white);glow(x,1.29,z,2.6,.83)
 for(let s of [-1,1]){
   round(x+s*.43,1.16,z,.2,.18,cream)
   round(x,.68,z+s*.99,.68,.16,0x8c4524)
   for(let i of [-1,1])b(x+i*.24,.5,z+s*.99,.07,.75,.07,ink)
   b(x,1.1,z+s*1.27,.73,.46,.1,0x98502a)
 }
}
for(let x of [-20.5,18.1]){
 round(x,1.7,17.9,.095,3.2,0x77472e)
 for(let i=0;i<12;i++){
   let a=i*PI/6
   let g=new T.CylinderGeometry(.025,.5,1,3,1,true,a,PI/6)
   shape(g,x,3.08,17.9,4.62,.88,4.62,i%2?0xad3521:cream)
 }
 round(x,3.58,17.9,.15,.19,0x884026)
 glow(x,2.16,17.9,4,.43)
}
// Fountain
round(-3,.35,15.65,7,.5,0xb6b9b8);round(-3,.68,15.65,6,.45,cream);round(-3,.92,15.65,5.56,.05,0x36929f)
round(-3,1.42,15.65,.7,1.2,cream);round(-3,2,15.65,2.8,.28,cream);round(-3,2.21,15.65,2.48,.16,0x59c4cf)
for(let i=0;i<12;i++){let a=i*PI/6;round(-3+1.2*Math.cos(a),1.54,15.65+1.2*Math.sin(a),.08,1.21,'!#81dded')}
glow(-3,1.6,15.7,5,.65,lights,0x36bdef)
group=tram
pool(-5,.14,2,19,6,true)
b(-5,1,2,12,1.22,3,red);b(-5,2.54,2,12,2,3,0x9d2118)
for(let i=0;i<9;i++){
 let x=-10.32+i*1.33
 b(x,2.53,2,1.14,1.58,3.08,cream);b(x,2.53,2,1,1.38,3.12,i%3?white:gold)
 b(x,2.83,2,1,.08,3.16,ink)
 if(i===0||i===8){
   b(x,1.13,3.61,1.12,1.39,.08,0x6b351c)
   for(let dx of [-.4,0,.4])b(x+dx,1.83,3.67,.065,2.84,.055,0xe9b479)
   b(x,.38,3.64,1.29,.15,.38,ink)
 }else if(i!==2&&i!==6){
   shape(ball,x,2.27,3.58,.36,.42,.07,0x583524)
   shape(ball,x,1.94,3.58,.65,.5,.09,0x422a2a)
 }
}
for(let x of [-8.3,-1.7])glow(x,2.55,3.7,6,.32)
for(let z of [.76,3.24])b(1.14,1.92,z,.09,2.56,.09,cream)
b(1.23,.56,2,.4,.24,3.13,ink)
for(let i=0;i<8;i++)b(-8.5+i,4.19,2,.13,.12,2.76,ink)
for(let y of [.65,1.63,3.43])b(-5,y,2,12.1,.11,3.2,cream)
for(let x of [-9,-1])shape(cyl,x,.51,2,1,2.87,1,ink,0,PI/2)
for(let z of [1,2,3])b(-5,2.55,z,12.1,1.36,.82,white)
b(-5,3.68,2,12.55,.32,3.42,0xe7dbbf);b(-5,4,2,9,.38,2.7,steel)
b(-5.7,4.96,2,.1,3,.1,ink,0,0,.95)
sign('AMBER CITY',-5,1.1,3.54,4,.66,'#ab2017')
b(1.1,1.1,2,.18,.38,.38,white);glow(1.3,1.1,2,3)
group=street
for(let x of [-28,-13,9,27]){
 round(x,2.94,-2.75,.14,5.9,ink);b(x,5.79,-.1,.1,.1,5.6,ink)}
b(0,5.79,2,60,.055,.055,ink)
function car(x,z,c){
 pool(x,.14,z,8,4,true);b(x,.8,z,4.9,.91,2.24,c);b(x,1.53,z,2.96,.76,2.04,glass)
 b(x,1.98,z,2.95,.18,2.1,c)
 for(let t of [-1,1]){
   b(x+t*1.65,1.54,z,.09,.94,2.01,glass,0,0,t*.46)
   b(x+t*2.46,.56,z,.12,.13,2.28,steel)
   shape(cyl,x+t*1.55,.55,z,.46,2.38,.46,steel,0,PI/2)
 }
 b(x,1.53,z,.14,.85,2.1,c)
 for(let s of [-1,1]){
 shape(cyl,x+s*1.55,.55,z,.86,2.35,.86,ink,0,PI/2)
 b(x+2.48,.88,z+s*.7,.1,.32,.52,white);glow(x+2.56,.88,z+s*.7,2)
 b(x-2.48,.88,z+s*.7,.1,.32,.52,'!#ff4225')}
 pool(x+4,.12,z,6,4)
}
car(9,8.3,0xffb31b);b(9,2.21,8.3,.77,.31,.5,gold);car(-15,8.3,0x4a738c);
function person(x,y,z){
 let c=[0xe58d34,0xc53c38,0x415484,0x3a9e94,cream][Math.floor(rand()*5)]
 let a=rand()*6.28
 for(let s of [-1,1]){
   let X=x+s*.12*Math.cos(a),Z=z-s*.12*Math.sin(a)
   shape(cyl,X,y+.39,Z,.19,.77,.18,ink,a,s*.21)
   b(X,y+.075,Z+s*.08,.19,.15,.33,0x271914,a)
   shape(cyl,x+s*.265*Math.cos(a),y+1.02,z-s*.265*Math.sin(a),.145,.63,.15,c,a,-s*.28)
 }
 shape(cyl,x,y+1.06,z,.5,.71,.36,c,a)
 shape(ball,x,y+1.59,z,.35,.45,.36,0xe1a376)
 shape(ball,x,y+1.72,z,.38,.26,.38,rand()<.5?0x35241f:0x79503a)
 pool(x,y+.004,z,1.4,.95,true)
}
for(let x of [-26,-24,-23,-16,-15.2,-9,-5,-4.2,1,8,9,13,22,23,27])person(x,.15,-4.18+rand()*.56)
for(let x of [-27,-21,-20,-14,-9,-7.9,-3,4,5,11,16,17,21,26])person(x,.15,12.23+rand()*.48)
group=metro
for(let i=0;i<8;i++)person(16+rand()*12,-5.46,9+rand())
for(let i=0;i<9;i++)person(28.6+rand(),-5.46,4-i*2.45)
for(let {group,g,mat,items} of batches.values()){
 let mesh=new T.InstancedMesh(g,mat,items.length)
 items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
 mesh.castShadow=mat===lit&&group!==tram;mesh.receiveShadow=mat===lit
 group.add(mesh)
}

const fruit={"baslik":"İngilizce meyveler","ciftler":[{"a":"elma","b":"apple"},{"a":"muz","b":"banana"},{"a":"armut","b":"pear"},{"a":"üzüm","b":"grape"},{"a":"çilek","b":"strawberry"}]}
const topics={
 meyve:[fruit.baslik,fruit.ciftler.map(({a,b})=>a+'='+b)],
 carpma:['Çarpım tablosu','×'],toplama:['Toplama','+'],cikarma:['Çıkarma','−'],
 hayvan:['İngilizce hayvanlar',['kedi=cat','kuş=bird','köpek=dog','tavşan=rabbit','at=horse','balık=fish','inek=cow','ördek=duck','arı=bee']],
 zit:['Zıt anlamlılar',['uzun=kısa','hızlı=yavaş','gece=gündüz','sıcak=soğuk','güçlü=zayıf','açık=kapalı','yeni=eski','uzak=yakın']]
}
function read(text){
 const lines=text.trim().split(/\n+/),custom=lines.filter(s=>s.includes('='))
 const s=lines.filter(s=>!s.includes('=')).join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
 const tema=/gunduz|sabah|gunesli/.test(s)?'day':/mor|neon/.test(s)?'neon':'night'
 const renk=/karli|kar yag|kis |kisin|karla|kardan/.test(s)?'snow':'normal'
 const tur=/yaris|sureli|zamana karsi/.test(s)?'race':/isik|aydinlat/.test(s)?'lights':'tram'
 const konu=/carp|kere/.test(s)?'carpma':/topla/.test(s)?'toplama':/cikar/.test(s)?'cikarma':/hayvan/.test(s)?'hayvan':/meyve/.test(s)?'meyve':/zit|karsit/.test(s)?'zit':''
 if(!custom.length&&!konu)throw Error('Bu konu henüz yok. Aşağıdan bir örnek seç ya da kendi çiftlerini yaz.')
 if(/uzay|deniz|futbol|parkur|orman|zombi|basket|minecraft|savas|macera|araba|korku|bulmaca|puzzle|ejderha|kirmizi|sari |siyah/.test(s))throw Error('Bu tarzı henüz çizemiyorum. Tramvay, yarış veya ışık görevini dene.')
 const count=s.match(/(\d+)\s*(?:soru|cift|esles)/)
 const n=count?Number(count[1]):5
 if(custom.length&&(custom.length<3||custom.length>6))throw Error('3–6 çift yaz.')
 if(n<3||n>6)throw Error('3 ile 6 arasında soru seçebilirsin.')
 if(!custom.length&&konu==='meyve'&&n>5)throw Error('Meyve kartlarında en fazla 5 soru var.')
 return {tema,renk,tur,konu,n,custom}
}
function create({tema,renk,tur,konu,n,custom}){
 const [baslik,src]=custom.length?['Benim kartlarım',custom]:topics[konu]
 const ciftler=[],rnd=k=>Math.floor(Math.random()*k)
 if(Array.isArray(src)){
   const pool=src.slice()
   while(pool.length&&(custom.length||ciftler.length<n)){
     const parts=pool.splice(custom.length?0:rnd(pool.length),1)[0].split('=')
     if(parts.length!==2)throw Error('Her satırda bir eşittir işareti kullan.')
     ciftler.push({a:parts[0].trim(),b:parts[1].trim()})
   }
 }else{
   const pool=[]
   for(let i=2;i<=10;i++)for(let j=1;j<=i;j++){
     const result=src==='×'?i*j:src==='+'?i+j:i-j
     pool.push({a:i+' '+src+' '+j,b:String(result)})
   }
   while(ciftler.length<n&&pool.length){
     const entry=pool.splice(rnd(pool.length),1)[0]
     if(!ciftler.some(p=>p.b===entry.b))ciftler.push(entry)
   }
 }
 return {baslik,tema,renk,tur,ciftler}
}
let pts=new Map()
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,e)}
canvas.onlostpointercapture=e=>pts.delete(e.pointerId)
function dist(){let [a,b]=pts.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1}
canvas.onpointermove=e=>{
 let old=pts.get(e.pointerId);if(!old)return
 let prev=pts.size===2?dist():0;pts.set(e.pointerId,e)
 if(prev)return scale(dist()/prev)
 yaw=Math.max(-.92,Math.min(.92,yaw-(e.clientX-old.clientX)*.008));pitch=Math.min(.98,Math.max(.16,pitch+(e.clientY-old.clientY)*.007));draw()
}
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001))}
let pitch,yaw,zoom,config,index,misses,busy,gameId=0,deadline,clock,fxId,pausedAt
const markers=[[-24,17,-12],[-.4,20,-12],[23,20,-12]]
const pins=markers.map((m,i)=>{
 const el=document.createElement('button')
 el.className='pin';el.hidden=true;document.body.append(el)
 el.onclick=()=>answer(el)
 return el
})
const beacons=[-24,-12,0,12,24,28].map((x,i)=>{
 const light=new T.PointLight(0xff9124,0,12)
 light.position.set(x,4.5,-3);street.add(light)
 return light
})
const flakes=new T.BufferGeometry(),vertices=new Float32Array(3*520)
for(let i=0;i<vertices.length;i+=3){vertices[i]=rand()*64-32;vertices[i+1]=rand()*31;vertices[i+2]=rand()*40-20}
flakes.setAttribute('position',new T.BufferAttribute(vertices,3))
const flurry=new T.Points(flakes,new T.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:.7,depthWrite:false}))
snow.add(flurry)
function draw(){
 const width=innerWidth,height=innerHeight,short=height<=560&&width>height
 const top=short?15:width<=760?113:22,bottom=short?74:height<640?106:130
 const usable=Math.max(155,height-top-bottom)
 const H=Math.max(79*height/width,(pitch>.65?72:60)*height/usable)/zoom
 const W=H*width/height,offset=H*(top-bottom)/(2*height)
 camera.position.set(120*Math.sin(yaw)*Math.cos(pitch),6+120*Math.sin(pitch),120*Math.cos(yaw)*Math.cos(pitch))
 camera.lookAt(0,6,0)
 Object.assign(camera,{left:-W/2,right:W/2,top:H/2+offset,bottom:-H/2+offset})
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 renderer.render(scene,camera)
 const project=markers.map(v=>new T.Vector3(...v).project(camera))
 let prev=0
 pins.forEach((el,i)=>{
   const w=el.offsetWidth/2
   const rest=pins.slice(i+1).reduce((sum,pin)=>sum+pin.offsetWidth+5,0)
   const pos=Math.max(prev+w+5,Math.min(width-rest-w-6,(project[i].x+1)*width/2))
   el.style.left=pos+'px'
   el.style.top=Math.max(top+el.offsetHeight+4,Math.min(height-bottom,(1-project[i].y)*height/2))+'px'
   prev=pos+w
 })
}
function reset(){pitch=.46;yaw=.49;zoom=1;draw()}
function scale(f){zoom=Math.min(1.65,Math.max(.78,zoom*f));draw()}
function resize(){renderer.setSize(innerWidth,innerHeight);draw()}
$('#minus').onclick=()=>scale(.9);$('#plus').onclick=()=>scale(1.1);$('#home').onclick=reset
function progress(){
 const n=config.ciftler.length
 $('#route').innerHTML='<i class="on"></i>'.repeat(index)+'<i></i>'.repeat(n-index)+'<span>'+index+' / '+n+'</span>'
}
function shuffle(a){
 for(let i=a.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function mission(){
 const item=config.ciftler[index]
 $('#question').textContent=item.a+(/\d/.test(item.a)?' = ?':'')
 $('#feedback').textContent=config.tur==='lights'?'Doğru binayı seç, sokağı aydınlat.':'Doğru binayı seç, tramvayı ilerlet.'
 const opts=shuffle([item,...shuffle(config.ciftler.filter(p=>p!==item)).slice(0,2)])
 pins.forEach((el,i)=>{
   el.textContent=opts[i].b;el.className='pin'+(opts[i].b.length>4?' word':'')
   el.disabled=el.hidden=false
 })
 busy=false;progress();draw()
}
function finish(won){
 busy=true;clearInterval(clock)
 pins.forEach(e=>e.hidden=true)
 $('#question').textContent=!won?'Süre doldu':config.tur==='lights'?'Şehir ışıl ışıl!':'Son durağa vardın!'
 $('#feedback').textContent=index+' doğru · '+misses+' hata · '+config.baslik
 $('#again').hidden=false
 draw()
}
function answer(el){
 if(el.disabled||busy||$('#editor').open)return
 if(config.tur==='race'&&performance.now()>deadline)return finish(false)
 if(el.textContent!==config.ciftler[index].b){
   misses++;el.classList.add('bad');el.disabled=true
   $('#feedback').textContent='Bir daha düşün. Diğer binalardan birini seç.';return
 }
 busy=true;el.classList.add('ok')
 const start=performance.now(),from=tram.position.x,token=gameId
 $('#feedback').textContent='Doğru! '+config.ciftler[index].a+' → '+el.textContent
 beacons[index].intensity=140
 index++;progress()
 if(index===config.ciftler.length)clearInterval(clock)
 const target=-18+46*index/config.ciftler.length
 function step(t){
   if(token!==gameId)return
   const p=Math.min(1,(t-start)/1100)
   if(config.tur!=='lights')tram.position.x=from+(target-from)*(.5-.5*Math.cos(Math.PI*p))
   beacons[index-1].intensity=65+110*(1-p)
   draw()
   if(p<1)requestAnimationFrame(step)
   else if(index===config.ciftler.length)finish(true)
   else if(config.tur==='race'&&performance.now()>deadline)finish(false)
   else mission()
 }
 requestAnimationFrame(step)
}
function tick(){
 if($('#editor').open)return
 const left=Math.ceil((deadline-performance.now())/1000)
 $('#mode').textContent='◷ '+Math.max(left,0)+' sn · '+config.baslik
 if(left<=0&&!busy)finish(false)
}
function play(data){
 if(!data.ciftler.every(({a,b})=>a&&b&&a.length<=20&&b.length<=14)||['a','b'].some(k=>new Set(data.ciftler.map(c=>c[k].toLocaleLowerCase('tr'))).size!==data.ciftler.length))throw Error('Kısa, boş olmayan ve farklı kartlar yaz.')
 config=data;index=misses=0;gameId++
 clearInterval(clock);cancelAnimationFrame(fxId)
 $('#editor').close();$('#again').hidden=true
 const day=data.tema==='day',purple=data.tema==='neon'
 document.body.classList.toggle('day',day)
 scene.background=new T.Color(day?0xdbe9f1:purple?0x150e28:0x0a0c14)
 lights.visible=movingLight.visible=!day
 snow.visible=data.renk==='snow'
 dusk.value=day?0:1;neon.value=purple?1:0
 sky.intensity=day?2.15:.86;sun.intensity=day?2.4:.73;rim.intensity=day?1.3:.95
 sun.color.set(day?0xffeccb:purple?0xdc9aff:0xffc290)
 rim.color.set(purple?0xff59cd:0x93baff);bulb.color.set(day?0x9bb8c7:purple?0xd3a8ff:0xffffff)
 beacons.forEach(l=>{l.intensity=0;l.color.set(purple?0x57edff:0xffa035)})
 tram.position.x=data.tur==='lights'?0:-18
 renderer.shadowMap.needsUpdate=true
 $('#mode').textContent=(data.tur==='lights'?'✦ Işıklar':'◆ Tramvay')+' · '+data.baslik
 reset();mission()
 if(data.tur==='race'){deadline=performance.now()+45000;tick();clock=setInterval(tick,300)}
 if(snow.visible&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
   let last=performance.now()
   function flakesFall(t){
     if(t-last>95&&!$('#editor').open&&!document.hidden){
       let d=Math.min(.25,(t-last)/1000);last=t
       for(let i=1;i<vertices.length;i+=3){
         vertices[i]-=d*(1.5+i%5*.5)
         if(vertices[i]<0)vertices[i]=31
       }
       flakes.attributes.position.needsUpdate=true
       if(!busy)draw()
     }
     fxId=requestAnimationFrame(flakesFall)
   }
   fxId=requestAnimationFrame(flakesFall)
 }
}
const input=$('#request')
$('#edit').onclick=()=>{pausedAt=performance.now();$('#error').textContent='';$('#editor').showModal()}
$('#close').onclick=()=>{$('#editor').close();input.value=lastRequest}
$('#editor').oncancel=()=>{input.value=lastRequest}
$('#editor').onclose=()=>{if(pausedAt&&config.tur==='race')deadline+=performance.now()-pausedAt;pausedAt=0}
for(const b of document.querySelectorAll('#examples button'))b.onclick=()=>{input.value=b.textContent;input.focus()}
let lastRequest=input.value
$('#make').onclick=()=>{
 try{let data=create(read(input.value));play(data);lastRequest=input.value;pausedAt=0}
 catch(e){$('#error').textContent=e.message}
}
$('#again').onclick=()=>play(create(read(lastRequest)))
window.onresize=resize
resizeBeforeStart()
function resizeBeforeStart(){
 renderer.setSize(innerWidth,innerHeight)
 if(location.hash==='#neon')input.value=$('#examples button').textContent
 lastRequest=input.value
 play(create(read(input.value)))
 $('#status').remove()
 if(location.hash==='#yaz')$('#edit').click()
}
}
try{initCity()}catch(e){console.error(e);document.querySelector('#status').textContent='3D görünüm açılamadı. WebGL destekleyen bir tarayıcıda yeniden dene.'}
