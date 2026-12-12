import test from 'node:test'
import assert from 'node:assert/strict'
import {createGame, update, input, waterCuts} from './game.js'

function streetGame() {
  return Object.assign(createGame(), {zoneDuration: Infinity})
}

function clearRoad(speed = 16) {
  return Object.assign(createGame(), {
    speed, objects: [], next: Infinity, yellowAt: Infinity, blueAt: Infinity
  })
}

function runUntil(g, distance) {
  while (!g.over && g.distance < distance) update(g, 1/60)
  assert.equal(g.over, false)
}

for (const speed of [16, 48]) {
  test('opening transfer collects the full roof at ' + speed, () => {
    const g = streetGame()
    g.speed = speed
    const tram = g.objects.find(o => o.type === 'tram')
    const roof = g.objects.filter(o => o.type === 'coin' && o.moving && o.z < tram.z + tram.length)
    assert.ok(roof.length >= 10 && roof.length <= 16)
    runUntil(g, 33)
    assert.equal(g.y, 3)
    assert.equal(g.coins, 6)
    input(g, 'right')
    runUntil(g, 33 + (tram.length - 1) / 1.55)
    assert.equal(g.y, 3)
    assert.equal(g.danger, 0)
    assert.ok(roof.every(o => o.taken))
    assert.ok(g.speed <= 48)
  })
  test('direct ramp boarding at ' + speed, t => {
    t.mock.method(Math, 'random', () => .99)
    const g = streetGame()
    g.yellowAt = g.blueAt = Infinity
    // Skip the intro and trampoline segments until a direct ramp spawns.
    for (let i = 0; i < 10 && !g.objects.some(o => o.type === 'ramp' && o.moving); i++) {
      g.objects = []
      update(g, 4)
    }
    const ramp = g.objects.find(o => o.type === 'ramp' && o.moving)
    const pair = g.objects.filter(o => o.type === 'tram' && o.encounter === ramp.encounter)
    assert.equal(pair.length, 2)
    assert.equal(pair[0].z, pair[1].z)
    assert.notEqual(pair[0].x, pair[1].x)
    const tram = pair.find(o => o.x === ramp.x)
    const coins = g.objects.filter(o => o.type === 'coin' && o.encounter === ramp.encounter)
    assert.ok(coins.every(o => o.x === tram.x))
    assert.equal(tram.model, 'Z')
    g.objects = g.objects.filter(o => o.moving && o.z >= ramp.z)
    g.x = g.lane = ramp.x
    g.speed = speed
    g.lastCoin = g.time
    runUntil(g, g.distance + (tram.z + tram.length - 1) / 1.55)
    assert.equal(g.danger, 0)
    assert.equal(g.y, 3)
    assert.equal(g.coins, 16)
  })

  for (const landing of ['early', 'late', 'no jump', 'too soon']) {
    test('trampoline at ' + speed + ' with ' + landing + ' approach', () => {
      const g = streetGame()
      const pad = g.objects.find(o => o.type === 'bounce')
      const tram = g.objects.filter(o => o.type === 'tram')[1]
      assert.equal(tram.model, 'Z')
      const roof = g.objects.filter(o => o.type === 'coin' && o.moving && o.z > tram.z)
      g.objects = [pad, tram, ...roof]
      g.yellowAt = g.blueAt = Infinity
      g.x = g.lane = pad.x
      runUntil(g, pad.z - 16)
      g.speed = speed
      g.lastCoin = g.time
      const end = g.distance + (tram.z + tram.length - 1) / 1.55
      const offset = landing === 'too soon' ? -3 : landing === 'early' ? 0 : 3
      runUntil(g, g.distance + pad.z + offset - .7 * speed / 3.6)
      if (landing !== 'no jump') input(g, 'jump')
      let peak = 0
      while (g.distance < end && !g.over) {
        update(g, 1/60)
        peak = Math.max(peak, g.y)
      }
      const success = landing === 'early' || landing === 'late'
      assert.equal(g.events.includes('bounce'), success)
      assert.equal(g.events.includes('hit'), !success)
      assert.equal(peak > 5, success)
      assert.equal(g.coins, success ? roof.length : 0)
      assert.equal(g.y, success ? 3 : 0)
    })
  }
}

test('tram and attached roof coins approach faster than stationary scenery', () => {
  const g = streetGame()
  const tram = g.objects.find(o => o.type === 'tram')
  const coin = g.objects.find(o => o.type === 'coin' && o.moving)
  const initial = tram.z
  const offset = coin.z - tram.z
  update(g, 1)
  assert.ok(Math.abs(initial - tram.z - g.distance * 1.55) < 1e-8)
  assert.ok(Math.abs(coin.z - tram.z - offset) < 1e-8)
})

test('yellow and blue rewards, speed cap and decay', () => {
  const g = clearRoad(47.5)
  g.objects.push({type:'coin', x:0, y:.96, z:.4, length:0})
  update(g, .04)
  assert.equal(g.speed, 47.75)
  g.objects.push({type:'coin', x:0, y:.96, z:.4, length:0, blue:true})
  update(g, .04)
  assert.equal(g.speed, 48)
  assert.equal(g.score, Math.floor(g.distance) + 30)
  assert.deepEqual(g.events, ['coin', 'blue'])
  update(g, 7.9)
  assert.equal(g.speed, 48)
  update(g, 1.1)
  assert.ok(Math.abs(g.speed - 47.8) < .01)
})

test('jump clears a barrier and roll clears a sign', () => {
  const g = clearRoad()
  g.objects.push({type:'barrier', x:0, z:1.5, length:.6}, {type:'sign', x:0, z:6, length:.6})
  input(g, 'jump')
  update(g, 1)
  input(g, 'roll')
  update(g, 1)
  assert.equal(g.danger, 0)
  assert.equal(g.over, false)
})

test('one mistake per obstacle, recovery after 20 seconds, then fatal repeat', () => {
  const g = clearRoad(32)
  function mistake() {
    g.objects.push({type:'barrier', x:0, z:0, length:.6})
    update(g, .25)
  }
  mistake()
  assert.ok(g.speed < 32)
  assert.ok(g.danger > 19)
  assert.equal(g.over, false)
  update(g, 20)
  assert.equal(g.danger, 0)
  mistake()
  mistake()
  assert.equal(g.over, true)
  assert.deepEqual(g.events, ['hit', 'hit', 'over'])
  const distance = g.distance
  update(g, 2)
  assert.equal(g.distance, distance)
})

test('road trails remain single file with separate blue and yellow schedules', t => {
  t.mock.method(Math, 'random', () => .5)
  const g = clearRoad()
  g.yellowAt = 6
  g.blueAt = 50
  const last = [0, 0]
  const counts = [0, 0]
  while (g.time < 200) {
    const before = new Set(g.objects)
    update(g, .1)
    for (const blue of [false, true]) {
      const line = g.objects.filter(o => !before.has(o) && o.blue === blue)
      if (!line.length) continue
      const i = Number(blue)
      assert.equal(new Set(line.map(o => o.x)).size, 1)
      assert.ok(line.length >= (blue ? 3 : 4) && line.length <= (blue ? 5 : 7))
      const interval = g.time - last[i]
      assert.ok(interval >= (blue ? 45 : 5) && interval <= (blue ? 75 : 9))
      last[i] = g.time
      counts[i]++
    }
  }
  assert.ok(counts[0] >= 22 && counts[1] >= 3)
})

test('even at starting speed a hit slows the runner for three seconds', () => {
  const g = clearRoad()
  g.objects.push({type:'sign', x:0, z:0, length:.6})
  update(g, .1)
  assert.ok(g.speed < 12)
  update(g, 3)
  assert.equal(g.speed, 16)
  assert.ok(g.danger > 16)
})

test('road and moving roof trails never run alongside one another', t => {
  let seed = 42
  t.mock.method(Math, 'random', () => (seed = seed * 16807 % 2147483647) / 2147483647)
  const g = createGame()
  g.yellowAt = g.blueAt = 4
  const kinds = new Set()
  for (let i = 0; i < 2400; i++) {
    // Pass through obstacles without terminating the course inspection.
    for (const o of g.objects) if (o.type !== 'coin') o.hit = true
    g.speed = i < 1200 ? 16 : 48
    update(g, .1)
    const coins = g.objects.filter(o => o.type === 'coin' && o.z >= 0)
    for (const a of coins) {
      if (!a.moving) {
        const blocked = g.objects.some(o => o.type !== 'coin' && o.x === a.x &&
          o.z / (o.moving ? 1.55 : 1) >= a.z && o.z / (o.moving ? 1.55 : 1) < a.z + 12.99 &&
          o.type !== 'ramp')
        assert.equal(blocked, false, 'each road coin leaves room to change lanes')
      }
      kinds.add(a.moving ? 'roof' : a.blue ? 'blue' : 'yellow')
      for (const b of coins) {
        if (a.x !== b.x || a.blue !== b.blue || a.y !== b.y) {
          assert.ok(Math.abs(a.z - b.z) >= 1.99)
        }
      }
    }
  }
  assert.equal(kinds.size, 3)
})

for (const speed of [16, 48]) {
  for (const action of ['roll', 'jump', 'stand', 'left', 'right', 'seam']) {
    test('forced roll pair at ' + speed + ' with ' + action, () => {
      const g = streetGame()
      runUntil(g, 90)
      const sign = g.objects.find(o => o.forced)
      assert.equal(sign.x, 0)
      const pair = g.objects.filter(o => o.type === 'tram' && o.encounter === sign.encounter)
      assert.deepEqual(pair.map(o => o.x), [-1, 1])
      assert.equal(pair[0].z, pair[1].z)
      assert.ok(!g.objects.some(o => o.type === 'coin' && o.moving && o.encounter === sign.encounter))
      const start = g.distance + sign.z
      runUntil(g, start - 11)
      g.speed = speed
      g.lastCoin = g.time
      if (action === 'left' || action === 'right') input(g, action)
      runUntil(g, start - .33 * speed / 3.6)
      if (action === 'roll' || action === 'jump') input(g, action)
      if (action === 'seam') g.x = g.lane = .5
      runUntil(g, start + 14)
      assert.equal(g.events.filter(e => e === 'hit').length, action === 'roll' ? 0 : 1)
      assert.equal(g.over, false)
    })
  }
}

test('timed zones visit all five places per shuffle and avoid the two recent places', () => {
  const g = clearRoad()
  const history = []
  assert.equal(g.zone, 'swanston')
  assert.equal(g.zoneDuration, 25)
  for (let i = 0; i < 25; i++) {
    history.push(g.zone)
    if (i % 5 === 4) {
      assert.deepEqual(new Set(history.slice(-5)), new Set(['bourke', 'collins', 'swanston', 'stkilda', 'yarra']))
    }
    assert.ok(!history.slice(-2).includes(g.nextZone))
    if (g.zone === 'yarra') assert.equal(g.zoneDuration, 25)
    else if (i) assert.ok(g.zoneDuration >= 36 && g.zoneDuration <= 48)
    const expected = g.nextZone
    const remaining = g.zoneDuration - g.zoneTime
    const time = g.time
    const distance = g.distance
    update(g, remaining - .01)
    assert.equal(g.zone, history.at(-1))
    update(g, .02)
    assert.equal(g.zone, expected)
    assert.ok(Math.abs(g.zoneTime - .01) < 1e-7)
    assert.ok(Math.abs(g.time - time - remaining - .01) < 1e-7)
    assert.ok(g.distance > distance)
  }
})

test('route changes keep the active jump, approaching obstacles, speed and score', () => {
  const g = clearRoad(24)
  g.zoneTime = 24.9
  g.bonus = 30
  g.coins = 3
  g.danger = 6
  g.objects.push({type:'tram', moving:true, length:24, x:1, z:30})
  input(g, 'jump')
  update(g, .2)
  assert.notEqual(g.zone, 'swanston')
  assert.ok(g.y > 0)
  assert.equal(g.speed, 24)
  assert.equal(g.coins, 3)
  assert.equal(g.score, 31)
  assert.ok(Math.abs(g.danger - 5.8) < 1e-7)
  assert.ok(Math.abs(g.objects[0].z - (30 - g.distance * 1.55)) < 1e-7)
})

function pairCourse(number) {
  const g = streetGame()
  g.yellowAt = g.blueAt = Infinity
  for (let i = 0; i < 100 && g.rows < number; i++) {
    g.objects = []
    update(g, 2)
  }
  const prompt = g.objects.find(o => o.encounter === number && o.forced)
  assert.ok(prompt)
  const pair = g.objects.filter(o => o.type === 'tram' && o.encounter === number)
  assert.equal(new Set([prompt.x, ...pair.map(o => o.x)]).size, 3)
  g.x = g.lane = prompt.x
  runUntil(g, g.distance + prompt.z - 15)
  return {g, prompt}
}

test('forced challenges cycle through roll, jump and bounce', () => {
  assert.deepEqual([2, 4, 6, 10, 14, 18].map(n => pairCourse(n).prompt.type),
    ['sign', 'barrier', 'bounce', 'sign', 'barrier', 'bounce'])
})

for (const speed of [16, 48]) {
  for (const action of ['jump', 'roll', 'stand']) {
    test('forced barrier at ' + speed + ' with ' + action, () => {
      const {g, prompt} = pairCourse(4)
      g.speed = speed
      g.lastCoin = g.time
      const target = g.distance + prompt.z
      runUntil(g, target - .32 * speed / 3.6)
      input(g, action)
      runUntil(g, target + 14)
      assert.equal(g.events.filter(e => e === 'hit').length, action === 'jump' ? 0 : 1)
    })
  }
  for (const action of ['early', 'late', 'jump at stack', 'run', 'wrong lane']) {
    test('stack and trampoline at ' + speed + ' with ' + action, () => {
      const {g, prompt} = pairCourse(6)
      g.speed = speed
      g.lastCoin = g.time
      const pad = g.distance + prompt.z
      const success = action === 'early' || action === 'late'
      if (success) {
        runUntil(g, pad + (action === 'early' ? 0 : 3) - .7 * speed / 3.6)
        input(g, 'jump')
      } else if (action === 'jump at stack') {
        runUntil(g, pad + 7.2 - .33 * speed / 3.6)
        input(g, 'jump')
      } else if (action === 'wrong lane') {
        input(g, prompt.x === 1 ? 'left' : 'right')
      }
      runUntil(g, pad + 8)
      if (success) assert.ok(g.y > 4)
      runUntil(g, pad + 17)
      assert.equal(g.events.includes('bounce'), success)
      assert.equal(g.events.filter(e => e === 'hit').length, success ? 0 : 1)
      assert.equal(g.y, 0)
    })
  }
}

function bonusCourse(speed = 48) {
  const g = clearRoad(speed)
  g.next = 34
  update(g, 1/60)
  const coin = g.objects.find(o => o.purple)
  const gap = g.objects.find(o => o.type === 'void' && o.mega)
  const mushroom = g.objects.find(o => o.type === 'mushroom')
  if (coin) g.x = g.lane = coin.x
  return {g, coin, gap, mushroom}
}

test('purple needs near-cap speed, and a hit cancels all three bonus objects', () => {
  assert.equal(bonusCourse(43.99).coin, undefined)
  const {g, coin, gap, mushroom} = bonusCourse(44)
  assert.ok(coin && gap && mushroom)
  assert.equal(gap.length, 13)
  assert.equal(gap.z - coin.z, 24)
  assert.ok(Math.abs(mushroom.z - gap.z - 6.5) < 1e-7)
  assert.ok(g.megaAt - g.time >= 45 && g.megaAt - g.time <= 75)
  g.objects.push({type:'barrier', x:g.x, z:.1, length:.6})
  update(g, .1)
  assert.ok(Math.abs(g.speed - 30.8) < 1e-7)
  assert.ok([coin, gap, mushroom].every(o => !g.objects.includes(o)))
  assert.equal(g.megaAt, 0)
  g.speed = 48
  update(g, 2)
  assert.ok(g.objects.some(o => o.purple))
})

for (const lead of [.1, 4.5, 9]) {
  test('mega leap takes off ' + lead + ' m before the void and collects one mushroom', () => {
    const {g, gap} = bonusCourse(46)
    const edge = gap.z + g.distance
    runUntil(g, edge - lead)
    assert.equal(g.speed, 80)
    assert.ok(g.mega > 1.8 && g.mega < 2.4)
    input(g, 'jump')
    runUntil(g, edge + 25)
    assert.equal(g.bonus, 1000)
    assert.equal(g.score, Math.floor(g.distance) + 1000)
    assert.deepEqual(g.events, ['mega', 'jump', 'mushroom'])
    assert.equal(g.y, 0)
    update(g, g.mega + .001)
    assert.equal(g.speed, 46)
    assert.equal(g.mega, 0)
    assert.ok(g.objects.every(o => o.z / (o.moving ? 1.55 : 1) > 25))
  })
}

test('a lateral jump from safe road cannot take the mushroom', () => {
  const {g, gap} = bonusCourse()
  const edge = gap.z + g.distance
  runUntil(g, edge - 16)
  const direction = gap.x === 1 ? 'left' : 'right'
  input(g, direction)
  runUntil(g, edge - 4)
  input(g, 'jump')
  input(g, direction === 'left' ? 'right' : 'left')
  runUntil(g, edge + 15)
  assert.equal(g.x, gap.x)
  assert.equal(g.bonus, 0)
  assert.equal(g.events.includes('mushroom'), false)
})

test('a missed mega jump freezes movement for the fall before game over', () => {
  const {g, gap} = bonusCourse()
  runUntil(g, gap.z)
  update(g, .05)
  assert.ok(g.fall > 0)
  const distance = g.distance
  input(g, 'jump')
  update(g, .5)
  assert.equal(g.over, false)
  assert.equal(g.fell, false)
  update(g, .2)
  assert.equal(g.over, true)
  assert.equal(g.fell, true)
  assert.equal(g.distance, distance)
  assert.deepEqual(g.events, ['mega', 'fall', 'over'])
})

test('skipping the purple coin leaves a safe detour in either free lane', () => {
  const {g, gap} = bonusCourse()
  for (const x of [-1, 0, 1].filter(x => x !== gap.x)) {
    const route = structuredClone(g)
    route.x = route.lane = x
    runUntil(route, gap.z + 18)
    assert.equal(route.fall, 0)
    assert.equal(route.mega, 0)
    assert.equal(route.bonus, 0)
  }
})

for (const speed of [16, 48]) {
  for (const action of ['pad', 'late pad', 'jump at edge', 'detour']) {
    test('trampoline void at ' + speed + ' with ' + action, () => {
      const g = streetGame()
      g.yellowAt = g.blueAt = Infinity
      while (g.rows < 5) {
        g.objects = []
        update(g, 1)
      }
      const pad = g.objects.find(o => o.gap)
      const gap = g.objects.find(o => o.type === 'void' && !o.mega)
      assert.ok(Math.abs(gap.z - pad.z - 6) < 1e-7)
      assert.equal(gap.x, pad.x)
      assert.equal(gap.length, 13)
      g.x = g.lane = action === 'detour' ? (pad.x === 1 ? 0 : 1) : pad.x
      runUntil(g, g.distance + pad.z - 15)
      g.speed = speed
      g.lastCoin = g.time
      const edge = g.distance + gap.z
      if (action === 'jump at edge') {
        runUntil(g, edge - .25)
        input(g, 'jump')
        update(g, 2)
        assert.equal(g.fell, true)
      } else {
        if (action !== 'detour') {
          runUntil(g, edge - 6 + (action === 'pad' ? 0 : 3) - .7 * speed / 3.6)
          input(g, 'jump')
        }
        runUntil(g, edge + 17)
        assert.equal(g.events.includes('bounce'), action !== 'detour')
        assert.equal(g.y, 0)
        assert.equal(g.fall, 0)
      }
    })
  }
}

function riverGame(speed) {
  return Object.assign(createGame(), {
    zone: 'yarra', nextZone: 'bourke', waterAt: Infinity, speed,
    yellowAt: Infinity, blueAt: Infinity
  })
}

for (const speed of [16, 48]) {
  for (const action of ['auto-hop', 'jump left', 'straight ahead', 'jump ahead']) {
    test('Yarra transfer at ' + speed + ' with ' + action, () => {
      const g = riverGame(speed)
      const ferry = g.objects.find(o => o.type === 'tram')
      const stern = (ferry.z + ferry.length) / 1.55
      runUntil(g, 33)
      input(g, 'right')
      runUntil(g, 40)
      assert.equal(g.y, 3)
      assert.equal(g.aboard, ferry)
      assert.equal(ferry.exit, -1)
      if (action === 'jump left' || action === 'auto-hop') {
        if (action === 'jump left') input(g, 'jump')
        input(g, 'left')
        runUntil(g, 42)
        assert.ok(g.y > 3)
        runUntil(g, stern + 11)
        assert.equal(g.x, 0)
        assert.equal(g.y, 0)
        assert.equal(g.splash, false)
      } else {
        runUntil(g, stern - .3)
        if (action === 'jump ahead') input(g, 'jump')
        update(g, 2)
        assert.equal(g.splash, true)
        assert.equal(g.over, true)
        assert.equal(g.events.at(-2), 'splash')
        assert.equal(g.events.at(-1), 'over')
      }
    })
  }

  test('Yarra trampoline boarding and safe straight landing at ' + speed, () => {
    const g = riverGame(speed)
    const pad = g.objects.find(o => o.type === 'bounce')
    const boat = g.objects.find(o => o.type === 'tram' && o.model === 'Z')
    const end = (boat.z + boat.length) / 1.55
    g.objects = [pad, boat]
    g.x = g.lane = boat.x
    runUntil(g, pad.z - .7 * speed / 3.6 + 1)
    input(g, 'jump')
    runUntil(g, end - 2)
    assert.equal(g.y, 3)
    assert.equal(g.aboard, boat)
    runUntil(g, end + 9)
    assert.equal(g.y, 0)
    assert.equal(g.splash, false)
  })

  test('moving gangway covers the ferry channel at ' + speed, () => {
    const g = riverGame(speed)
    g.objects = []
    g.rows = 2
    g.next = 18
    g.megaAt = Infinity
    update(g, 1/60)
    const ramp = g.objects.find(o => o.type === 'ramp')
    const boat = g.objects.find(o => o.type === 'tram' && o.x === ramp.x)
    const channel = waterCuts(g).find(o => o.ferry === boat)
    assert.ok(Math.abs(channel.z - ramp.z) < 1e-7)
    g.x = g.lane = ramp.x
    runUntil(g, 30)
    assert.equal(g.y, 3)
    assert.equal(g.aboard, boat)
    input(g, 'left')
    runUntil(g, 45)
    assert.equal(g.y, 0)
    assert.equal(g.splash, false)
  })

  test('Yarra generates jumpable gaps and clear detours at ' + speed, () => {
    const g = riverGame(speed)
    g.waterAt = 0
    g.objects = []
    g.next = 90
    update(g, .1)
    const water = g.objects.find(o => o.type === 'water')
    assert.ok(water)
    assert.ok(waterCuts(g).includes(water))
    const start = g.distance + water.z
    g.x = g.lane = water.x
    const missed = structuredClone(g)
    const detour = structuredClone(g)
    detour.x = detour.lane = water.x ? 0 : 1
    runUntil(detour, start + 4)
    runUntil(g, start - .15 * speed / 3.6)
    input(g, 'jump')
    runUntil(g, start + 4)
    assert.equal(g.splash, false)
    update(missed, 5)
    assert.equal(missed.splash, true)
    assert.equal(missed.over, true)
  })
}

test('exposed water before the bow is lethal only in the river', () => {
  const g = riverGame(16)
  const city = streetGame()
  for (const game of [g, city]) {
    game.objects = [{type:'tram', x:0, z:11, length:24, moving:true}]
    update(game, 1.5)
  }
  assert.equal(g.splash, true)
  assert.equal(city.fall, 0)
})

test('the incoming river blend does not open water under the player', () => {
  const g = clearRoad()
  g.nextZone = 'yarra'
  g.zoneTime = 24.54
  g.objects.push({type:'tram', x:0, z:5.5, length:24, moving:true})
  update(g, .5)
  assert.equal(g.zone, 'yarra')
  assert.equal(g.fall, 0)
  input(g, 'left')
  update(g, 1)
  assert.equal(g.splash, false)
})

test('an outgoing river does not carry missing pontoons onto the street', () => {
  const g = riverGame(16)
  g.zoneTime = 21.9
  g.objects = [{type:'water', x:0, z:14, length:2.15}]
  update(g, 4)
  assert.equal(g.zone, 'bourke')
  assert.equal(g.fall, 0)
  assert.ok(g.objects.every(o => o.type !== 'water'))
})
