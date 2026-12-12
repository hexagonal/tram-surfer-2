import {river,ferry,crate,splash} from './yarra.js'
import {runner,dingo} from './sprites.js'

const round=Math.round, max=Math.max, min=Math.min
const ink='#191934', cream='#fff2ca', pine='#13463f', mint='#74c598', sun='#ffba43'
let c,seed=42,sky,shops,tree,blossom,nightTree,transition,eye,offset,hy
function rand(n){seed=(seed*16807)%2147483647;return Math.floor(seed/2147483647*n)}
function rect(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(round(x),round(y),round(x+w)-round(x),round(y+h)-round(y))
}
function dot(x,y,r,color){
  c.fillStyle=color
  for(let i=-round(r);i<=r;i++){
    let w=round(Math.sqrt(max(0,r*r-i*i)))
    c.fillRect(round(x)-w,round(y)+i,w*2+1,1)
  }
}
function quad(x,y,w,X,Y,W,color){
  let a=round(y), b=round(Y)
  if(b<a)return quad(X,Y,W,x,y,w,color)
  c.fillStyle=color
  for(let i=max(0,a);i<min(270,b);i++){
    let t=(i+.5-a)/(b-a), l=round(x+(X-x)*t)
    c.fillRect(l,i,round(x+w+(X+W-x-w)*t)-l,1)
  }
}
function sprite(w,h,paint){
  let old=c, el=document.createElement('canvas')
  el.width=w;el.height=h;c=el.getContext('2d');paint();c=old;return el
}
function label(text,x,y,w,h,color){
  if(h<4)return
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.font='900 '+round(h)+'px monospace';c.fillText(text,round(x),round(y),round(w))
}
function buildSky(zone){
  const grad=c.createLinearGradient(0,0,0,110)
  grad.addColorStop(0,'#3088f6');grad.addColorStop(.65,'#75cfff');grad.addColorStop(1,'#fff9e4')
  rect(0,0,480,150,grad)
  for(let i=0;i<12;i++){
    let x=rand(480),y=rand(56)+20
    for(let j=0;j<8;j++)dot(x+rand(44),y,rand(9)+2,'#fffdf3')
    rect(x-5,y+1,57,3,'#c7f0ff');rect(x+27,y+6,39,1,cream)
  }
  for(let i=0;i<68;i++){
    let x=rand(480),w=9+rand(17),h=8+rand(~~min(76,Math.abs(x-240)*.65))
    rect(x,110-h,w,h,'#6385be');rect(x,110-h,w*.6,h,'#aacbe7')
    rect(x+2,107-h,w-6,3,'#759ade')
    for(let y=112-h;y<110;y+=4){
      rect(x+1,y,w-2,2,'#5771af');rect(x+1,y,w*.54,1,'#effbff')
    }
  }
  if(zone==='stkilda'){
    for(let i=0;i<150;i++){
      let x=rand(480),r=rand(15)+6
      dot(x,106,r,'#267953');dot(x,102,r*.77,'#68ae4e')
    }
  }
  if(zone!=='swanston')return
  // Station dome and clock tower
  const gold='#ffce65',rust='#be612b'
  for(const [x,y,r] of [[111,61,32],[64,71,13],[156,71,13],[187,49,8]]){
    rect(x-1,y-r-12,2,15,rust);dot(x,y-r-11,1,sun)
    rect(x-4,y-r-5,8,8,ink);rect(x-5,y-r-6,10,2,gold)
    dot(x,y,r+1,ink);dot(x,y,r,'#468372')
    for(let i=-r;i<=0;i++){
      const a=Math.sqrt(r*r-i*i)
      rect(x-a,y+i,a*.5,1,pine)
      for(let j=-2;j<=2;j++)rect(x+j*a*.43,y+i,1,1,gold)
    }
    rect(x-r-2,y,r*2+4,r+2,gold)
  }
  rect(178,50,18,62,rust);rect(179,50,14,62,gold)
  for(let y of [48,55,72]){rect(176,y,22,3,rust);rect(176,y,22,1,cream)}
  dot(187,64,7,ink);dot(187,64,6,cream);rect(187,59,1,6,ink);rect(184,64,4,1,ink)
  rect(17,72,161,44,gold)
  for(let x=17;x<178;x+=8){
    rect(x,75,5,36,ink);rect(x,75,3,36,'#485388')
    rect(x+5,75,1,36,rust)
  }
  for(let y of [70,84]){rect(15,y,165,4,rust);rect(15,y,165,2,cream)}
  quad(74,71,74,111,53,0,rust);quad(77,71,68,111,56,0,gold)
  for(let x of [41,71,111,151]){
    dot(x,101,13,rust);dot(x,101,11,ink)
    rect(x-11,101,22,11,ink)
    for(let j=-8;j<=8;j+=4)rect(x+j,95,1,16,'#58618c')
    rect(x-11,100,22,1,gold)
  }
  dot(111,68,8,ink);dot(111,68,7,cream);rect(111,63,1,6,ink);rect(111,68,5,1,ink)
}
function buildTree(kind){
  const leaves=kind==='pink'?['#823a64','#df6597','#ff9ab6','#ffcfdb','#fff3f3']
    :kind==='night'?['#0c1336','#172457','#274070','#3c6194','#e6ab6a']
    :['#154d46','#438334','#8ebd30','#bcd933','#ece852']
  rect(43,44,7,79,'#48293e');rect(44,47,2,76,'#af6744')
  for(let i=0;i<9;i++)quad(45,89-rand(14),4,10+rand(75),36,2,'#48293e')
  for(let i=0;i<48;i++){
    let x=14+rand(65),y=60-i+rand(8),r=7+rand(8)
    if(i>33)x=25+rand(44)
    dot(x,y,r,leaves[0]);dot(x+1,y-3,r*.9,leaves[1])
    dot(x+2,y-6,r*.7,leaves[2])
    for(let j=0;j<23;j++)rect(x+rand(20)-10,y+rand(15)-15,2+rand(4),2+rand(4),leaves[[0,1,3,4][rand(4)]])
  }
}
function buildShops(){
  for(let i=0;i<6;i++){
    let x=160*i,y=[49,19,41,68,28,56][i]
    let wall=['#ee9065','#ffe3b4','#df7960','#ebbdab','#fff0cd','#f3a478'][i]
    rect(x,y,160,220-y,wall)
    for(let j=0;j<62;j++)rect(x+rand(153),y+rand(130-y),7,2,'#ab584849')
    for(let j=0;j<4;j++){
      let a=x+j*40+20
      rect(a-20,y,5,144-y,'#985151');rect(a-15,y,3,144-y,cream)
      dot(a,y+35,14,'#af634f');dot(a,y+35,11,ink)
      rect(a-11,y+35,22,96-y,ink)
      rect(a-8,y+33,7,95-y,'#414573');rect(a+1,y+33,7,95-y,'#555e96')
      rect(a-9,y+42,18,3,ink);rect(a-13,129,26,3,cream)
      rect(a-18,y-7,7,11,wall)
    }
    for(let b of [y,y+10,136]){rect(x,b,160,5,'#8a4a52');rect(x,b,160,2,cream)}
    for(let j=0;j<160;j+=8)rect(x+j,y+5,3,5,'#a15751')
    rect(x,144,160,76,ink)
    for(let j=0;j<160;j+=20){
      rect(x+j,163,16,50,'#3b4064');rect(x+j,165,16,9,sun)
      rect(x+j,183,14,25,'#65659a')
      rect(x+j+5,197,10,10,'#cc7950')
    }
    rect(x,140,160,20,[pine,'#ca4633','#433b61'][i%3])
    label(['COFFEE','ARCADE','BOOKS','BAKERY','HOTEL','MARKET'][i],x+80,150,122,18,cream)
    rect(x,159,160,2,cream)
    rect(x,160,5,60,pine);rect(x+4,161,2,59,mint)
  }
}
function scale(z){return 228/max(1,6.6+z)}
function project(x,z,h=0){
  let k=scale(z);return [240+(x-offset)*k,hy+(eye-h)*k,k]
}
function strip(x,w,z,Z,h,H,col){
  let [a,b,s]=project(x,z,h),[d,e,t]=project(x,Z,H)
  quad(a,b,s*w,d,e,t*w,col)
}
function swanston(g){
  c.drawImage(sky,round(-offset*1.8)-3,hy-107,486,150)
  rect(0,hy+4,480,270,'#978da0')
  const span=(x,w,col)=>strip(x,w,-4,200,0,0,col)
  span(-5.3,10.6,'#beb2b4')
  for(let i=-1;i<=1;i++){
    span(3.3*i-1.44,2.88,'#ac9fa6')
    for(let d of [-1,1]){
      let x=i*3.3+d*.79
      span(x-.118,.236,'#736879');span(x-.072,.144,'#39344e');span(x,.064,'#fff8e6')
    }
  }
  for(let d of [-1,1]){
    span(6*d-1,2,'#766f8c');span(d*5.2,.08,cream)
    span(8*d-1.2,2.4,'#e3c5b3');span(6.8*d-.08,.16,cream)
  }
  for(let i=0;i<45;i++){
    let z=i*1.65-3-(g.distance%1.65)
    seed=2000+i+Math.floor(g.distance/1.65)
    strip(-5,10,z,z+.035,0,0,'#6d617a80')
    for(let j=0;j<12;j++)strip(rand(98)/10-5,rand(5)/10,z+1,z+1.04,0,0,'#ebcfc2')
    for(let d of [-1,1]){
      strip(6.85*d,2*d,z,z+.055,0,0,'#ab8482')
      strip(5.47*d,.12*d,z,z+.76,0,0,cream)
    }
  }
  for(let d of [-1,1]){
    // Iron rafters and glass panes above the low station-side shops.
    if(d<0&&eye>5.375){
      const h=5.375
      strip(-265,256.32,-2,180,h,h,'#608699')
      for(let x=-9;x>-48;x-=2.5){
        strip(x-2.13,2.13,-2,180,h,h,'#9ac6ce')
        strip(x-.53,.5,-2,180,h,h,'#e2f5de')
      }
      for(let i=0;i<36;i++){
        const z=i*2.6-g.distance%2.6
        strip(-75,66.3,z,z+.23,h,h,'#34536a')
        strip(-75,66.3,z+.23,z+.35,h,h,'#fff5cc')
      }
      strip(-9.1,.42,-2,180,h,h,cream)
    }
    // Sample the shopfront texture by perspective depth at each screen column.
    for(let i=17;i<=240;i++){
      let k=i/(8.7-offset*d),z=228/k-6.6
      let u=Math.floor((g.distance+z+45*d)*16+9600)%960
      if(d>0)u=959-u
      const crop=d<0?134:0, height=(220-crop)/16
      c.drawImage(shops,u,crop,1,220-crop,240+d*i-(d>0?1:0),round(hy+(eye-height)*k),1,round(height*k))
    }
    for(let i=9;i>=0;i--){
      let z=i*11+3-(g.distance+(d<0?6:0))%11
      if(z<-3.6)continue
      let [x,y,s]=project(7.1*d,z)
      strip(7*d,-2.5*d,z,z+.8,0,0,'#42375555')
      c.drawImage(streetTree(i+Math.floor((g.distance+(d<0?6:0))/11),d),round(x-2.6*s),round(y-6.8*s),round(5.2*s),round(6.8*s))
      let [a,b,k]=project(7.5*d,z+5)
      rect(a-k*.18,b-k*1.07,k*.36,k*.8,'#363351')
      rect(a-k*.2,b-k*1.43,k*.4,k*.58,['#ed5b49','#ffb535','#3666ab'][i%3])
      rect(a-k*.15,b-k*1.73,k*.3,k*.3,'#ffb884')
      rect(a-k*.15,b-k*1.81,k*.32,k*.12,ink)
    }
  }
}
// Scan convert convex panels so even the sloped edges stay on the pixel grid.
const leftEdge=new Float32Array(270),rightEdge=new Float32Array(270)
function panel(color,...points){
  let top=270,bottom=0
  for(const p of points){top=min(top,p[1]);bottom=max(bottom,p[1])}
  top=max(0,round(top));bottom=min(270,round(bottom))
  if(top>=bottom)return
  leftEdge.fill(480,top,bottom);rightEdge.fill(0,top,bottom)
  let a=points.at(-1)
  for(const b of points){
    const start=max(top,round(min(a[1],b[1]))),end=min(bottom,round(max(a[1],b[1])))
    const slope=(b[0]-a[0])/(b[1]-a[1])
    for(let y=start;y<end;y++){
      const x=a[0]+slope*(y+.5-a[1])
      leftEdge[y]=min(leftEdge[y],x);rightEdge[y]=max(rightEdge[y],x)
    }
    a=b
  }
  c.fillStyle=color
  for(let y=top;y<bottom;y++){
    let l=round(leftEdge[y]),r=round(rightEdge[y])
    if(r>l)c.fillRect(l,y,r-l,1)
  }
}
function tram(o){
  const w=o.model==='W', retro=o.model==='Z'
  const body=w?'#107048':retro?'#ff731b':'#f5fcff'
  const shade=w?'#094632':retro?'#cd4618':'#9ebaca'
  const roof=w?'#ffdc9f':retro?'#ffe6bc':'#d6eaf0'
  const waist=w?'#f3bb6f':retro?'#fff2cb':'#05ae79'
  const x=o.x*3.3,end=o.z+o.length,depth=w?.92:retro?1.64:2.05
  const joint=o.z+depth,z=max(-4.5,joint)
  if(z>=end)return
  strip(x-1.42,2.84,max(-4.5,o.z+.32),end,0,0,'#312840ac')
  const d=x>offset?-1:1
  const side=(p,h)=>project(x+d*1.44,p,h)
  function wall(l,r,lo,hi,col){
    if(r<=z||l>=end)return
    l=max(z,l);r=min(end,r)
    panel(col,side(l,lo),side(l,hi),side(r,hi),side(r,lo))
  }
  wall(z,end,.09,3,ink)
  wall(z,end,.35,2.9,shade)
  wall(z,end,.48,1.15,body)
  wall(z,end,1.18,2.76,w?'#c4884e':ink)
  wall(z,end,1.09,1.21,waist)
  for(let p=joint;p<end;p+=1.7){
    if(p+1.7<z)continue
    const door=round((p-joint)/1.7)%5===(retro?4:0)
    if(door){
      wall(p,p+1.66,.19,2.73,ink)
      for(let j=0;j<2;j++){
        let a=p+.07+j*.8
        wall(a,a+.7,.32,2.62,w?'#8d522e':shade)
        wall(a+.08,a+.61,.68,2.5,'#25334c')
        wall(a+.08,a+.61,1.84,2.46,'#537897')
      }
      wall(p,p+1.66,.22,.32,cream)
    }else{
      wall(p+.08,p+1.59,1.27,2.65,ink)
      wall(p+.15,p+1.53,1.34,2.55,'#303b61')
      wall(p+.15,p+1.53,1.99,2.55,'#5581a1')
      wall(p+.15,p+1.53,2.25,2.31,ink)
      wall(p+.24,p+.35,1.39,2.53,'#94cfe879')
    }
  }
  strip(x-1.44,2.88,z,end,3,3,ink)
  strip(x-1.39,2.78,z,end,3,3,roof)
  for(let s of [-1,1]){
    strip(x+s*1.27-.08,.16,z,end,3,3,cream)
    strip(x+s*1.12-.03,.06,z,end,3,3,w?'#b48057':shade)
  }
  for(let p=joint;p<end;p+=1.7)if(p>=z)strip(x-1.1,2.2,p,p+.04,3,3,'#5030584a')
  // The G has flexible accordion joints between each of its three sections.
  if(!w&&!retro)for(let f of [.34,.67]){
    const p=o.z+o.length*f
    if(p+.94<z)continue
    wall(p,p+.94,.2,2.98,ink)
    strip(x-1.43,2.86,max(p,z),p+.94,3,3,'#879eb3')
    for(let j=0;j<5;j++){
      let u=p+.06+j*.18
      wall(u,u+.08,.3,2.9,'#657088')
      if(u>=z)strip(x-1.37,2.74,u,u+.08,3,3,'#b1c8d5')
    }
  }
  if(joint<=-4.5)return
  // The centre cab has a raked screen. Each cheek runs diagonally
  // back from the narrow cab to the full width passenger saloon.
  const at=(u,h)=>{
    const rake=max(0,h-1.24)*(w?.035:retro?.19:.48)
    const taper=max(0,.68-h)*.38+max(0,h-2.56)*(w?.5:.31)
    const width=(w?1.09:retro?.87:1.02)-taper
    return project(x+width*u,max(-4.5,o.z+rake+(w?.22:.095)*u*u+max(0,.64-h)*.4),h)
  }
  const shoulder=(s,t,h)=>{
    const p=at(s,h),q=project(x+s*1.44,joint,h)
    const bulge=w?Math.sin(t*Math.PI)*.13:0
    return [p[0]+t*(q[0]-p[0])+s*bulge*p[2],p[1]+t*(q[1]-p[1])]
  }
  panel(roof,at(-1,3),at(0,3),at(1,3),project(x+1.44,joint,3),project(x-1.44,joint,3))
  for(const s of [-1,1]){
    const edge=(t,h)=>shoulder(s,t,h)
    function cheek(l,r,lo,hi,col){
      panel(col,edge(l,lo),edge(l,hi),edge(r,hi),edge(r,lo))
    }
    cheek(0,1,.18,3,ink)
    cheek(0,1,.35,2.93,shade)
    cheek(0,1,2.78,2.93,roof)
    if(retro){
      cheek(.05,.95,.31,2.73,ink)
      for(let t of [.095,.53]){
        cheek(t,t+.37,.4,2.65,s<0?'#ff8a22':'#e45a19')
        cheek(t+.04,t+.33,.86,2.58,ink)
        cheek(t+.075,t+.29,.93,2.52,'#27325a')
        cheek(t+.075,t+.29,1.86,2.52,'#617da5')
        cheek(t+.075,t+.29,1.3,1.37,cream)
      }
      cheek(.04,.96,.27,.34,cream)
    }else if(w){
      for(let t of [0,.48]){
        cheek(t,t+.5,.42,1.21,t?shade:body)
        cheek(t,t+.5,1.21,2.8,'#e5a75f')
        cheek(t+.045,t+.45,1.37,2.65,ink)
        cheek(t+.09,t+.4,1.45,2.54,'#3c567b')
      }
      cheek(0,1,.5,.56,sun)
    }else{
      cheek(0,1,1.05,2.86,ink)
      cheek(.04,.9,1.16,2.56,'#284463')
      cheek(.06,.88,1.86,2.48,'#4883a3')
      panel('#047455',edge(0,.35),edge(.36,1.07),edge(1,.72),edge(1,.35))
      panel('#99cd3a',edge(0,1.07),edge(.65,.35),edge(1,1.07))
    }
  }
  function face(l,r,lo,hi,col){
    panel(col,at(l,lo),at(l,hi),at(r,hi),at(r,lo))
  }
  const levels=[.06,.34,.64,1.24,2.56,2.81,3]
  for(let j=1;j<levels.length;j++){
    const lo=levels[j-1],hi=levels[j]
    face(-1,1,lo,hi,ink)
    if(j>1)face(-.96,.96,lo,hi,j===6?roof:body)
  }
  face(-1,1,.32,.43,ink)
  face(-.92,.92,.38,.42,'#8392a0')
  face(-.99,.99,1.08,1.31,waist)
  face(-.99,.99,1.22,2.69,w?'#f5b765':ink)
  face(-.97,.97,2.61,2.78,w?pine:body)
  face(-.83,.83,2.43,2.75,ink)
  const [a,b,k]=at(0,2.58)
  label(w?'35 CITY':retro?'88 CITY':'19 CITY',a,b,k*1.43,k*.267,w?cream:sun)
  const n=w?3:retro?2:1
  for(let j=0;j<n;j++){
    const l=-.96+j*1.92/n,r=l+1.92/n
    face(l+.02,r-.02,1.26,2.43,ink)
    face(l+.078,r-.078,1.34,2.36,'#23365d')
    face(l+.078,r-.078,1.74,2.36,'#456d93')
    face(l+.078,r-.078,2.15,2.36,'#6f9dba')
    panel('#b9efff75',at(l+.09,1.4),at(l+.31,2.35),at(l+.42,2.35),at(l+.2,1.4))
    panel(ink,at(l+.12,1.36),at(r-.14,1.64),at(r-.14,1.59),at(l+.1,1.32))
  }
  if(w){
    face(-.95,.95,.48,.53,sun)
    face(-.98,.98,2.76,2.85,pine)
    face(-.95,.95,2.86,2.92,cream)
    for(let s of [-1,1])face(s*.84,s*.9,.55,1.07,shade)
  }else if(retro){
    face(-1,1,1.09,1.19,cream)
    face(-1,1,.53,.63,'#b72f12')
    face(-.42,.42,.65,1.01,ink)
  }else{
    for(let s of [-1,1]){
      panel('#0a9b68',at(s,.45),at(s,1.12),at(0,.45))
      panel('#9cd942',at(s,.45),at(s,.84),at(.52*s,.45))
      panel(ink,at(s*.45,1.11),at(s,1.16),at(s,.72),at(s*.61,.78))
    }
  }
  const [cx,cy,size]=at(0,.83)
  label(w?'928':retro?'Z 1':'6012',cx,cy,size*.77,size*.31,w||retro?cream:ink)
  for(const s of [-1,1]){
    const [u,v,k]=at(s*.73,.89)
    dot(u,v,k*.2,ink)
    dot(u,v,k*.15,'#ffb633')
    dot(u,v,k*.29,'#ffdd6650')
    rect(u-k*.27,v-k*.025,k*.54,max(1,k*.05),cream)
    dot(u,v,max(1,k*.1),'#fffff5')
  }
}
function vehicle(o,hideArrows=false){
  const Z=o.z+o.length,z=max(-4.5,o.z),x=o.x*3.3
  if(Z<=z)return
  const ramp=o.type==='ramp',station=o.type==='platform'
  let h=ramp?3*(z-o.z)/o.length:3
  const [a,b,k]=project(x,z)
  const body=station?'#676282':ramp?'#873049':'#e9edec'
  // Side panels run parallel to the rails, between near and far corners.
  const d=x>offset?-1:1
  function panel(l,r,bot,top,col){
    const [u,v,s]=project(x+d*1.45,l),[U,V,t]=project(x+d*1.45,r)
    for(let i=max(0,round(min(u,U)));i<min(480,round(max(u,U)));i++){
      const f=(i+.5-u)/(U-u),base=v+(V-v)*f,size=s+(t-s)*f
      rect(i,base-(ramp?h*s+(3*t-h*s)*f:top*size),1,ramp?h*s+(3*t-h*s)*f:(top-bot)*size,col)
    }
  }
  strip(x-1.5,3,z,Z,0,0,'#342344aa')
  panel(z,Z,0,3,ramp?'#a84d2d':ink)
  if(!ramp){
    panel(z,Z,.32,2.94,body)
    panel(z,Z,1.24,2.8,ink)
    for(let i=o.z;i<Z;i+=1.5){
      if(i+1.4<z)continue
      panel(max(z,i+.06),min(i+1.37,Z),1.42,2.67,'#2b3958')
      panel(max(z,i+.06),min(i+1.37,Z),2,2.55,'#526d91')
    }
  }
  const top=(l,width,col)=>strip(x+l,width,z,Z,h,3,col)
  top(-1.46,2.92,ink);top(-1.41,2.82,ramp?'#db702f':'#c3aec1')
  for(let j of [-1,1]){
    top(j*1.28-.08,.16,ramp?'#ffd546':cream)
    top(j*1.15-.025,.05,ramp?ink:'#b58570')
  }
  for(let i=o.z+.5;i<Z-.25;i+=ramp?2:1.7){
    if(i<z)continue
    if(ramp){
      for(let j=0;j<10;j++){
        const p=i+j*.065
        if(p>Z-.2)break
        for(let f of [-1,1]) strip(x+f*(.87-j*.095)-.125,.25,p,p+.24,3*(p-o.z)/o.length,3*(p+.24-o.z)/o.length,cream)
      }
    }else strip(x-1.13,2.26,i,i+.036,3,3,'#43345852')
  }
  if(station&&!hideArrows){
    for(let i=o.z+5;i<Z;i+=4){
      if(i<z)continue
      for(let j=-10;j<=10;j++){
        let p=i+j*.14
        strip(x+(.55-Math.abs(j)*.09)*o.direction-.23,.46,p,p+.18,3,3,pine)
      }
    }
  }
  if(ramp||z!==o.z)return
  function box(l,t,width,height,col){rect(a+k*l,b-k*(3-t),k*width,k*height,col)}
  box(-1.45,0,2.9,2.83,ink)
  box(-1.25,2.74,2.5,.26,ink)
  box(-1.39,.06,2.78,2.61,body)
  for(let j=-1.3;j<1.3;j+=.44)box(j,.08,.18,2.48,'#a9a3bc')
}
function jumpMark(x,launch,ready,color){
  if(launch < -2.5 || launch>26)return
  for(const i of [-.55,.23]){
    const start=launch+i
    for(const border of [true,false])for(const d of [-1,1]){
      const w=border?.19:.13
      const [near,base,s]=project(x+d*.98,start-(border?.09:0))
      const [far,tip,t]=project(x,start+.54+(border?.12:0))
      const fill=border?ink:ready?'#ffef36':color
      const thick=border?.47:.29
      quad(near-w*s,base,w*s*2,far-w*t,tip,w*t*2,fill)
      for(let j=0;j<=14;j++){
        const a=x+d*(.98-j*.07),b=start+j*.038
        strip(a-w,2*w,b-thick*.5,b+thick*.5,0,0,fill)
      }
    }
  }
}

function jumpLabel(x,y,size,ready,message){
  const width=size*4
  rect(x-width/2-2,y-size-3,width+4,size+7,ink)
  rect(x-width/2,y-size-1,width,size+3,ready?'#ffef36':'#692ec4')
  label(ready?'↑ JUMP ↑':message,x,y-size*.42,width-2,size,ready?ink:'white')
}

function abyss(o,g,water){
  const x=o.x*3.3,z=max(o.z,-4),end=o.z+o.length,r=water?1.34:1.57
  if(end<=z)return
  const accent=o.mega?'#ff8dff':'#ffdd43'
  const [u,v,s]=project(x,z)
  if(!water){
    strip(x-r,r*2,z,end,0,0,'#030309')
    // The far wall and two receding faces mark the break in the track.
    const [a,b,k]=project(x,end)
    const drop=min(v-b,k*1.65)
    for(let j=0;j<3;j++)rect(a-r*k,b+drop*j/3,2*r*k,drop/3,['#382847','#201932','#100d20'][j])
    for(const d of [-1,1]){
      const l=x+d*r
      panel('#180f29',project(l,z),project(l,end),[a+d*r*k,b+drop])
      strip(l,-d*.17,z,end,0,0,ink)
      strip(l,-d*.055,z,end,0,0,cream)
      for(let p=o.z;p<end;p+=1.22){
        if(p+.72<=z)continue
        strip(l,-d*.17,max(z,p),min(end,p+.72),0,0,accent)
      }
    }
  }
  for(const edge of [o.z,end]){
    if(edge<z)continue
    const [l,h,q]=project(x,edge)
    const width=2*r*q, band=max(2,(water?.24:.17)*q)
    rect(l-width/2,h-band/2,width,band,ink)
    for(let i=0;i<7;i++){
      const left=l-width/2+width*i/7
      quad(left,h-band/2,width/13,left+width/17,h+band/2,width/13,accent)
    }
  }
  if(o.type==='water'&&g.y<=.1&&o.z>0&&o.z<g.speed/3.6*.45&&Math.round(g.x)===o.x){
    jumpLabel(u,150,12,true,'')
  }
  if(!o.mega||g.fall||g.fell||o.z<=0||o.z>26)return
  const ready=g.mega>0&&o.z<=9
  jumpMark(x,o.z-4.5,ready,'#ce68ff')
  if(g.mega>0&&g.y<=.1){
    const size=round(min(14,max(9,s*.9)))
    jumpLabel(u,min(152,max(131,v-7)),size,ready,'READY')
  }
}

function glitter(x,y,size,t){
  for(let i=0;i<4;i++){
    const a=i*1.57+.5+t*.45
    const u=x+Math.cos(a)*size,v=y+Math.sin(a)*size
    const r=max(1,round(size*(.13+.1*Math.sin(8*t+i*1.7))))
    rect(u-r,v,r*2+1,1,cream)
    rect(u,v-r,1,r*2+1,'#fff')
  }
}

function boltCoin(x,y,k,t){
  const r=max(4,k*.56)
  dot(x,y,r*(1.45+.09*Math.sin(t*7)),'#c24dff55')
  dot(x,y,r*1.18,'#f4a6ff')
  dot(x,y,r,'#410f7a')
  dot(x,y,r*.86,'#a83dff')
  dot(x+r*.04,y+r*.09,r*.69,'#660cd6')
  const p=(a,b)=>[x+a*r,y+b*r]
  panel('#ffed68',p(0,-.74),p(.45,-.74),p(.05,-.1),p(-.52,.11))
  panel('#fff8aa',p(-.52,.11),p(-.14,-.11),p(.51,-.11),p(.18,.14))
  panel('#fff69c',p(-.04,.05),p(.51,-.11),p(-.28,.77))
  glitter(x,y,r*1.33,t)
}

let bonusArt
function drawCap(){
  const colors={x:'#260e51',p:'#6221be',v:'#9f42f5',l:'#d376ff',h:'#fcb3ff',w:'#fffbdd',g:'#ffce4b',a:'#ce692f'}
  const pixels=[
    '         xxxxxx          ',
    '       xxlhhhhlxx        ',
    '      xlhhwwhhlllxx      ',
    '     xlhhhlllgglvvvx     ',
    '    xlhhlvvvlgwglvvvx    ',
    '   xlhhlvvggggwggggvvx   ',
    '   xlhllllvggwwwggvvvx   ',
    '  xlhvvvllllggwggvpppvx  ',
    ' xlhvlllhhvvggvggppppvx  ',
    ' xlvllhhvvvvvvvvppppppvx ',
    'xlllhvvvppxxxxxxxxxpppvx ',
    'xvvppxxxggwwggwggagxxxpx ',
    'xppxxagwggwwgawgggaagaxx ',
    ' xxxaagggawwwwaagaaaaxx  ',
    '    xxxxxawwwgaaxxxxx    ',
    '        xawwwgx          ',
    '        xgwwwax          ',
    '       xgwwwgax          ',
    '       xgwwwgax  xx      ',
    '       xgwwwwgxxxwgx     ',
    '       xagwwwwwwwggx     ',
    '        xaggggggaax      ',
    '         xxxxxxxxx       ',
  ]
  pixels.forEach((row,y)=>[...row].forEach((v,x)=>{if(colors[v])rect(x,y,1,1,colors[v])}))
}
function mushroom(o,t){
  if(!bonusArt)bonusArt=sprite(25,23,drawCap)
  const [x,y,k]=project(o.x*3.3,o.z,o.y+Math.sin(5*t)*.07)
  const r=max(6,.7*k)
  dot(x,y,r*1.25,'#af44ff47')
  dot(x,y,r*1.04,'#efc5ff8a')
  c.drawImage(bonusArt,round(x-r),round(y-.92*r),round(r*2),round(r*1.84))
  glitter(x,y,1.2*r,t)
}

function speedTrail(x,y,g){
  for(let i=0;i<14;i++){
    const progress=(g.time*3.6+i*.382)%1,d=i%2?1:-1
    const start=x+d*(6+i%7*1.8+progress*9),top=y-38+i%4*6+progress*48
    const color=['#c467ffaf','#ad29ff88','#ffeaffc9'][i%3]
    quad(start,top,2,start+d*4,top+16,1,color)
  }
}

function falling(ctx,x,y,k,g){
  const t=min(1,g.fall/.65)
  const gap=g.objects.find(o=>o.type==='void'&&o.z<=0&&o.z+o.length>0&&Math.abs(o.x-g.x)<.6)
  const lip=gap?project(gap.x*3.3,gap.z)[1]:y
  ctx.save()
  ctx.beginPath();ctx.rect(0,0,480,g.splash?y:min(lip,y+20));ctx.clip()
  const h=k*(1.83-.84*t)
  const feet=round(y+104*t*t)
  runner(ctx,round(x),feet,round(h),{...g,y:1,roll:0})
  ctx.restore()
  if(g.splash)return splash(x,y,t,{rect,dot,quad})
  for(let i=0;i<9;i++){
    const u=x+(i%2?1:-1)*(7+i*3*t),v=y-7-i*16*t+120*t*t
    if(v<lip)rect(u,v,2,3,i%2?cream:sun)
  }
}
function trampoline(o,g){
  const x=o.x*3.3, z=o.z, end=z+o.length
  const speed=g.speed/3.6
  const launch=z-max(1,.7*speed-1.5)
  const ready=z<=.76*speed+.8 && z>=.65*speed-3.7
  const cyan='#40f6ea', violet='#692ec4'
  // Mark takeoff on the rails, separated from the raised landing mat.
  if(!o.used)jumpMark(x,launch,ready,cyan)
  const [a,b,k]=project(x,z)
  rect(a-k*1.38,b-k*.27,k*2.76,k*.27,ink)
  for(let j=-6;j<=6;j++)rect(a+k*(j*.2-.055),b-k*.24,k*.11,k*.19,cyan)
  for(let j=0;j<4;j++)strip(x-1.38+j*.12,2.76-j*.24,z+j*.16,end-j*.16,.26,.26,[ink,violet,cyan,'#1346a2'][j])
  let middle=z+o.length*.5
  for(let i=0;i<3;i++)strip(x-.77+i*.19,1.54-i*.38,middle-.88+i*.25,middle+.88-i*.25,.26,.26,[cyan,'#1346a2',cream][i])
  if(o.used||z>24||launch < -2||g.y>.1||z<.65*speed-3.7)return
  // Keep the prompt above the runner as the stripe reaches their feet.
  const y=min(152,project(x,end,.31)[1]-3), size=round(min(14,max(8,k*.7)))
  jumpLabel(a,y,size,ready,'BOUNCE')
}
function hazard(o){
  let [a,b,s]=project(o.x*3.3,o.z)
  let sign=o.type==='sign'
  function box(l,t,w,h,col){rect(a+l*s,b-s*t,w*s,s*h,col)}
  strip(o.x*3.3-1.42,2.84,o.z-.14,o.z+.41,0,0,'#31274599')
  if(o.stack){
    strip(o.x*3.3-1.44,2.88,o.z,o.z+o.length,2.55,2.55,'#ac4032')
    for(let i=0;i<3;i++){
      const h=(i+1)*.85
      box(-1.45,h,2.9,.85,ink)
      box(-1.38,h-.07,2.76,.69,cream)
      for(let j=0;j<5;j++)quad(a+(-1.06+j*.52)*s,b-(h-.07)*s,s*.28,a+(-1.37+j*.52)*s,b-(h-.76)*s,s*.28,'#d6243b')
    }
    return
  }
  let H=sign?2.65:.97
  for(let j of [-1,1]){
    box(j*1.12-.12,H,.24,H,ink)
    box(j*1.12-.06,H,.1,H,'#efb44f')
    box(j*1.12-.23,.14,.46,.14,ink)
  }
  box(-1.45,H,2.9,.79,ink)
  box(-1.4,H-.06,2.8,.65,cream)
  for(let j=0;j<5;j++)quad(a+(-1.09+j*.52)*s,b-(H-.06)*s,s*.29,a+(-1.4+j*.52)*s,b-(H-.71)*s,s*.29,'#e62e3b')
  if(sign){
    box(-1.45,1.94,2.9,.87,ink);box(-1.37,1.92,2.74,.78,'#2c63a2')
    for(let j of [-.85,0,.85]){
      box(j-.09,1.84,.18,.39,cream)
      quad(a+(j-.33)*s,b-1.56*s,.66*s,a+j*s,b-1.2*s,0,cream)
    }
  }
}
function coin(o,t){
  const [x,y,s]=project(o.x*3.3,o.z,o.y+Math.sin(t*4+o.z*.45)*.055)
  const r=max(1.5,s*.405),blue=o.blue
  let base=y+s*.96
  rect(x-r*.81,base,r*1.62,max(1,.35*r),'#40365b99')
  if(o.purple)return boltCoin(x,y,s,t)
  dot(x,y,r,blue?'#14246a':'#863514')
  dot(x,y,max(1,r-.095*s),blue?'#0088f9':'#ff9416')
  dot(x-r*.09,y-r*.09,r*.65,blue?'#71eaff':'#ffe527')
  rect(x-r*.06,y-r*.38,max(1,r*.21),max(1,r*.82),blue?'#379aff':'#ffad0b')
  rect(x-r*.52,y-r*.49,max(1,r*.19),max(1,r*.66),cream)
  rect(x-r*.36,y-r*.64,max(1,r*.6),max(1,r*.19),cream)
  if(Math.sin(t*5+o.z)>.4){
    rect(x+r*.44-1,y-r,2,r*.75,'white')
    rect(x+r*.08,y-r*.62,r*.72,1,'white')
  }
}
function scene(g,zone){
  const water=zone==='yarra'
  const api={project,strip,rect,dot,quad,panel,label,sprite,hy,eye,offset}
  if(water)river(c,g,api)
  else if(zone==='swanston')swanston(g)
  else district(g,zone)
  let objects=g.objects.filter(o=>o.z<80&&o.z+o.length>-4)
  // Pair noses line up even when their roof lengths differ. Draw the
  // outboard tram first so its side cannot cut across the centre cab.
  const depth=o=>o.z+(o.type==='tram'?26.5+Math.abs(o.x)*.01:o.length)
  objects.sort((a,b)=>depth(b)-depth(a))
  const boat=water&&!g.fall&&objects.find(o=>o.type==='tram'&&o.exit&&o.z<=0&&o.z+o.length>0&&Math.round(g.x)===o.x&&g.y>=2.9)
  for(let o of objects){
    if(o.type==='water'){
      if(water)abyss(o,g,true)
    }
    else if(o.type==='void')abyss(o,g,water)
    else if(o.type==='mushroom')mushroom(o,g.time)
    else if(o.type==='tram')water?ferry(c,g,o,api):tram(o)
    else if(o.type==='barrier'&&water)crate(c,g,o,api)
    else if(o.type==='coin')coin(o,g.time)
    else if(o.type==='bounce')trampoline(o,g)
    else if(['sign','barrier'].includes(o.type)){
      if(o.z>-.2)hazard(o)
    }else vehicle(o,boat&&boat.encounter===o.encounter)
  }
  if(boat)exitCue(boat,g)
}
function exitCue(boat,g){
  const d=boat.exit
  const [x,y]=project(boat.x*3.3,0,3)
  const u=round(x+d*(54+2*Math.sin(g.time*9))),v=round(y-10)
  const left=u-d*33
  for(const border of [2,0]){
    const fill=border?ink:'#ffec4d'
    rect(left-d*border,v-8-border,d*(58+border*2),16+border*2,fill)
    quad(u+23*d,v-14-border,d*border,u+23*d,v,d*(15+border),fill)
    quad(u+23*d,v,d*(15+border),u+23*d,v+14+border,d*border,fill)
  }
  label('JUMP',u-4*d,v+1,49,14,ink)
}
// Stay in the bottom margin of the chase camera, clear of the runner
// and the next lane. Falling behind brings the dog nearer the camera.
function chase(ctx,x,g){
  const elapsed=20-g.danger
  const lift=min(1,max(0,elapsed/.95))
  const escape=max(0,1-g.danger/4)
  const behind=min(1,elapsed/20)
  const height=50+round(8*behind+8*(1-lift))
  const bottom=260+round((1-lift)**2*66+behind*22+escape**2*50)
  const drift=2*Math.sin(g.time*2.7)+Math.sin(g.distance*.34)
  const side=round(x-35+drift)
  const stride=Math.sin(g.distance*.94+g.time*6.8)
  const width=round(12+3*stride*stride)
  rect(side-width,bottom-2,width*2,5,'#1b163d77')
  rect(side-width+4,bottom-3,width*2-8,7,'#1b163d55')
  dingo(ctx,side,bottom,height,g)
}
export function draw(ctx,g){
  c=ctx;c.save();c.imageSmoothingEnabled=false
  if(!sky){
    sky=sprite(480,150,()=>buildSky('swanston'))
    tree=sprite(96,124,buildTree)
    shops=sprite(960,220,buildShops)
    blossom=sprite(96,124,()=>buildTree('pink'))
    nightTree=sprite(96,124,()=>buildTree('night'))
    transition=sprite(480,270,()=>{})
  }
  offset=g.x*1.36
  eye=4.15+max(0,g.y)*.72+max(0,g.y-3)*.24
  hy=91
  scene(g,g.zone||'swanston')
  const t=1-(g.zoneDuration-g.zoneTime)/3
  if(t>0&&g.nextZone){
    // Bring the skyline in first, then sweep the change down the tracks.
    c=transition.getContext('2d')
    c.save();c.imageSmoothingEnabled=false;c.clearRect(0,0,480,270)
    scene(g,g.nextZone)
    const edge=370*t
    const fade=c.createLinearGradient(0,edge-100,0,edge)
    fade.addColorStop(0,'white');fade.addColorStop(1,'transparent')
    c.globalCompositeOperation='destination-in'
    rect(0,0,480,270,fade)
    c.restore()
    c=ctx;c.drawImage(transition,0,0)
  }
  let [x,y,k]=project(g.x*3.3,0,g.y)
  if(g.fall||g.fell){
    falling(ctx,x,project(g.x*3.3,0)[1],k,g)
    c.restore()
    return
  }
  if(g.mega>0)speedTrail(x,y,g)
  let base=y+(g.y-g.ground)*k
  rect(x-15,base-2,30,5,'#1d163785');rect(x-10,base-4,20,9,'#17143965')
  if(g.danger>0)chase(ctx,x,g)
  runner(ctx,round(x),round(y),round(1.83*k),g)
  c.restore()
}

// Each block of fifteen tree pairs has one flowering tree. Choose its
// position from the world index, never the frame number.
function streetTree(index,d,night=false){
  const block=Math.floor(index/15)
  const slot=(index%15)*2+(d>0?1:0)
  return slot===(block*17+9)%30?blossom:night?nightTree:tree
}
const scenery={}
function nightSky(){
  const gradient=c.createLinearGradient(0,0,0,111)
  gradient.addColorStop(0,'#0d1038');gradient.addColorStop(.66,'#463778');gradient.addColorStop(1,'#ff8171')
  rect(0,0,480,150,gradient)
  for(let i=0;i<180;i++)rect(rand(480),rand(97),1,1,'#e0ccff')
  dot(219,46,17,'#f8a7fa22');dot(219,46,12,'#fee6ee');dot(224,42,10,'#272059')
  for(let i=0;i<47;i++){
    const x=rand(480),w=11+rand(19),y=97-rand(min(79,Math.abs(x-230)*.78+10))
    rect(x,y,w,112-y,'#101637')
    rect(x+2,y-3,w-5,3,'#293161')
    rect(x,y,w,1,'#df609c')
    rect(x+1,y+1,w*.57,111-y,'#24244f')
    for(let l=x+2;l<x+w-2;l+=4)for(let h=y+4;h<107;h+=5){
      rect(l,h,2,2,['#f6bc76','#ffecad','#5088bd','#323261','#3a3e6b'][rand(5)])
    }
  }
}
function arcade(night){
  for(let j=0;j<6;j++){
    const x=j*160,stone=night?['#302d58','#493969','#243764'][j%3]:['#fce0ab','#eea567','#ffedc4'][j%3]
    const trim=night?'#86738e':'#b36b49',h=night?10+rand(65):26+rand(38)
    rect(x,h,160,220-h,stone)
    for(let i=0;i<5;i++){
      let u=x+32*i
      rect(u+1,h,5,134-h,trim)
      rect(u+7,h+13,22,110-h,ink)
      for(let y=h+15;y<112;y+=17){
        for(let k=0;k<2;k++){
          let color=night?['#ffcf83','#ff8e62','#692f69','#334273'][rand(4)]:['#5f84a9','#457194','#66849f'][rand(3)]
          rect(u+9+k*10,y,8,13,color)
          rect(u+9+k*10,y,8,3,'#ffffff40')
        }
      }
      rect(u+5,125,26,4,trim)
    }
    for(let y of [h,h+7,129,137]){
      rect(x,y,160,4,trim);rect(x,y,160,2,night?'#de9e84':cream)
    }
    const neon=night?['#ff658e','#83f7f9','#ffa849'][j%3]:cream
    rect(x,140,160,80,ink)
    rect(x,142,160,20,night?'#392035':[pine,'#842f4b','#1d4360'][j%3])
    label((night?['JAZZ','GRAND','CINEMA','BISTRO','HOTEL','THEATRE']:['MYER','ARCADE','SHOES','EMPORIUM','BOOKS','BOUTIQUE'])[j],x+80,153,135,19,neon)
    for(let i=0;i<8;i++){
      const a=x+i*20
      rect(a,163,20,7,i%2?neon:night?'#512649':'#b23736')
      rect(a+2,173,17,41,night?'#fc8c5e':'#81acbf')
      rect(a+2,173,17,10,night?'#ffdd8f':cream)
      rect(a+6,186,8,9,ink);rect(a+4,194,12,20,night?'#58365b':['#f06553','#ffcc58','#3274a0'][i%3])
    }
    rect(x,216,160,4,trim)
  }
}
function lamp(d,z,night){
  const [a,b,k]=project(6.3*d,z),y=b-5.5*k
  if(Math.abs(a-240)>300)return
  rect(a-.09*k,y,.18*k,5.5*k,ink);rect(a-.2*k,b-.6*k,.4*k,.6*k,ink)
  rect(a-.055*k,y,.05*k,5.3*k,night?'#c399ac':mint)
  rect(a-.58*k,y,1.16*k,.14*k,ink)
  for(let s of [-1,1]){
    const x=a+s*.5*k
    if(night){
      dot(x,y-.38*k,k*.96,'#ffa43c1c')
      dot(x,y-.38*k,k*.65,'#ff9e363e')
    }
    dot(x,y-.38*k,k*.31,ink)
    dot(x,y-.38*k,k*.25,night?'#ffe894':cream)
    dot(x,y-.41*k,k*.16,'#fffffb')
    rect(x-.1*k,y-.83*k,.2*k,.2*k,ink)
  }
  if(!night){
    const u=a+d*.1*k
    rect(u,y+.4*k,d*.94*k,2.1*k,'#b82854')
    rect(u,y+2.39*k,d*.94*k,.1*k,sun)
    label('M',u+d*.47*k,y+1.35*k,k*.78,k*1.03,cream)
  }
}
function parkSide(g,d){
  for(let i=19;i>=0;i--){
    const z=i*7-g.distance%7
    if(z<-3.5)continue
    let [a,b,k]=project(d*13,z)
    const index=i+Math.floor(g.distance/7)
    seed=51000+index*467+d*887
    strip(d*10.8,d*8.5,z,z+2.6,0,0,'#47874179')
    for(let j=0;j<15;j++){
      const local=z+rand(69)*.1
      strip(d*(10.9+rand(80)*.1),d*(.2+rand(9)*.1),local,local+.18,0,0,j%3?'#64ac4f':'#e1e96a')
    }
    c.drawImage(streetTree(index+28,d),round(a-4*k),round(b-9*k),round(8*k),round(9*k))
    const [u,v,s]=project(8*d,z+2)
    rect(u-s,v-.5*s,2*s,.5*s,pine)
    rect(u-s,v-.63*s,2*s,.25*s,'#6ba238')
    for(let j=-3;j<=3;j++)dot(u+j*s*.28,v-s*(.6+.08*(j%2)),.09*s,j%2?'#ff6059':'#fff581')
  }
}
function district(g,zone){
  const night=zone==='collins',park=zone==='stkilda',mall=zone==='bourke'
  if(!scenery[zone]){
    seed=night?8301:park?5124:332
    scenery[zone]={
      backdrop:sprite(480,150,night?nightSky:()=>buildSky(zone)),
      walls:park?null:sprite(960,220,()=>arcade(night))
    }
  }
  const {backdrop,walls}=scenery[zone]
  c.drawImage(backdrop,round(-offset*1.8)-3,hy-107,486,150)
  const span=(x,w,col)=>strip(x,w,-4,200,0,0,col)
  rect(0,hy+6,480,270,night?'#382942':park?'#9cce58':'#ffc768')
  span(-5.1,10.2,night?'#343053':park?'#91a374':'#edaf51')
  if(mall){
    for(let i=0;i<39;i++){
      let z=i*1.1-3-g.distance%1.1
      const row=i+Math.floor(g.distance/1.1)
      seed=321+row*4187
      for(let j=-6;j<6;j++){
        let u=(j+.5*(row%2))*1.65
        strip(u,1.61,z,z+1.065,0,0,['#f6c568','#f6bb5b','#ffd77b','#ffc560'][rand(4)])
        strip(u,1.61,z+1.02,z+1.065,0,0,'#ffecaa')
      }
    }
  }
  for(let i=-1;i<=1;i++){
    if(!mall)span(i*3.3-1.48,2.96,night?'#222643':'#919080')
    for(let d of [-1,1]){
      const p=3.3*i+d*.79
      span(p-.13,.26,night?'#646897':mall?'#ba7c3e':'#5d6863')
      span(p-.07,.14,ink);span(p,.055,night?'#aad4ff':cream)
    }
  }
  for(let d of [-1,1]){
    if(night){
      span(d*5,.14*d,'#ffb57b')
      span(d*5.15,3.6*d,'#4c435c')
      for(let l=0;l<4;l++){
        const z=l*21+12.08-(g.distance+(d<0?9.45:0))%21
        if(z<-3)continue
        for(let j=0;j<21;j++){
          let p=z-j*.29
          if(p<-3.4)break
          const width=.35+.72*Math.abs(Math.sin(j*16.7))
          strip(d*(6.28-j*.038-width/2),d*width,p,p+.16,0,0,j%3?'#ffb87173':'#ffec9399')
        }
      }
      for(let i=0;i<72;i++){
        let z=i*.57-3-g.distance%.57
        seed=9871*(3000+i+Math.floor(g.distance/.57))+d*7333
        let p=rand(25)/10
        strip((p+3.1)*d,rand(8)*.13*d,z,z+.19,0,0,i%3?'#ffb35155':'#47f4ff6e')
        strip((p-.6)*d,rand(5)*.14*d,z+.18,z+.31,0,0,'#c2619b44')
      }
    }
    if(park){
      span(d*5,1.3*d,'#e5cd9f')
      span(d*6.3,.12*d,cream)
      span(d*8.7,2.4*d,'#e4c295')
      parkSide(g,d)
    }else{
      for(let i=16;i<=240;i++){
        let k=i/(8.7-offset*d),z=228/k-6.6
        let u=Math.floor((g.distance+z+45*d)*16+9600)%960
        if(d>0)u=959-u
        c.drawImage(walls,u,0,1,220,240+d*i-(d>0?1:0),round(hy+(eye-13.75)*k),1,round(13.75*k))
      }
    }
    const spacing=park?7.5:night?21:17, distance=g.distance+(d<0?spacing*.45:0)
    for(let i=12;i>=0;i--){
      const z=i*spacing+2-distance%spacing
      if(!park&&z+spacing*.48>-3)lamp(d,z+spacing*.48,night)
      if(z<-3.7)continue
      let [x,y,s]=project((park?6.9:7.2)*d,z)
      let w=(park?8.7:night?4.6:3.4)*s,h=(park?10.1:night?6.3:4.8)*s
      strip(d*7,d*(park?-4.6:-2.25),z,z+(park?2.2:.85),0,0,'#171a4a44')
      const index=i+Math.floor(distance/spacing)
      c.drawImage(streetTree(index,d,night),round(x-w/2),round(y-h),round(w),round(h))
      if(park){
        const [a,b,k]=project(7*d,z+3.5)
        rect(a-.78*k,b-.92*k,1.56*k,.48*k,'#7e4025')
        rect(a-.78*k,b-.85*k,1.56*k,.08*k,'#e9a749')
        rect(a-.84*k,b-.5*k,1.68*k,.14*k,'#bf6435')
        for(const f of [-1,1])rect(a+f*.65*k,b-.38*k,.09*k,.38*k,ink)
      }
    }
  }
}
