// Distances are metres, times seconds and HUD speeds km/h.
const lanes = [-1, 0, 1]
const pick = a => a[Math.floor(Math.random() * a.length)]
const closing = 1.55
const models = ['W', 'G', 'Z']
const padToTram = 7.6
const gapLength = 13
const zones = ['swanston', 'bourke', 'stkilda', 'collins', 'yarra']

function drawZone(g) {
  if (!g.zoneBag.length) g.zoneBag = [...zones]
  // At a bag boundary, keep both recently visited areas out of the draw.
  const next = pick(g.zoneBag.filter(zone => zone !== g.zone && zone !== g.lastZone))
  g.zoneBag.splice(g.zoneBag.indexOf(next), 1)
  return next
}

function advanceZone(g, dt) {
  g.zoneTime += dt
  if (g.zoneTime + 1e-9 < g.zoneDuration) return
  g.zoneTime = Math.max(0, g.zoneTime - g.zoneDuration)
  g.lastZone = g.zone
  g.zone = g.nextZone
  g.nextZone = drawZone(g)
  g.zoneDuration = g.zone === 'yarra' ? 25 : 36 + Math.floor(Math.random() * 13)
}

function add(g, type, x, z, length, extra = {}) {
  const object = {type, x, z, length, y: 0, encounter: g.rows, ...extra}
  g.objects.push(object)
  return object
}

function trail(g, x, z, count, spacing, blue = false, moving = false) {
  for (let i = 0; i < count; i++) {
    add(g, 'coin', x, z + spacing * i, 0, {
      y: moving ? 3.96 : .96, blue, moving
    })
  }
}

// Generate by encounter distance. Oncoming trams, attached ramps and roof
// coins all close the gap faster than stationary road furniture.
function boarding(g, start, route, x, direction, model) {
  let entry
  if (route === 'transfer') {
    add(g, 'ramp', x, start, 9)
    add(g, 'platform', x, start + 9, 14, {direction})
    x += direction
    entry = start + 13
  } else if (route === 'bounce') {
    add(g, 'bounce', x, start, 3.4)
    entry = start + padToTram
  } else {
    add(g, 'ramp', x, start * closing, 11, {moving: true})
    entry = start + 11 / closing
  }
  const count = 10 + Math.floor(Math.random() * 7)
  const length = 22 + Math.floor(Math.random() * 5)
  const z = entry * closing
  add(g, 'tram', x, z, length, {
    moving: true, model, gangway: route === 'direct' ? 11 : 0,
    sideExit: route === 'transfer' || (route === 'direct' && g.rows % 8 === 3)
  })
  trail(g, x, z + 4, count, (length - 5.5) / (count - 1), false, true)
  return entry + length / closing
}

function emptyTram(g, start, x, model) {
  add(g, 'tram', x, start * closing, 24, {moving: true, model})
  return start + 24 / closing
}

function encounter(g, start) {
  const n = ++g.rows
  if (n === 1) return boarding(g, start, 'bounce', -1, 0, 'Z')
  const x = pick(lanes)
  const other = pick(lanes.filter(lane => lane !== x))
  const model = pick(models)
  const second = pick(models.filter(m => m !== model))
  // Introduce both pair types before mixing them into the endless route.
  if (n === 4 || n % 4 === 2) {
    const open = n === 2 ? 0 : x
    const [a, b] = lanes.filter(lane => lane !== open)
    emptyTram(g, start, a, n === 2 ? 'W' : model)
    const end = emptyTram(g, start, b, n === 2 ? 'G' : second)
    const challenge = ['sign', 'barrier', 'bounce'][g.forcedCount++ % 3]
    if (challenge === 'bounce') {
      add(g, 'bounce', open, start, 3.4, {forced: true})
      add(g, 'barrier', open, start + 7.2, 2.4, {stack: true})
    } else {
      add(g, challenge, open, start + 3, .8, {forced: true})
    }
    return end
  }
  if (n === 3 || n % 4 === 3 && Math.random() < .5) {
    const end = boarding(g, start, 'direct', n === 3 ? 1 : x, 0, n === 3 ? 'Z' : model)
    const otherEnd = emptyTram(g, start + 11 / closing, n === 3 ? -1 : other, n === 3 ? 'W' : second)
    return Math.max(end, otherEnd)
  }
  if (n % 4 === 3) {
    return boarding(g, start, pick(['bounce', 'transfer']), x, x ? -x : pick([-1, 1]), model)
  }
  if (n === 5 || n % 8 === 5 && Math.random() < .75) {
    add(g, 'bounce', x, start, 3.4, {gap: true})
    add(g, 'void', x, start + 6, gapLength, {mega: false})
    return start + 6 + gapLength
  }
  if (n % 4 === 0) return emptyTram(g, start, x, model)
  add(g, pick(['barrier', 'sign']), x, start, .6)
  return start + .6
}

function extend(g) {
  while (g.next < 105) {
    if (g.speed >= 44 && !g.mega && g.time >= g.megaAt) {
      // Reserve a clear approach and two safe detours. Even an oncoming
      // roof must be visibly clear of the purple coin at spawn time.
      const z = Math.max(g.next, ...g.objects.map(o => o.z + o.length + 4))
      const x = pick(lanes)
      const encounter = 'mega-' + g.rows
      add(g, 'coin', x, z, 0, {purple: true, y: .96, encounter})
      add(g, 'void', x, z + 24, gapLength, {mega: true, encounter})
      add(g, 'mushroom', x, z + 24 + gapLength / 2, 0, {y: 3.05, encounter})
      g.megaAt = g.time + 45 + Math.random() * 30
      // Three seconds at 80 km/h cover 67m. Leave another 26m to react.
      g.next = z + 93
      continue
    }
    g.next = encounter(g, g.next) + (g.rows < 3 ? 21 : pick([22, 25, 28]))
  }
}

function cancelBonusRoute(g) {
  const coin = g.objects.find(o => o.purple && o.z >= -.65)
  if (!coin) return
  g.objects = g.objects.filter(o => o.encounter !== coin.encounter ||
    !(o.purple || o.type === 'mushroom' || o.type === 'void' && o.mega))
  g.megaAt = 0
}

function roadTrail(g, blue) {
  if (g.mega) return false
  const count = blue ? pick([3, 4, 5]) : pick([4, 5, 6, 7])
  const lead = g.speed / 3.6 * 3.5
  // Try nearby clear stretches before deferring. Reserve the whole road
  // across all lanes for each line, including the moving roof's approach.
  for (const offset of [0, -3, 3, -6, 6, -9, 9, -12, 12]) {
    const z = lead + offset
    if (z < 7) continue
    const end = z + (count - 1) * 2
    if (g.objects.some(o => o.type === 'void' &&
      o.z - (o.mega ? 27 : 9) < end && o.z + (o.mega ? 46 : 17) > z)) continue
    const occupied = g.objects.filter(o => {
      const rate = o.moving ? closing : 1
      return o.z / rate < end + 2 && o.z + o.length > z - 2
    })
    if (occupied.some(o => o.type === 'coin')) continue
    // Leave enough runway to change two lanes or line up a jump.
    const available = lanes.filter(x => !g.objects.some(o =>
      o.type !== 'coin' && o.x === x && o.z / (o.moving ? closing : 1) < end + 13 &&
      o.z + o.length > z - 2))
    if (!available.length) continue
    trail(g, pick(available), z, count, 2, blue)
    return true
  }
  return false
}

export function createGame() {
  const g = {
    time: 0, distance: 0, speed: 16, score: 0, coins: 0, bonus: 0,
    lane: 0, x: 0, y: 0, ground: 0, vy: 0, jumped: false, bounce: 0, roll: 0,
    danger: 0, over: false, objects: [], events: [],
    lastCoin: 0, yellowAt: 4, blueAt: 42 + Math.random() * 29,
    rows: 0, forcedCount: 0,
    mega: 0, megaAt: 0, fall: 0, fell: false, splash: false, waterAt: 0,
    zone: 'swanston', zoneTime: 0, zoneDuration: 25, zoneBag: zones.slice(1)
  }
  g.nextZone = drawZone(g)
  trail(g, 0, 4, 6, 2)
  add(g, 'barrier', -1, 14, .6)
  g.next = boarding(g, 20, 'transfer', 0, 1, 'W') + 22
  extend(g)
  return g
}

export function input(g, action) {
  if (g.over || g.fall) return
  if (action === 'left' || action === 'right' || action === 'roll') g.leap = null
  if (action === 'left') g.lane = Math.max(-1, g.lane - 1)
  if (action === 'right') g.lane = Math.min(1, g.lane + 1)
  if ((action === 'left' || action === 'right') && g.aboard && g.lane !== g.aboard.x &&
      g.y === 3 && !g.vy && !g.bounce) {
    input(g, 'jump')
  }
  if (action === 'jump' && g.y <= g.ground + .01 && !g.bounce && g.vy <= 0) {
    g.roll = 0
    g.megaJump = g.mega > 0
    g.vy = g.megaJump ? 8.6 : 9.5
    g.leap = g.megaJump && g.objects.find(o => o.type === 'void' && o.mega &&
      o.encounter === g.power && o.x === g.lane && Math.round(g.x) === g.lane &&
      o.z >= -.65 && o.z <= 9.5)
    g.jumped = true
    g.events.push('jump')
  }
  if (action === 'roll' && !g.bounce) {
    g.roll = .8
    if (g.y > g.ground) g.vy = -14
  }
}

function hit(g, o) {
  // Only one penalty per encounter, even if knockback crosses another tram.
  if (o.encounter > 0) {
    for (const a of g.objects) {
      if (a.encounter === o.encounter && a.type !== 'coin') a.hit = true
    }
  }
  o.hit = true
  if (g.danger > 0) {
    g.over = true
    g.events.push('over')
    return
  }
  if (g.mega) {
    g.mega = 0
    g.speed = g.normalSpeed
  }
  g.speed *= .7
  g.danger = 20
  g.events.push('hit')
  if (['tram', 'platform', 'ramp'].includes(o.type)) {
    // Push the runner clear of a solid side wall.
    const open = lanes.filter(x => !g.objects.some(a =>
      a.x === x && a.type !== 'coin' && a.type !== 'sign' && a.z <= 1 && a.z + a.length >= 0))
    g.lane = open.sort((a,b) => Math.abs(a-g.x) - Math.abs(b-g.x))[0] ?? g.lane
  }
}

function step(g, dt) {
  if (g.fall) {
    g.fall = Math.min(.65, g.fall + dt)
    if (g.fall >= .65) {
      g.fell = g.over = true
      g.events.push('over')
    }
    return
  }
  g.time += dt
  advanceZone(g, dt)
  g.roll = Math.max(0, g.roll - dt)
  g.danger = Math.max(0, g.danger - dt)
  if (g.mega) {
    g.mega = Math.max(0, g.mega - dt)
    if (g.mega < 1e-9) {
      g.mega = 0
      g.speed = g.normalSpeed
    }
  } else if (g.speed < 16) g.speed = Math.min(16, g.speed + 1.6 * dt)
  else if (g.time - g.lastCoin > 8) g.speed = Math.max(16, g.speed - .2 * dt)
  if (g.speed < 44) cancelBonusRoute(g)
  const ds = g.speed / 3.6 * dt
  g.distance += ds
  g.next -= ds
  g.x += Math.max(-5 * dt, Math.min(5 * dt, g.lane - g.x))
  g.ground = 0
  const river = riverActive(g)
  g.aboard = null
  for (const o of g.objects) {
    o.z -= ds * (o.moving ? closing : 1)
    if (o.type === 'tram' && !o.rang && o.z < 12) {
      o.rang = true
      g.events.push('bell')
    }
    if (o.hit || Math.round(g.x) !== o.x) continue
    // A generous lip catches descending jumps, never a flat run or a fall.
    if (o.type === 'bounce' && !o.used && g.jumped && g.vy < 0 && g.y < 1.1 &&
        o.z <= .85 && o.z + o.length >= -.85) {
      g.arcEnd = o.forced || o.gap ? 0 : 3
      g.bounce = g.arcLength = o.z + (o.gap ? 21 : o.forced ? 15.6 : padToTram + 2.2)
      g.arcStart = g.y
      g.jumped = false
      g.roll = 0
      o.used = true
      g.events.push('bounce')
    }
    if (o.z > 0 || o.z + o.length < 0) continue
    if (['tram', 'platform', 'ramp'].includes(o.type)) {
      const top = o.type === 'ramp' ? -o.z / o.length * 3 : 3
      if (g.y < top - .32 && !g.bounce) hit(g, o)
      else {
        g.ground = Math.max(g.ground, top)
        if (river && o.type === 'tram') g.aboard = o
      }
    }
  }
  if (g.over) return
  if (g.bounce) {
    // Land on the roof or just beyond the stack at any approach speed.
    g.bounce = Math.max(0, g.bounce - ds)
    const t = 1 - g.bounce / g.arcLength
    const lift = g.arcEnd === 0 ? 21 : 14
    g.y = g.arcStart * (1 - t) + g.arcEnd*t + lift*t*(1-t)
    g.vy = (g.arcEnd - g.arcStart + lift*(1 - 2*t)) * ds / (g.arcLength * dt)
  } else {
    g.vy -= (g.megaJump ? 16 : 24) * dt
    g.y += g.vy * dt
  }
  if (g.y <= g.ground) {
    g.y = g.ground
    g.megaJump = false
    g.leap = null
    g.jumped = false
    g.vy = 0
  }
  if (river && g.y <= 0 && inWater(g)) {
    g.splash = true
    g.fall = dt
    g.events.push('splash')
    return
  }
  for (const o of g.objects) {
    if (o.hit || Math.round(g.x) !== o.x) continue
    if (o.type === 'void' && o.z < -.65 && o.z + o.length > 0 && g.y <= 0) {
      g.splash = river
      g.fall = dt
      g.events.push(river ? 'splash' : 'fall')
      return
    }
    if (o.type === 'mushroom' && g.mega && g.leap && g.leap.encounter === o.encounter &&
        Math.abs(o.z) < .75 && Math.abs(g.y + .96 - o.y) < 1.1) {
      o.taken = true
      g.bonus += 1000
      g.events.push('mushroom')
    }
    if (o.type === 'coin' && Math.abs(o.z) < .65 && Math.abs(g.y + .96 - o.y) < 1.1) {
      o.taken = true
      g.coins++
      g.lastCoin = g.time
      if (o.purple) {
        g.power = o.encounter
        g.normalSpeed = g.speed
        g.mega = 3
        g.speed = 80
        g.events.push('mega')
      } else {
        g.bonus += o.blue ? 20 : 10
        const speed = g.mega ? 'normalSpeed' : 'speed'
        g[speed] = Math.min(48, g[speed] + (o.blue ? .5 : .25))
        g.events.push(o.blue ? 'blue' : 'coin')
      }
    }
    if (o.z <= 0 && o.z + o.length >= 0 &&
      ((o.type === 'barrier' && g.y < (o.stack ? 2.55 : .85)) || (o.type === 'sign' && (!g.roll || g.y > .15)))) {
      hit(g, o)
      if (g.over) break
    }
  }
  if (g.danger && g.speed < 44) cancelBonusRoute(g)
  g.score = Math.floor(g.distance) + g.bonus
  g.objects = g.objects.filter(o => !o.taken && o.z + o.length > (o.exit ? -26 : -12))
  extend(g)
  if (g.zone === 'yarra') riverRoute(g)
  if (g.time >= g.blueAt && roadTrail(g, true)) g.blueAt = g.time + 45 + Math.random() * 29
  if (g.time >= g.yellowAt && roadTrail(g, false)) g.yellowAt = g.time + 5 + Math.random() * 4
}

export function update(g, dt) {
  while (!g.over && dt > 0) {
    const tick = Math.min(1 / 60, dt)
    step(g, tick)
    dt -= tick
  }
}

// Shared by the cut-out pontoon geometry and water collision checks.
// A moving gangway covers the water all the way back to its leading edge.
export function waterCuts(g) {
  const cuts = []
  for (const o of g.objects) {
    if (o.type === 'water') cuts.push(o)
    if (o.type !== 'tram') continue
    const bow = o.gangway || 5.5
    const stern = o.exit ? 26 : .5
    cuts.push({x:o.x, z:o.z - bow, length:bow + o.length + stern, ferry:o})
  }
  return cuts
}

function riverActive(g) {
  const transitioning = g.zoneDuration - g.zoneTime <= .45
  return (transitioning ? g.nextZone : g.zone) === 'yarra'
}

function inWater(g) {
  return waterCuts(g).some(cut => {
    if (cut.x !== Math.round(g.x) || cut.z >= 0 || cut.z + cut.length <= 0) return false
    const f = cut.ferry
    if (!f) return !cut.hit
    // Don't open a new channel underfoot during the incoming blend.
    if (g.zone !== 'yarra' && f.z < 6) f.waterGrace = true
    if (f.hit || f.waterGrace) return false
    return f.z > (f.gangway || 0) || f.z + f.length < 0
  })
}

function riverRoute(g) {
  const remaining = g.zoneDuration - g.zoneTime
  const pace = g.speed / 3.6
  if (remaining <= 3) {
    g.objects = g.objects.filter(o => o.type !== 'water')
    return
  }

  // Assign the exit while the boat is still well ahead. Only a free
  // adjacent pier qualifies, including the landing runout after the stern.
  for (const f of g.objects) {
    if (!f.sideExit || f.exit || f.z < 15 || (f.z + f.length) / closing > pace * (remaining - 3)) continue
    const pier = lanes.find(x => Math.abs(f.x - x) === 1 && !g.objects.some(o =>
      o.x === x && !['platform', 'ramp', 'coin'].includes(o.type) &&
      (o.z + o.length) / (o.moving ? closing : 1) > f.z / closing - 3 &&
      o.z / (o.moving ? closing : 1) < (f.z + f.length) / closing + 15))
    if (pier !== undefined) f.exit = pier - f.x
  }

  if (g.time < g.waterAt || !Number.isFinite(g.next) || g.mega) return
  // Use gaps between encounters, including parts of the course already
  // generated before entering the river. Never remove the only safe lane.
  const limit = Math.min(85, (remaining - 4) * pace)
  for (let z = Math.max(13, 1.8 * pace); z <= limit; z += 2) {
    const clear = lanes.filter(x => !g.objects.some(o => {
      const rate = o.moving ? closing : 1
      const start = o.z / rate
      const end = (o.z + o.length) / rate
      if (o.type === 'coin' && !o.moving) return o.x === x && start > z - 13 && start < z + 3
      if (o.type === 'void' && o.mega) return end > z - 35 && start < z + 30
      if (o.type === 'tram' && o.exit && end > z - 18 && start < z + 7) return true
      return end > z - 8 && start < z + 10
    }))
    if (!clear.length) continue
    add(g, 'water', pick(clear), z, 2.15, {encounter:'water'})
    g.waterAt = g.time + 6
    break
  }
}
