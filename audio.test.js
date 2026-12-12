import { test } from 'node:test'
import assert from 'node:assert/strict'

// Record Web Audio events against a manually advanced clock. The tests infer
// tempo from the snare on beats two and four, independent of the lead pattern.
function harness(t, seed) {
  const notes = [], fades = []
  const param = {
    setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {},
    setTargetAtTime(value) { fades.push(value) }
  }
  const node = () => ({
    connect(target) { this.output = target; return target },
    gain: param, delayTime: {}, frequency: {}, start() {}, stop() {}
  })
  const ctx = {
    currentTime: 0, sampleRate: 128,
    createGain: node, createConvolver: node, createBiquadFilter: node,
    createBufferSource() {
      return {
        ...node(),
        start(time) { notes.push({time, noise: this.output.output.frequency.value}) }
      }
    },
    createPeriodicWave: (_, partials) => partials,
    createBuffer: () => ({ getChannelData: () => new Float32Array(128) }),
    resume() { this.running = true },
    suspend() { this.running = false },
    createOscillator() {
      const note = node()
      note.frequency = {...param, setValueAtTime(f) { note.pitch = f }}
      note.setPeriodicWave = wave => { note.wave = wave }
      note.start = time => notes.push({time, pitch: note.pitch ?? note.frequency.value, wave: note.wave})
      return note
    }
  }
  globalThis.window = {AudioContext: function () { return ctx }}
  t.after(() => { delete globalThis.window })
  t.mock.method(Math, 'random', () => (seed = seed * 16807 % 2147483647) / 2147483647)
  const game = {speed: 16, zone: 'swanston', nextZone: 'bourke', zoneTime: 0, zoneDuration: 25}
  return {ctx, notes, game, fades}
}

async function setup(t, seed = 2) {
  const state = harness(t, seed)
  const audio = await import('./audio.js?' + encodeURIComponent(t.name))
  const {ctx, game, notes} = state
  function advance(seconds) {
    for (let i = 0; i < seconds * 60; i++) {
      if (ctx.running) {
        ctx.currentTime += 1 / 60
        game.zoneTime += 1 / 60
      }
      audio.tickAudio(game)
    }
  }
  audio.startAudio(game)
  function snares() {
    // Treat the three short bursts of a synthesised clap as one backbeat.
    return notes.filter(n => n.pitch === 213 || n.noise === 1650)
      .map(n => n.time).filter((time, i, times) => !i || time - times[i-1] > .1)
  }
  return {...state, audio, advance, snares}
}

// The first seeded stream starts in hip-hop, the second in city pop.
for (const [style, seed, slow, fast] of [['hip-hop',2,72,88], ['city pop',1,90,104]]) {
  test(style + ' tempo follows speed including collision slowdown', async t => {
    const {game, advance, snares} = await setup(t, seed)
    function check(expected) {
      advance(2)
      const start = snares().length
      advance(6)
      const beats = snares().slice(start)
      assert.ok(beats.length >= 3)
      for (let i = 1; i < beats.length; i++) {
        const measured = 120 / (beats[i] - beats[i-1])
        assert.ok(Math.abs(measured - expected) < .1, measured + ' vs ' + expected)
      }
    }
    game.zoneDuration = 90
    check(slow + (fast - slow) * (16 - 11.2) / (48 - 11.2))
    game.speed = 48
    check(fast)
    game.speed = 11.2
    check(slow)
  })
}

test('style switches on a bar after 90 seconds and returns after another 90', async t => {
  const {advance, notes, game} = await setup(t)
  game.zoneDuration = 240
  advance(190)
  const firstClap = notes.find(n => n.noise === 1650)
  assert.ok(firstClap.time > 90 && firstClap.time < 95)
  const resumedSnare = notes.find(n => n.time > firstClap.time && n.pitch === 213)
  assert.ok(resumedSnare.time > 180 && resumedSnare.time < 188)
})

test('fresh runs generate distinct arrangements', async t => {
  const {advance, notes, game, audio} = await setup(t)
  const runs = new Set()
  for (let i = 0; i < 5; i++) {
    notes.length = 0
    audio.startAudio(game)
    advance(5)
    runs.add(notes.filter(n => n.pitch).map(n => n.pitch).join(','))
  }
  assert.equal(runs.size, 5)
})

test('all five locations change the arrangement without restarting the drum clock', async t => {
  const {game, advance, notes, snares} = await setup(t)
  const zones = ['swanston','bourke','stkilda','yarra','collins','swanston']
  const solos = []
  game.zoneDuration = 9
  for (const [i, zone] of zones.entries()) {
    Object.assign(game, {zone, nextZone: zones[i + 1], zoneTime: 0})
    const start = notes.length
    advance(6)
    solos.push(notes.slice(start).filter(n => !n.wave && n.pitch > 250))
    advance(3)
  }
  assert.equal(new Set(solos.map(group => group.map(n => n.pitch).join())).size, 6)
  assert.notDeepEqual(solos[0].map(n => n.pitch), solos[5].map(n => n.pitch))
  const beats = snares()
  assert.ok(beats.length > 31)
  for (let i = 1; i < beats.length; i++) assert.ok(beats[i] - beats[i-1] <= 120 / 74)
})

test('pause freezes scheduling, mute controls master gain, game over stops music and retry starts fresh', async t => {
  const {audio, advance, notes, ctx, fades, game} = await setup(t)
  advance(1)
  audio.pauseAudio(true)
  assert.equal(ctx.running, false)
  const previous = notes.length
  advance(2)
  assert.equal(notes.length, previous)
  audio.pauseAudio(false)
  audio.setMuted(true)
  assert.equal(fades.at(-1), 0)
  advance(2)
  assert.ok(notes.length > previous)
  audio.setMuted(false)
  assert.ok(fades.at(-1) > 0)
  audio.sound('over')
  const ended = notes.length
  advance(3)
  assert.equal(notes.length, ended)
  audio.startAudio(game)
  advance(1)
  assert.ok(notes.length > ended)
})
