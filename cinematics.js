import {draw} from './render.js'
import {biteTimes} from './audio.js'

export const INTRO_DURATION=biteTimes.dash+1.2, CATCH_DURATION=1.5
const ink='#130f28', white='#fffbea', gold='#ffdc29', red='#ff3926'
const skin='#ffbf85', shadow='#d86349', fur='#f49a27', cream='#ffe3a6', rust='#b84919'
const {sin,cos,PI,abs,max,min,round}=Math
const unit=n=>max(0,min(1,n))
const ease=n=>1-(1-unit(n))**3
let c
function pose(x,y,s,paint){
  c.save()
  c.translate(round(x),round(y));c.scale(s,s)
  paint()
  c.restore()
}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function shape(color,border,...v){
  c.beginPath();c.moveTo(v[0],v[1])
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.closePath()
  if(border){c.strokeStyle=ink;c.lineWidth=border*2;c.stroke()}
  c.fillStyle=color;c.fill()
}
function oval(x,y,r,h,color,border=0){
  c.beginPath();c.ellipse(x,y,r,h,0,0,PI*2)
  if(border){c.strokeStyle=ink;c.lineWidth=border*2;c.stroke()}
  c.fillStyle=color;c.fill()
}
function line(color,w,...v){
  c.beginPath();c.moveTo(v[0],v[1])
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function limb(color,w,...v){
  c.lineCap='round';line(ink,w+2,...v);line(color,w,...v);c.lineCap='butt'
}
function text(str,x,y,size,col){
  c.font='italic 900 '+size+'px "Barlow Condensed", sans-serif'
  c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y)
}

// Local coordinates run from the crown to the soles. The face keeps
// looking back at the dog while the shoulders swing into the sprint.
function kid(x,y,s,t,shock,run=0){
  const beat=sin(t*22)*run, bob=run?abs(beat)*-4:sin(t*8)
  pose(x,y-102*s,s,()=>{
    for(const d of [-1,1]){
      const a=d*beat, foot=d*8+a*23, heel=96-max(0,-a)*12-abs(beat)*2
      const knee=d*7+max(0,a)*13
      limb(skin,6,d*6,68+bob,knee,81+bob-abs(a)*5,foot,heel)
      limb(white,7,foot,heel,foot+(knee-foot)*.39,heel-6)
      line('#546399',2,foot-3,heel-5,foot+3,heel-5)
      const dir=run?1:d
      shape(white,1,foot-4*dir,heel-2,foot+3*dir,heel-2,foot+8*dir,heel+2,foot+8*dir,heel+5,foot-4*dir,heel+5)
      line('#596696',1.5,foot-3*dir,heel+3,foot+7*dir,heel+3)
    }
    c.translate(0,bob)
    const lean=shock*4+run*5
    shape('#364286',1.3,-11,59,12,58,15,74,3,76,0,69,-2,76,-15,74)
    shape('#20224b',0,-11,60,12,58,12,66,0,65,-13,71)
    line('#7284d0',1,-13,72,-4,73)
    function arm(d){
      const elbow=d*(15+shock*4)-beat*d*5
      const wrist=run?d*16-beat*d*14:d*(12+shock*13)
      const height=run?46+beat*d*7:64-shock*32
      limb(skin,5,elbow,54-shock*6,wrist,height)
      oval(wrist,height,3.6,4,skin,1)
      line(shadow,1,wrist-2,height+2,wrist+1,height+2)
      limb('#c22029',9,d*9+lean,44,elbow,52-shock*5)
      limb(red,7,d*9+lean,43,elbow,50-shock*5)
    }
    arm(-1)
    shape(red,1.2,-12+lean,42,-4+lean,36,10+lean,38,14,59,12,63,-11,63,-13,59)
    shape('#ba192a',0,-11,55,-3,59,9,50,13,59,11,62,-10,62)
    shape('#fa2b26',1,-12+lean,39,1+lean,35,13+lean,36,17+lean,44,6+lean,49,-4+lean,46)
    line('#ff8750',1.7,lean-10,39,lean+8,41,lean+12,39)
    line(ink,4.5,-10+lean,42,10,61)
    line('#239282',2.6,-10+lean,42,10,61)
    shape('#126063',1,3,58,14,55,17,65,6,68)
    shape('#32b999',.65,3,58,14,55,15,60,5,63)
    box(9,60,2,3,cream)
    arm(1)
    c.translate(lean,shock?-1:0)
    shape(skin,1.3,-15,17,10,14,12,28,7,35,-3,40,-10,38,-15,33,-18,32,-16,29)
    shape(shadow,0,6,23,13,23,9,33,-2,39,4,32)
    oval(10,28,4,5,skin,1)
    line(shadow,1.5,9,27,11,26,10,29)
    for(const d of [-1,1]){
      const u=d<0?-12:-2
      const h=shock?5.3:3.9, w=d<0?3.1:4.4
      oval(u,26,w,h,white,.7)
      oval(u-1.5,26,shock?1:2,shock?1.8:3.6,ink)
      if(!shock){
        oval(u-1.5,27.7,1.3,1,'#9d5629')
        oval(u-2.2,24.8,.7,.8,white)
      }
      line(ink,1.6,u-w,22-shock*3,u+.7,22-shock*5,u+w,20-shock*2)
      for(let i=0;i<3;i++)line('#f78d68',.65,u+i*1.5,31,u+i*1.5-1,32)
    }
    if(shock){
      oval(-8,35,3.7,3.4,'#702341',.8);oval(-8,36.5,2.4,1.1,'#ff8490')
      box(-10.4,32.5,4.7,1.2,white)
    }else shape(white,.65,-11,34,-4,33,-7,36,-9,36)
    shape('#141427',1.3,-15,24,-20,19,-16,18,-23,12,-14,13,-18,5,-8,9,-8,2,-1,7,8,0,7,7,19,3,14,12,24,12,17,18,22,23,14,22,15,28,10,24,7,29,4,17,-2,22,-2,16,-9,21,-8,16)
    shape('#303257',0,-18,13,-10,15,-13,9,-5,13,-5,6,0,10,5,5,4,11,14,7,10,13,18,14,12,17,5,13,4,16,-3,13,-9,16)
    shape('#7774b9',0,-13,14,-7,14,-9,11,-2,14,-6,13,-9,15)
    shape('#6f6bbb',0,1,11,7,9,5,12,11,10,8,13)
    if(shock){
      shape('#78e5ff',.7,14,22,18,26,17,29,14,28)
      oval(16,26,1,1,white)
    }
  })
}

// The hinge of the lower jaw stays at the cheek. Teeth and tongue move
// with the mandible while the upper muzzle and the nose stay together.
function dogHead(open,blink){
  shape(fur,1.3,-20,-8,-24,-28,-17,-25,-8,-14,3,-15,14,-29,15,-8,21,-3,15,-3,21,6,15,7,23,17,13,17,15,24,4,19,-8,26,-7,20,-22,26,-19,18,-32,21,-25,11,-33,9,-23,4,-31,-2)
  shape('#ffcc78',.7,-20,-10,-22,-25,-15,-17,-12,-9)
  shape(rust,0,-20,-12,-19,-19,-14,-11)
  shape(cream,.6,7,-13,13,-25,12,-10)
  shape('#ffbf48',0,-26,0,-16,-3,-18,-8,-10,-6,-6,-13,-6,-8,1,-11,10,-7,-5,-5,-13,4,-11,0,-20,5)
  shape(cream,0,-21,9,-8,6,-1,-2,12,0,14,10,5,18,-4,23,-3,17,-19,22,-14,14,-27,18,-18,11)
  for(const [u,v,r] of [[12,-3,4.8],[2,-2,6.8]]){
    oval(u,v,r,blink?.7:r*1.22,white,.8)
    if(!blink){
      oval(u+r*.56,v,1.35,2.15,ink)
      oval(u+r*.56-.4,v-.8,.45,.6,white)
    }
    line(ink,1.3,u-r+1,v-r-2,u-1,v-r-4,u+3,v-r-3)
  }
  c.save()
  c.translate(-2,8)
  const angle=.08+open*1.02
  shape('#541633',1,0,0,30,-4,28*cos(angle),28*sin(angle),4,9,-2,4)
  if(open>.18){
    shape('#9a3040',0,0,2,12,4,14,open*11,4,7)
    oval(11,4+open*6,6*open,4*open,'#fe7480')
  }
  c.rotate(angle)
  shape(cream,1,-2,0,4,3,25,-1,30,-4,29,0,23,4,5,8,0,6)
  shape('#e29a47',0,4,6,20,3,8,7)
  for(let i=0;i<4;i++){
    const a=9+i*4,b=2-i*.75
    shape(white,.48,a,b,a+2,b-(i===3?5:2.5),a+3.4,b-.5)
  }
  c.restore()
  for(let i=0;i<5;i++){
    const a=2+i*4.5,b=8-i*.85
    shape(white,.5,a,b,a+1.6,b+(i===4?6:3.5),a+4,b-.5)
  }
  shape(cream,.95,-7,10,-3,5,5,3,12,0,26,-4,32,-1,30,4,23,6,5,9,0,8)
  shape(white,0,1,5,11,1,24,-2,20,0,5,5)
  oval(29,0,5,4,ink);oval(30,-1,2,1,'#75627a')
  for(const a of [11,15,19])oval(a,4-a%3,.7,.6,rust)
}
function dog(x,y,s,t,open,run=0){
  const kick=sin(t*21)*run, bob=run?-abs(kick)*5:sin(t*12)*1.2
  pose(x,y-53*s,s,()=>{
    c.translate(0,bob)
    const wag=sin(t*19)*8
    shape(fur,1,-38,10,-54,7,-64,3+wag,-76,5+wag,-63,13+wag,-47,17,-39,16)
    shape(cream,0,-74,5+wag,-61,4+wag,-64,8+wag,-59,8+wag,-64,12+wag)
    for(const d of [-1,1]){
      for(const fore of [0,1]){
        const u=fore?-4:-42
        const foot=u+kick*d*(fore?20:-19)+(fore?4:-4)+d*5
        const tip=50-bob-abs(kick)*7-(d<0?2:0)
        limb(d===1?fur:rust,6,u,20,u+(fore?-2:6),34,foot,tip-2)
        oval(foot+1.5,tip,5,2.8,cream,1)
        line(rust,1,foot+3,tip,foot+4,tip+2)
      }
    }
    shape(fur,1.2,-48,23,-45,12,-33,7,-36,4,-23,8,-24,5,-5,6,5,20,-5,33,-10,29,-16,31,-25,26,-37,26,-42,34)
    shape(cream,0,-37,25,-28,21,-20,24,-21,20,-10,25,-3,19,3,21,-5,31,-11,27,-15,30,-24,25)
    c.translate(1,0)
    dogHead(open,false)
  })
}

// Side elevation of a green and cream W class at the stop.
function stop(t,scroll=0){
  box(0,0,480,270,'#72cdeb')
  for(let i=-1;i<12;i++){
    const x=i*52-(scroll*.2)%52,h=22+18*sin(i*45)
    box(x,h,48,90,'#7c96c3')
    for(let j=h+4;j<75;j+=6)box(x+2,j,40,3,'#cce7f8')
  }
  line(ink,2,0,11,480,17)
  c.save()
  c.translate(-round((scroll*.54+t*16)%168),0)
  box(-2,51,720,140,ink)
  box(-2,41,720,11,'#ffe0a0')
  box(-2,42,720,3,white)
  box(-2,54,720,8,'#105041')
  for(let i=0;i<5;i++){
    const a=i*168
    box(a,63,166,66,'#ffbb64')
    for(let b=a+4;b<a+157;b+=41){
      box(b,66,37,61,ink);box(b+2,68,33,57,'#314468')
      box(b+2,68,33,31,'#6292ae')
      shape('#96c2d9',0,b+3,94,b+17,68,b+27,68,b+9,100,b+3,100)
      box(b,90,37,3,ink)
      oval(b+22,109,6,7,'#1e2741');oval(b+22,124,11,9,'#1e2741')
    }
    box(a,130,167,49,'#147353')
    box(a,136,167,3,cream);box(a,171,167,3,cream)
    if(i%2)text('928',a+82,154,14,cream)
    else{
      box(a+53,145,58,19,'#075340');text('CITY',a+82,154,14,cream)
    }
  }
  c.restore()
  box(0,180,480,8,'#51506a');box(0,188,480,82,'#d69875')
  box(0,190,480,5,gold);box(0,196,480,74,'#e4b899')
  for(let y=202;y<271;y+=14){
    box(0,y,480,1,'#ad7668')
    for(let i=-1;i<10;i++)box(i*62-((scroll+y*2)%62),y,1,14,'#bd8b7a')
  }
  const u=76-round(scroll)
  box(u,12,9,196,ink);box(u+2,12,4,196,'#538683')
  box(u-50,16,139,37,ink);box(u-48,18,135,33,'#007953')
  box(u-48,18,135,3,'#70da89')
  text('SWANSTON ST',u+19,34,22,white)
  box(u-24,58,54,72,ink);box(u-22,60,50,68,white)
  box(u-20,63,46,15,'#00814f');text('TRAM',u+3,70,13,white)
  for(let j=0;j<6;j++)box(u-17,82+j*7,j%2?30:40,3,'#6d8892')
  box(u-13,201,34,8,ink)
}

// Hand-drawn katakana paths keep both names readable without CJK fonts.
const kana={
  ガ:[[0,5,14,5,13,15,9,15],[7,0,6,9,4,13,1,16],[12,-2,14,1],[16,-2,18,1]],
  ブ:[[0,4,14,4,12,9,9,13,3,16],[11,-2,13,1],[15,-2,17,1]],
  ッ:[[3,7,5,11],[8,6,9,10],[15,6,13,12,8,16]],
  '！':[[8,0,8,11],[8,13,8,16]],
  サ:[[0,5,16,5],[4,1,4,10],[12,0,12,8,10,13,6,16]],
  ー:[[0,8,15,8]],
  フ:[[0,3,15,3,13,9,10,13,4,16]],
  ァ:[[2,6,15,6,12,11],[9,8,8,13,5,16]],
  デ:[[2,2,11,2],[0,7,16,7],[9,7,8,13,4,16],[12,-2,14,1],[16,-2,18,1]],
  ィ:[[14,4,9,9,3,12],[9,9,9,17]],
  ン:[[1,3,7,6],[2,15,9,13,13,9,16,4]],
  ゴ:[[1,4,14,4,14,15,1,15],[11,-2,13,1],[15,-2,17,1]]
}
function rays(x,y,t,color){
  for(let i=0;i<58;i++){
    const a=i*2*PI/58+.015*sin(i*8),r=82+(i*29+round(t*12)*5)%104
    shape(color,0,x+cos(a)*r,y+sin(a)*r,x+cos(a-.018)*520,y+sin(a-.018)*520,x+cos(a+.018)*520,y+sin(a+.018)*520)
  }
}
function card(wolf,t){
  const base=wolf?'#fa4b22':'#0089d7',shade=wolf?'#bf1836':'#1449a3',accent=wolf?gold:'#58ffff'
  box(0,0,480,270,base)
  rays(wolf?355:113,118,t,shade)
  for(let i=0;i<480;i+=9)for(let j=0;j<270;j+=9)
    if(j<53||j>212)oval(i,j,1.3,1.3,'#ffffff55')
  const shift=1-ease(t/.12)
  c.save()
  c.translate((wolf?130:340)+(wolf?-1:1)*175*shift,133)
  c.rotate(-.085)
  shape(ink,0,-136,-49,158,-37,121,28,-150,44)
  shape(accent,0,-132,-54,133,-48,102,-43,-141,-49)
  const name=wolf?'DINGO':'SURFER',sub=wolf?'ディンゴ':'サーファー'
  text(name,1,0,82,shade);text(name,0,-5,82,white)
  shape(gold,0,-77,37,75,33,65,66,-87,68)
  c.translate(-sub.length*11,43)
  for(const glyph of sub){
    for(const path of kana[glyph])line(ink,3.6,...path)
    c.translate(23,0)
  }
  c.restore()
  if(wolf)pose(354+shift*90,123,3.65,()=>dogHead(.89,false))
  else kid(119-shift*70,418,4,.22,0)
}
function flash(t,at){
  if(abs(t-at)<.046)box(0,0,480,270,'rgba(255,255,240,'+(.78-abs(t-at)/.059)+')')
}
function shockLines(x,y){
  shape(gold,2,x,y,x-20,y-19,x-13,y-23,x-15,y-34,x-1,y-35)
  shape(gold,2,x+7,y,x+10,y-32,x+21,y-28)
}
// Pop each caption on contact. Keep the settled lettering on screen
// while the lower jaw swings back open for the next bite.
function caption(x,y,age,tilt){
  if(age<0)return
  const pop=1+.10*(1-ease(age/.16))
  pose(x,y,pop,()=>{
    c.rotate(tilt)
    shape('#e52725',2,-64,-17,-49,-18,-55,-30,-19,-21,3,-33,16,-22,56,-28,52,-18,69,-18,61,-2,72,12,42,14,50,29,10,21,-23,32,-28,18,-65,23,-59,9,-73,7)
    c.font='italic 900 45px "Barlow Condensed", sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    c.strokeStyle=ink;c.lineWidth=6
    c.strokeText('CHOMP!',0,-1,126)
    c.strokeText('CHOMP!',0,-4,126)
    c.fillStyle=white;c.fillText('CHOMP!',0,-4,126)
    shape(gold,2,-44,16,48,15,42,42,-49,42)
    c.translate(-37,21)
    for(const glyph of 'ガブッ！'){
      for(const path of kana[glyph])line(ink,3.2,...path)
      c.translate(19,0)
    }
  })
}
function jaw(age){
  if(age<0)return 1-unit(1+age/.24)**2
  return ease((age-.29)/.36)
}
function chomp(t){
  const first=t-biteTimes.first,second=t-biteTimes.second
  const age=second<-.6?first:second
  const open=jaw(age)
  const snap=age<0?0:1-ease(age/.2)
  box(0,0,480,270,'#ffab20')
  rays(237,126,t,'#f96229')
  pose(226+8*(1-open)+3*snap,126+4*sin(t*5),2.74,()=>dogHead(open,open<.16))
  if(open<.14)shockLines(328,108)
  caption(86,78,first,-.12)
  caption(396,175,second,.1)
}
export function intro(ctx,t){
  c=ctx;c.save();c.lineJoin='round';c.imageSmoothingEnabled=false
  if(t<.65){
    stop(t)
    const x=293-24*ease(t/.6)
    oval(x,238,55,7,'#47335488');kid(x,238,1.96,t,0)
  }else if(t<1.68)card(false,t-.65)
  else if(t<2.6){
    stop(t)
    const scared=t>=1.83?1:0
    const hop=max(0,sin(PI*unit((t-1.83)/.52)))
    const u=unit((t-1.7)/.65),x=269+54*ease((t-1.83)/.5)
    oval(x,238,56,7,'#47335488')
    kid(x,238-hop*25,1.88,t,scared)
    if(scared)shockLines(x-54,81-hop*22)
    const dogX=-63+215*ease(u)
    oval(dogX-26,235,70,8,'#47335488')
    dog(dogX,235,1.85,t,.66+.12*sin(t*20),1-u)
  }else if(t<3.39)card(true,t-2.6)
  else if(t<biteTimes.dash)chomp(t)
  else{
    const p=unit((t-biteTimes.dash)/1.2),x=261+470*p**3
    stop(t,p*280)
    oval(x,233,50,6,'#47335488')
    kid(x,233,1.75,t,1,1)
    oval(x-185,242,62,7,'#47335488')
    dog(x-151,242,1.8,t,.54+.3*sin(t*25),1)
    for(let i=0;i<11;i++){
      const q=(p*5+i*.17)%1
      oval(x-80-q*182,229+sin(i*23)*12,10*q,6*q,'#fff5dca1')
    }
  }
  for(const cut of [.65,1.68,2.6,3.39,biteTimes.dash])flash(t,cut)
  c.restore()
}
export function caught(ctx,t,g){
  draw(ctx,{...g,danger:0})
  c=ctx;c.save();c.lineJoin='round'
  const x=240+67*g.x,y=231-9.7*g.y
  const age=t-biteTimes.catch,u=ease(t/.61),bite=jaw(age)
  const dx=x-45-125*(1-u),dy=y+27+25*(1-u)-25*sin(PI*u)
  dog(dx,dy,1.25,t,bite,t<.54?1:0)
  if(age>=0){
    const p=unit(age/.87)
    rays(x,y-35,t,'#ffe95e96')
    for(let i=0;i<6;i++){
      const a=i*1.047+t*3
      pose(x+cos(a)*(23+30*p),y-44+sin(a)*21-19*p,1-p*.55,()=>{
        shape(gold,1.8,0,-11,3,-3,10,-1,4,3,6,10,0,6,-7,10,-5,2,-10,-2,-3,-4)
      })
    }
  }
  flash(t,biteTimes.catch)
  caption(240,79,age,-.1)
  c.restore()
}
