// Native pixel grids. Composite each pose before scaling to keep the edges crisp.
const ink = '#130f26'
const colors = {
  '#': ink, k:'#16152a', j:'#28294c', v:'#484978', l:'#9391d5',
  r:'#922238', R:'#de2425', t:'#ff4730', T:'#ff8751',
  b:'#23214d', B:'#333474', n:'#4958a6', N:'#768ada',
  a:'#0c3948', A:'#136264', m:'#249791', M:'#62e0bc',
  s:'#af4842', S:'#ee8655', f:'#ffc084', F:'#ffe4af',
  w:'#fffff1', u:'#c9d7fa', U:'#838ec0',
  d:'#6f3628', D:'#a85123', o:'#d77726', O:'#f29d33', Y:'#ffc055',
  c:'#e59954', C:'#ffd590', W:'#fff1c8'
}
const round = Math.round
let layer, p
function begin() {
  if (!layer) {
    layer = document.createElement('canvas')
    layer.width = 80
    layer.height = 68
    p = layer.getContext('2d',{willReadFrequently:true})
    p.translate(40, 6)
  }
  p.clearRect(-40,-6,80,68)
}
function finish(ctx,x,y,h,base) {
  const scale = h/base
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(layer,round(x-40*scale),round(y-(base+6)*scale),round(80*scale),round(68*scale))
  ctx.restore()
}
function stamp(x,y,rows,dir=1) {
  const left = round(x) - Math.floor(rows[0].length/2)
  rows.forEach((row,i) => {
    for (let j=0;j<row.length;j++) {
      if (row[j]==='.') continue
      p.fillStyle = colors[row[j]]
      p.fillRect(left+(dir>0?j:rows[0].length-1-j),round(y)+i,1,1)
    }
  })
}
// Rasterize a tapered limb with one continuous outline.
function limb(points,shade,light) {
  for (let k=1;k>=-1;k--) {
    p.fillStyle = [colors[light],colors[shade],ink][k+1]
    for(let i=1;i<points.length;i++) {
      const [x,y,r] = points[i-1], [a,b,s] = points[i]
      const length = Math.ceil(Math.max(Math.abs(a-x),Math.abs(b-y))) || 1
      for(let j=0;j<=length;j++) {
        const t=j/length, size=round(r+(s-r)*t)+k
        if(size<0) continue
        const left=round(x+(a-x)*t)-size, top=round(y+(b-y)*t)-size
        p.fillRect(left,top,2*size+1,2*size+1)
      }
    }
  }
}
const hair = [
  '...........##.....##..',
  '....##....#j#...##j#..',
  '.##.#j##.#vj####vv#...',
  '..##kjvj#jljkjkkk#####',
  '...#kkjjkkjkkvkjjvjj#.',
  '####jkkkjjkkkjkkk###..',
  '.#jjkkjvlvkjkkkvkkk##.',
  '..##kkkvjkkkvkkjkk###.',
  '...#kjkkkkkkjkkkk#....',
  '..##kkkkkkkkkkkkk##...',
  '.###kkkkkkkkkkkk#S#...',
  '...#S#kk#kkk#kk#Sf#...',
  '....##k#s#k#s#k###....',
  '......##SS#SSS#.......'
]
const jacket = [
  '....###########....',
  '..##ttTtttttRtt##..',
  '.#tRRRrrrrrrrRRRt#.',
  '.#r#ttRRRttttRr#r#.',
  '..#r#RtRRRRRRr#r#..',
  '..#Rr#RRRRRrr#rR#..',
  '..#RRr##rrr##rRt#..',
  '...#RRrr###rRRt#...',
  '...#tRRRrrRRRRt#...',
  '...#tRRRRRRRRRt#...',
  '...#RRRrrrRRRRR#...',
  '..#RRrrRRRRRtRRr#..',
  '..#rrRRtttttRRrr#..',
  '..#RRRRrrrrrrRRR#..',
  '..#rrrRRRRRRRrrr#..',
  '...#############...'
]
const shorts = [
  '..#############..',
  '.#BBnnnnnnnnnBB#.',
  '.#BnNNnnnnnBBnB#.',
  '#BBnnnnnBBBBBbnB#',
  '#BBnnnBBbbBBnnnB#',
  '#BBBBbbbbbBnnnnB#',
  '#bbbbbbb#bBBBBBB#',
  '.#BBBBb#.#bbbbb#.',
  '..#####...#####..'
]
const pouch = [
  '..#######.',
  '.#MmMmmmA#',
  '#MmmmmmmA#',
  '#mAAaAAAa#',
  '#AamMaAma#',
  '#mAmAaAma#',
  '#mAAAAAAa#',
  '.#aaaaaa#.',
  '..######..'
]
const sole = [
  '..###..',
  '.#www#.',
  '#wuuuU#',
  '#u###U#',
  '#Ujjj##',
  '##UUU##',
  '##jjj##',
  '##UUU##',
  '.#jjj#.',
  '..###..'
]
const shoe = [
  '..####.',
  '.#wwwu#',
  '#wwuuu#',
  '#uuUUU#',
  '#Ujjjj#',
  '.#####.'
]
function arm(x,y,side,swing,jump) {
  const elbow=x+side*(11+2*swing+3*jump)
  const hand=elbow+side*(2*swing+4*jump)
  const down=y+10+5*swing-8*jump
  limb([[elbow,y+6-4*jump,1.4],[hand,down,1.3]],'S','f')
  stamp(hand,down-1,['.###.','#Fff#','#ffS#','#SSs#','.###.'],side)
  limb([[x+side*7,y+1,2.4],[elbow,y+3-3*jump,2]],'r','t')
}
function leg(side,bob,swing,plant,jump) {
  const knee=side*(4+2*jump+swing)
  const foot=side*(3+4*jump+swing)
  const bottom=round(49+9*plant+2*swing-5*jump)
  const sock=bottom-(swing>.25?10:7)
  limb([[side*4,33+bob,2],[knee,36+bob+swing,2],[foot,sock,1.4]],'S','f')
  limb([[foot,sock,1.5],[foot,bottom-5,1.5]],'u','w')
  stamp(foot,sock,['#uUU#','#unn#','#uww#'])
  const boot=swing>.25?sole:shoe
  stamp(foot,bottom-boot.length,boot,side)
}
export function runner(ctx,x,y,h,g) {
  begin()
  const phase=g.distance*.72+g.time*5.9
  const jump=g.bounce || g.y-(g.ground||0)>.08 ? 1 : 0
  const stride=jump ? .92 : Math.cos(phase)
  const bob=jump?0:round(Math.abs(Math.sin(phase))*2)-1
  const lean=round(g.x*2+stride)
  if(g.roll>0) {
    // Tuck the chin and rotate the shoulder bag around the back.
    p.save()
    p.translate(0,44)
    p.rotate(Math.round(g.roll*20)*Math.PI/8)
    stamp(0,-14,shorts)
    limb([[-8,-5,2],[-10,3,2],[-6,7,2]],'S','f')
    limb([[8,-5,2],[10,3,2],[6,7,2]],'S','f')
    stamp(0,-3,hair)
    stamp(0,-9,jacket)
    stamp(-5,-7,pouch)
    p.restore()
    // Snap the translucent edges left by rotated pixel strokes.
    const pose=p.getImageData(23,33,34,34)
    for(let i=3;i<pose.data.length;i+=4) pose.data[i]=pose.data[i]>96?255:0
    p.putImageData(pose,23,33)
  } else {
    for(const side of [-1,1]) {
      leg(side,bob,stride*side,Math.max(0,side*Math.sin(phase))*(1-jump),jump)
      arm(lean,16+bob,side,-stride*side,jump)
    }
    stamp(0,29+bob,shorts)
    stamp(lean,14+bob,jacket)
    stamp(lean,1+bob,hair)
    const bag=-7+round(stride)
    limb([[lean+7,16+bob,1],[bag,29+bob,1]],'a','m')
    stamp(bag,25+bob+round(stride),pouch)
  }
  finish(ctx,x,y,h,58)
}

const ear = [
  '.##...',
  '#WY#..',
  '#YOo#.',
  '#YOO#.',
  '#YOOo#',
  '.#YOO#'
]
const scruff = [
  '....##.........##....',
  '...#YO#.......#YO#...',
  '...#YOo#.....#YOo#...',
  '...#YOOo#...#YOOo#...',
  '...#YOOOd###YOOOo#...',
  '...#YOOOYYOYYYOOo#...',
  '....#OOYYYYYOOOO#....',
  '...#YYOOOOOOOOOOo#...',
  '.##YYOOOOOOOOOOOOO##.',
  '..#YYOOOOOOOOOOOOo#..',
  '.#YOOOOOOOOOOOOOOOo#.',
  '#CYOOOOOOOoOOOOOOooC#',
  '.#CYOoOOOoooOOOOooC#.',
  '.#WYooooddddooooooC#.',
  '#WCoodddOOOOdddoooCW#',
  '.##CdOOOOOOOOOOddC##.',
  '..##OOOOOOOOOOOOo##..'
]
const rump = [
  '...##...##...##....',
  '..#YO###YO###YO#...',
  '..#YYYOYYOOOOOOo##.',
  '.#YOOOOOOOOOOOOOO#.',
  '.#YOOOOOOOOOOOOOo#.',
  '#YYOOOOOOOOOOOOOOo#',
  '.#YOOOOOOOOOOOOOo#.',
  '#YOOOOOOOOOOOOOOOo#',
  '#YOOOOOOOOOOOOOOOo#',
  '#YOOOOOOOOOOOOOOOo#',
  '#YOOOOOOoooOOOOOOo#',
  '#YOOOOoodddooOOOOo#',
  '#YOOOood###doOOOOo#',
  '.#OOood#...#ooOOo#.',
  '.#OOoc#.....#coOo#.',
  '..#CC#.......#CC#..',
  '...##.........##...'
]
const paw = ['.###.','#WWW#','#CdC#','#ddd#','.###.']
const brush = [
  '......####.',
  '....##YYOO#',
  '...#YYYOOO#',
  '..#WYYOOOo#',
  '.#WWWWOOoo#',
  '.#WWWWWoo#.',
  '#WWWWWCoo#.',
  '.#WWCCC##..',
  '#WWW###....',
  '####.......'
]
export function dingo(ctx,x,y,h,g) {
  begin()
  const phase=g.distance*.94+g.time*6.8
  const kick=Math.sin(phase), bounce=round(1.7*Math.cos(phase*2))
  const wag=Math.sin(phase*.59), side=wag>0?1:-1
  for (const i of [-1,1]) {
    const toe=round(43+6*kick*i)
    limb([[5*i,20+bounce,2],[6*i,27+bounce,2],[7*i,34-i*kick*4,1]],'d','o')
    limb([[5*i,25+bounce,3],[5*i,31+bounce,2],[3*i,toe-3,1]],'c','C')
    stamp(3*i,toe-5,paw)
  }
  stamp(0,15+bounce,rump)
  const sway=round(1.7*kick)
  // The pricked ears break the frame first, one twitching on the stride.
  for(const d of [-1,1]){
    const twitch=round(Math.max(0,Math.sin(phase+d))**5)
    stamp(sway+d*(6+twitch),bounce-2+twitch,ear,-d)
  }
  stamp(sway,2+bounce,scruff)
  const reach=round(10*wag)
  limb([[0,24+bounce,2],[reach*.7,27+bounce,3],[reach,30+bounce,2]],'o','O')
  stamp(reach+side*2,26+bounce+round(3*(1-Math.abs(wag))),brush,-side)
  finish(ctx,x,y,h,50)
}
