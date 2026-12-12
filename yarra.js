import {waterCuts} from './game.js'
// Princes Bridge and the Arts Centre in the evening.
const {round, floor, max, min, sin, cos, abs} = Math
const plum='#30223f', bronze='#713b3c', apricot='#ffb56e', glow='#fff1bb'
let skyline, tree, seed
function rand(n){seed=seed*16807%2147483647;return floor(seed*n/2147483647)}
function panorama(ctx,{sprite,rect,dot,quad}){
  seed=271
  skyline=sprite(500,116,()=>{
    const sky=ctx.createLinearGradient(0,0,0,91)
    sky.addColorStop(0,'#bc84bb')
    sky.addColorStop(.45,'#fa8e88')
    sky.addColorStop(1,'#ffcd72')
    rect(0,0,500,116,sky)
    for(let i=0;i<38;i++){
      const x=rand(500),y=rand(77)
      for(let j=0;j<18;j++){
        const d=rand(55)
        rect(x+d,y+rand(4)-d*.21,4+rand(12),1+rand(2),'#ffd58d4a')
      }
    }
    dot(274,74,17,'#ffda7566');dot(274,74,11,glow)
    rect(258,78,34,1,'#ffd895')
    for(let layer=0;layer<2;layer++){
      for(let x=-5;x<500;x+=8+rand(9)){
        const w=10+rand(12), h=11+rand(min(60,abs(x-265)*.43)), y=95-h+layer*9
        if(abs(x-380)<34 || (x>234&&x<293))continue
        const dark=layer?'#463455':'#855581', light=layer?'#785270':'#bd7587'
        rect(x+2,y-3,w-5,4,dark)
        rect(x,y,w,h,dark);rect(x,y,w*.6,h,light)
        for(let v=y+2;v<94;v+=4){
          rect(x+1,v,w-2,2,dark)
          for(let u=x+1;u<x+w-2;u+=3)if(!rand(4))rect(u,v,2,1,apricot)
        }
        rect(x,y,1,h,'#f79d7a')
      }
    }
    // Eureka Tower's gold crown and vertical white fins.
    rect(142,17,23,74,'#543959');rect(143,17,12,74,'#926389')
    rect(142,17,13,8,apricot);rect(142,25,13,2,'#ef4a41')
    for(let x of [145,150,154])rect(x,9,1,81,'#ffc99b')
    for(let y=20;y<90;y+=4)rect(156,y,7,1,'#cb8486')
    rect(157,13,5,4,plum)
    // The spire's curved lattice flares into the tent roof.
    rect(380,9,1,51,plum);dot(380,10,1,glow)
    for(const d of [-1,1]){
      for(let i=0;i<54;i++){
        const w=1+28*(i/54)**4
        rect(380+d*w,23+i,2,1,'#823f59')
        rect(380+d*(w-1),23+i,1,1,glow)
        rect(380+d*w*.46,23+i,1,1,bronze)
        if(i%5===0)rect(380-w,23+i,2*w,1,'#c16662')
      }
      quad(380,62,1,380+31*d,77,1,glow)
    }
    quad(380,63,1,347,81,67,'#864660')
    for(let i=-3;i<=3;i++)quad(380,63,1,380+i*10,81,1,apricot)
    rect(348,79,65,13,bronze)
    for(let i=350;i<413;i+=5)rect(i,81,3,9,apricot)
    for(let x=0;x<500;x+=5){
      if(x>196&&x<301)continue
      dot(x,92,6+rand(7),'#61334a');dot(x,89,3+rand(6),'#895042')
    }
    rect(0,91,500,26,'#af625c')
    rect(0,91,500,3,'#ffe092')
    for(let x=70;x<445;x+=60){
      for(let j=-30;j<=30;j++){
        const h=round(3+12*(j/30)**2)
        rect(x+j,86,1,h+2,plum);rect(x+j,86,1,h,'#915466')
      }
      rect(x+26,84,8,19,plum);rect(x+27,84,4,17,'#a06570')
      rect(x+29,74,2,11,plum)
      dot(x+30,74,3,plum);dot(x+30,74,2,glow)
    }
    rect(90,83,320,4,plum);rect(90,84,320,1,apricot)
    for(let x=90;x<410;x+=3)rect(x,81,1,2,bronze)
    rect(90,81,320,1,bronze)
  })
  tree=sprite(64,64,()=>{
    rect(30,32,5,32,plum);rect(33,33,1,30,apricot)
    for(let i=0;i<7;i++)quad(31,55,3,6+rand(52),25,1,plum)
    for(let i=0;i<65;i++){
      const x=9+rand(45),y=38-i*.47+rand(7)+abs(x-32)*.3
      dot(x,y,8,'#453342');dot(x,y-3,6,'#69503a');dot(x,y-5,4,'#a76432')
      for(let j=0;j<6;j++)rect(x-6+rand(11),y-9+rand(6),2,2,rand(2)?'#d58d37':'#8d502d')
    }
  })
}

export function river(ctx,g,api){
  const {rect,strip,project,hy,offset,panel,dot}=api
  if(!skyline)panorama(ctx,api)
  ctx.drawImage(skyline,round(-10-offset*1.5),hy-91)
  const time=g.time+(g.fall||0)
  const water=ctx.createLinearGradient(0,hy,0,270)
  water.addColorStop(0,'#e9b88c')
  water.addColorStop(.14,'#6fb6c4')
  water.addColorStop(.5,'#2086a2')
  water.addColorStop(1,'#104368')
  rect(0,hy+10,480,179,water)
  // Thin crests in the distance become wider, broken wavelets nearby.
  // Keep the sky reflection anchored beneath the sun as the camera moves.
  seed=3445
  for(let i=0;i<1050;i++){
    const depth=rand(168)+10
    const scale=.4+depth/118
    const x=rand(480)+sin(time*2.7+i)*scale*3
    const y=hy+depth+cos(time*1.8+i)*scale
    const width=(3+rand(12))*scale
    const sunlit=abs(x-264+offset*1.5+sin(depth*7+time)*7)<depth*.19+rand(17)
    const shade=rand(3)
    const color=sunlit?['#fff9aa','#ffc588','#f7be7688'][shade]:['#a3fff578','#09496988','#7bdddf80'][shade]
    rect(x,y,width,scale+.4,color)
    if(i%3===0)rect(x+width*.74,y-scale,width*.5,scale,color)
    if(i%7===0)rect(x+width*.35,y+1.5*scale,width*.7,1,'#e9fff9ab')
  }
  for(const d of [-1,1])strip(20*d,60*d,1,98,1,1,'#673643')
  for(const d of [-1,1]){
    const at=(z,h)=>project(d*13,z,h)
    panel(plum,at(1,-.4),at(1,1.1),at(98,1.1),at(98,-.4))
    panel('#ae6e65',at(1,0),at(1,.93),at(98,.93),at(98,0))
    strip(13*d,7*d,1,98,1,1,'#e69674')
    strip(13*d,.19*d,1,98,1,1,glow)
    for(let i=11;i>=0;i--){
      const z=9*i+8-(g.distance%9)
      const [x,y,s]=project(15*d,z,1)
      strip(13.1*d,7*d,z-1,z+1,1,1,'#ae5a52')
      ctx.drawImage(tree,round(x-3*s),round(y-6*s),round(6*s),round(6*s))
      const [a,b,k]=project(13.4*d,z,1)
      rect(a-.08*k,b-3*k,.16*k,3*k,plum)
      dot(a,b-3*k,.48*k,'#ffbd5550');dot(a,b-3*k,.22*k,glow)
      for(let j=0;j<10;j++)rect(a+sin(g.time*2+j)*k*.38,b+k*(1.6+j*.27),.6*k,1,'#ffd27593')
    }
  }
  const cuts=waterCuts(g).concat(g.objects.filter(o=>o.type==='void'))
  for(let lane=-1;lane<=1;lane++){
    const x=3.3*lane
    // Clip the planks, supports and outer handrails against the same
    // water intervals used by collision detection. Overlapping cuts merge.
    const spans=[]
    let start=-4
    for(const cut of cuts.filter(o=>o.x===lane).sort((a,b)=>a.z-b.z)){
      if(cut.z>95)break
      if(start<cut.z)spans.push([start,cut.z])
      start=max(start,cut.z+cut.length)
    }
    if(start<95)spans.push([start,95])
    for(const [lo,hi] of spans){
      const plank=(l,w,a,b,col)=>{
        a=max(a,lo);b=min(b,hi)
        if(b>a)strip(x+l,w,a,b,0,0,col)
      }
      strip(x-1.34,2.68,lo,hi,0,0,plum)
      strip(x-1.29,2.58,lo,hi,0,0,'#b76950')
      for(let i=0;i<79;i++){
        const z=i*.68-3.5-g.distance%.68
        if(z+.68<=lo||z>=hi)continue
        const index=i+floor(g.distance/.68)
        seed=1391+index*377+(x+3.3)*100
        plank(-1.27,2.54,z,z+.64,['#bf7556','#cb805f','#ca7852','#b96950'][index%4])
        plank(-1.27,2.54,z,z+.06,'#8a4541')
        if(z>19)continue
        plank(-1.27,2.54,z+.06,z+.1,'#f6a76d')
        for(const d of [-1,1])plank(1.13*d-.035,.07,z+.3,z+.39,bronze)
        for(let j=0;j<3;j++){
          const v=z+.14+rand(41)*.01
          plank(-1.1+rand(169)*.01,.15+rand(43)*.01,v,v+.03,'#873e3a69')
        }
      }
      for(const d of [-1,1])strip(x+1.26*d-.03,.06,lo,hi,0,0,apricot)
      if(lane){
        for(const h of [.45,.92]){
          strip(4.7*lane,.18*lane,lo,hi,h,h,plum)
          strip(4.7*lane,.12*lane,lo,hi,h+.04,h+.04,apricot)
        }
        for(let i=23;i>=0;i--){
          const z=i*3-g.distance%3
          if(z<lo||z>hi)continue
          const [u,v,k]=project(4.76*lane,z)
          rect(u-.11*k,v-1.1*k,.22*k,1.3*k,plum)
          rect(u-.08*k,v-1.08*k,.1*k,1.2*k,apricot)
          rect(u-.11*k,v-1.1*k,.22*k,.06*k,apricot)
        }
      }
      // End grain, beams and the line of foam where waves hit the wood.
      for(const edge of [lo,hi]){
        if(edge<-2||edge>=70)continue
        const [u,v,k]=project(x,edge),w=1.34*k
        if(edge===lo){
          rect(u-w,v,w*2,.28*k,plum)
          rect(u-w+.09*k,v,w*2-.18*k,.18*k,bronze)
          for(let j=-2;j<=2;j++)rect(u+j*k*.56-.04*k,v,k*.08,.28*k,plum)
        }
        for(let j=0;j<19;j++){
          const a=u-w+2*w*j/19,b=v+k*((edge===lo?.28:-.12)+sin(j*4.2+time*6)*.07)
          rect(a,b,k*.17,max(1,k*.09),'#8bf3ee')
          if(j%3)rect(a,b-.04*k,k*.12,1,'#ffffff')
        }
      }
    }
  }
}

// A compact crown at impact breaks into droplets above an expanding ring.
export function splash(x,y,t,{rect,dot,quad}){
  const phase=min(1,t*1.32)
  for(let j=0;j<2;j++){
    const radius=5+39*max(0,t-.18*j)
    for(let i=0;i<52;i++){
      const angle=i*.121
      if((i+j)%4===0)continue
      const a=x+radius*cos(angle),b=y+radius*.22*sin(angle)
      rect(a-1,b,3,1,j?'#64e5ec':'#deffff')
    }
  }
  for(let i=0;i<24;i++){
    const d=i%2?1:-1
    const u=x+d*(5+(i*13%31+10)*phase)
    const height=(9+i*17%35)*4*phase*(1-phase)
    const v=y-height+sin(i*4)*3
    if(i%3===0&&phase<.78){
      quad(u,v,3,x+d*9,y,7,'#68d9ed')
      quad(u,v,2,x+d*10,y,3,'#d6fffc')
    }
    if(phase<1){
      dot(u,v,1+(i%3),'#6bdfff')
      dot(u,v-1,1,'#f3ffff')
    }
    if(t<.91){
      const a=x+d*(i*13%23)*(1+t)
      rect(a,y+sin(i*4)*3,4,2,'#dbffff')
    }
  }
}

export function ferry(ctx,g,o,{project,panel,strip,offset,dot,rect,label}){
  // The roof must reach below the viewport after the bow passes.
  const x=o.x*3.3,z=max(-5.25,o.z),end=o.z+o.length
  if(end<=z)return
  const white='#fff0dd', gold='#ffad25', navy='#263057', shadow='#e9acad'
  const d=x>offset?-1:1
  // Narrow the saloon slightly at roof height so an adjacent lane's
  // camera can still see the side panel when passing the ferry.
  const side=(u,h)=>project(x+d*(1.43-.047*h),u,h)
  function wall(a,b,h,H,col){
    a=max(z,a);b=min(end,b)
    if(a<b)panel(col,side(a,h),side(a,H),side(b,H),side(b,h))
  }
  strip(x-1.62,3.24,z-.95,end,0,0,'#0b354d84')
  // Broken lines of foam flank the hull, then fan out in its wake.
  for(const s of [-1,1]){
    for(let i=0;i<54;i++){
      const v=o.z+(i*.55+g.time*4)%29
      if(v<-3.5||v>end+5)continue
      const swell=sin(i*4.5+g.time*4)*.075
      const u=x+s*(1.45+swell+.15*max(0,v-end))
      strip(u,s*.14,v,v+.42,.01,.01,'#97eff0')
      strip(u+s*.07,s*.09,v,v+.19,.03,.03,'#fffde9')
    }
    for(let i=0;i<14;i++){
      const v=o.z-1.4+i*.125
      if(v<-3.5)continue
      const u=x+s*(.23+i*.095)
      strip(u,s*.25,v,v+.19,.02,.02,'#b5fbff')
    }
  }
  wall(z,end,0,3,plum)
  wall(z,end,.26,2.93,shadow)
  wall(z,end,.31,1.17,'#d7692a')
  wall(z,end,1.3,2.68,navy)
  for(let u=o.z;u<end;u+=1.75){
    wall(u,u+.1,1.3,2.68,shadow)
    wall(u+.19,u+1.65,1.98,2.51,'#536289')
    wall(u+.24,u+.37,1.54,2.51,'#88a9c2')
    wall(u+.48,u+1.42,.6,.75,gold)
  }
  strip(x-1.31,2.62,z,end,3,3,plum)
  strip(x-1.28,2.56,z,end,3,3,white)
  for(const s of [-1,1]){
    strip(x+1.14*s,.11*s,z,end,3,3,shadow)
    strip(x+1.08*s,.05*s,z,end,3,3,'#ffffff')
    strip(x+1.49*s,.12*s,z,end,0,0,'#ffd5cb')
  }
  if(o.z < -5.25)return
  const at=(u,h)=>project(x+u*(1.43-.047*h-max(0,1.23-h)*.39),z-max(0,1.14-abs(u))*.64-max(0,2.8-h)*.14,h)
  // Join the narrowing bow to the straight saloon wall.
  for(const [lo,hi,col] of [[0,.34,navy],[.34,1.23,'#da7427'],[1.23,3,shadow]]){
    panel(col,side(z,lo),side(z,hi),at(d,hi),at(d,lo))
  }
  function face(l,r,lo,hi,col){
    panel(col,at(l,lo),at(l,hi),at(r,hi),at(r,lo))
  }
  for(const s of [-1,1]){
    face(0,s,0,1.28,plum);face(0,s*.96,.12,1.28,navy)
    face(0,s*.98,.34,1.28,s===1?'#e58224':gold)
    face(0,s*.98,1.14,1.27,white)
    face(0,s,1.26,2.87,plum)
    face(0,s*.97,1.28,2.85,white)
    face(0,s,2.76,3,shadow)
    face(0,s,2.91,3,white)
    panel(white,at(0,3),at(s,3),project(x+s*1.29,z,3),project(x,z,3))
    for(let i=0;i<2;i++){
      const l=(.026+i*.48)*s, r=l+.43*s
      face(l,r,1.35,2.69,plum)
      face(l+.02*s,r-.02*s,1.42,2.59,navy)
      face(l+.02*s,r-.02*s,1.86,2.59,'#485987')
      face(l+.02*s,r-.02*s,2.4,2.59,'#6978a0')
      panel('#d4deff56',at(l+.08*s,1.48),at(l+.23*s,2.59),at(l+.32*s,2.59),at(l+.17*s,1.48))
    }
    const [a,b,k]=at(s*.73,.82)
    dot(a,b,.348*k,bronze);dot(a,b,.31*k,'#fd5523')
    for(let i=0;i<4;i++)dot(a+sin(i*1.57)*k*.22,b+cos(i*1.57)*k*.22,.09*k,white)
    dot(a,b,.15*k,bronze)
    for(let j=0;j<23;j++){
      const [u,v,t]=project(x+s*.082*j,z-1+j*.051,.05+abs(sin(j*.31+g.time*7))*.09)
      dot(u,v,.11*t,'#78d6e4');dot(u,v-.05*t,.075*t,white)
    }
  }
  const [a,b,k]=at(0,.67)
  label('YARRA',a,b,k*.82,.22*k,plum)
}

export function crate(ctx,g,o,{project,strip,panel,rect,quad,offset}){
  const z=max(-4,o.z),end=o.z+o.length,x=o.x*3.3
  if(end<=z)return
  const d=x>offset?-1:1, h=o.stack?2.55:.91
  const side=(a,b)=>project(x+d*1.24,a,b)
  panel(bronze,side(z,0),side(z,h),side(end,h),side(end,0))
  for(let i=0;i<h-.01;i+=o.stack ? .85 : .91){
    panel(plum,side(z,i),side(z,i+.065),side(end,i+.065),side(end,i))
  }
  strip(x-1.24,2.48,z,end,h,h,plum)
  strip(x-1.17,2.34,z,end-.04,h,h,'#b35730')
  for(let j=-4;j<=4;j++)strip(x+j*.24-.1,.2,z,end-.04,h,h,'#e18948')
  if(o.z<-.45)return
  const [a,b,k]=project(x,z)
  for(let i=0;i<(o.stack?3:1);i++){
    for(const s of [-1,1]){
      const left=a+(s*.62-.62)*k,top=b-k*(h-.85*i)
      const box=(l,t,w,H,col)=>rect(left+l*k,top+t*k,w*k,H*k,col)
      box(0,0,1.24,.92,plum)
      box(.05,.045,1.14,.8,'#e98944')
      box(.14,.14,.96,.62,bronze)
      for(let j=0;j<5;j++)box(.18+j*.18,.17,.15,.56,'#a64c29')
      for(const dir of [-1,1]){
        const u=left+k*(.54+.41*dir),v=left+k*(.54-.41*dir)
        quad(u,top+.11*k,.17*k,v,top+.78*k,.17*k,bronze)
        quad(u,top+.11*k,.12*k,v,top+.78*k,.12*k,'#f79640')
      }
      box(.05,.05,1.14,.04,apricot)
      for(const l of [.07,1.12])for(const t of [.09,.77])box(l,t,.05,.05,plum)
    }
  }
}
