// A shared sixteenth-note clock carries the band between locations.
// Times are audio-clock seconds, pitches are MIDI notes.
let ctx, master, band, effects, room, noise, keys, bass
let muted = false, paused = false, playing = false
let tonic, pop, current, incoming, step, next, bpm, sectionStart, lastTick
let harmony, phraseBar, changes, swing
const pick = list => list[Math.floor(Math.random() * list.length)]
const hz = note => 440 * 2 ** ((note - 69) / 12)

// Relative keys. Offsets are from the major tonic, e.g. C major / A minor.
// Each voicing starts with a bass root followed by four upper voices.
const chords = {
  i9: [-3, 0, 4, 7, 11], iv9: [2, 5, 9, 12, 16], v7: [4, 7, 11, 14, 16],
  IV: [5, 5, 9, 12, 16], V: [7, 5, 7, 11, 14], iii: [4, 4, 7, 11, 14],
  vi: [-3, 0, 4, 7, 9], III7: [4, 4, 8, 11, 14],
  v: [7, 5, 7, 10, 14], I7: [0, 4, 7, 10, 12]
}
const minor = [
  ['i9','iv9','i9','v7'], ['i9','IV','iv9','i9'], ['iv9','v7','i9','i9']
]
const royalRoad = ['IV','V','iii','vi']
const twoOfUs = ['IV','III7','vi','v','IV','III7','vi','vi']
const pentatonic = [0, 3, 5, 7, 10, 12, 15]

// Vary the lead's overtone spectrum and articulation with the neighbourhood.
// Each pair of rhythms gives the hip-hop and city pop versions of a motif.
const scores = {
  swanston: {ratio: 2.01, duration: 1.5, swing: .19, kicks: [0,7,10], riffs: [[2,6,14], [0,3,6,8,10,14]]},
  bourke: {ratio: 3.02, duration: .8, swing: .15, kicks: [0,3,8,10], riffs: [[0,3,10,13], [2,3,6,9,10,14]]},
  stkilda: {ratio: 1.01, duration: 2.3, swing: .17, kicks: [0,6,11], riffs: [[0,10], [0,4,7,10,13]]},
  yarra: {ratio: 3.97, duration: 1.2, swing: .14, kicks: [0,6,10], riffs: [[0,3,10], [0,2,3,6,8,10,14]]},
  collins: {ratio: 2.51, duration: 1.7, swing: .22, kicks: [0,5,7,11], riffs: [[1,8,13], [0,2,5,8,11,14]]}
}

function init() {
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) return
  ctx = new Audio()
  master = ctx.createGain()
  master.gain.value = muted ? 0 : .76
  master.connect(ctx.destination)
  const wave = partials => ctx.createPeriodicWave(new Float32Array(partials.length), partials)
  keys = wave([0, 1, .22, .08, .045, .02])
  bass = wave([0, 1, .38, .13, .04])
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1
}

function arrange(zone) {
  const score = scores[zone]
  const riff = score.riffs[+pop]
  // A two-bar call and response, re-written at each phrase and arrival.
  const melody = Array.from({length: 2}, () => {
    let degree = pick([1,2,3,4])
    return Object.fromEntries(riff.map(i => {
      degree = Math.max(0, Math.min(6, degree + pick([-2,-1,0,1,2])))
      return [i, degree]
    }))
  })
  const bassLine = pop ? pick([[0,3,6,9,11,14], [0,2,5,7,10,14], [0,3,6,8,11,15]]) :
    pick([[0,10], [0,7,12], [0,6,10]])
  return {zone, score, melody, bassLine, accent: pick([3,7,11,14]), chordHit: pick([6,9,10])}
}

function tempo(speed) {
  const fraction = Math.max(0, Math.min(1, (speed - 11.2) / (48 - 11.2)))
  return pop ? 90 + 14 * fraction : 72 + 16 * fraction
}

function beginScene() {
  if (!ctx) init()
  if (!ctx) return
  pauseAudio(false)
  for (const old of [band, effects]) old?.gain.setTargetAtTime(0, ctx.currentTime, .012)
  playing = false
  effects = ctx.createGain()
  effects.connect(master)
}

// Cue off the animation clock so pauses and slow frames don't let the
// sound get ahead of the picture. The music has its own clock, started at GO.
export const biteTimes = { first: 3.88, second: 5.08, dash: 5.89, catch: .61 }
const intro = [
  [0, 'bell'], [1.83, 'shock'], [2.24, 'pant'], [2.59, 'pant'], [2.92, 'pant'],
  [3.23, 'pant'], [biteTimes.first, 'chomp'], [biteTimes.second, 'chomp'], [biteTimes.dash, 'dash']
]
let cue = 0

export function startIntro() {
  beginScene()
  tonic = 50
  cue = 0
  tickIntro(0)
}

export function tickIntro(elapsed) {
  if (!ctx || playing || paused) return
  while (cue < intro.length && elapsed >= intro[cue][0]) {
    sound(intro[cue++][1])
  }
}

export function startAudio(game) {
  beginScene()
  if (!ctx) return
  cue = intro.length
  band = ctx.createGain()
  band.connect(master)
  // Synthesize a short room impulse from decaying white noise.
  room = ctx.createConvolver()
  const impulse = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .62), ctx.sampleRate)
  const reflections = impulse.getChannelData(0)
  const white = noise.getChannelData(0)
  for (let i = 0; i < reflections.length; i++) {
    reflections[i] = white[i] * (1 - i / reflections.length) ** 3
  }
  room.buffer = impulse
  const wet = ctx.createGain()
  wet.gain.value = .16
  room.connect(wet).connect(band)
  tonic = pick([48, 50, 51, 53, 55])
  pop = Math.random() < .5
  changes = pop ? pick([royalRoad, twoOfUs]) : pick(minor)
  phraseBar = 0
  current = arrange(game.zone)
  incoming = null
  playing = true
  bpm = tempo(game.speed)
  step = 0
  lastTick = ctx.currentTime
  sectionStart = next = lastTick + .03
  tickAudio(game)
}

export function setMuted(value) {
  muted = value
  if (ctx) master.gain.setTargetAtTime(muted ? 0 : .76, ctx.currentTime, .012)
}

export function pauseAudio(value) {
  paused = value
  if (ctx) {
    if (paused) ctx.suspend()
    else ctx.resume()
  }
}

function tone(time, pitch, length, level, wave = 'sine', end = pitch, output = band, attack = .008, glide = length * .55) {
  const osc = ctx.createOscillator()
  if (typeof wave === 'string') osc.type = wave
  else osc.setPeriodicWave(wave)
  osc.frequency.setValueAtTime(pitch, time)
  if (pitch !== end) osc.frequency.exponentialRampToValueAtTime(end, time + glide)
  envelope(osc, time, length, level, attack, output)
}

function envelope(source, time, length, level, attack, output) {
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, time)
  gain.gain.linearRampToValueAtTime(level, time + attack)
  gain.gain.exponentialRampToValueAtTime(.0001, time + length)
  source.connect(gain).connect(output)
  if (output === band && attack > .01) gain.connect(room)
  if (source.buffer) source.start(time, Math.random() * (1 - length))
  else source.start(time)
  source.stop(time + length)
}

function hiss(time, pitch, length, level, output = band, attack = .002) {
  const source = ctx.createBufferSource()
  source.buffer = noise
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = pitch
  filter.connect(output)
  envelope(source, time, length, level, attack, filter)
}

// Two-operator FM. The modulator dies away faster than the carrier, leaving
// a glassy attack over a soft, sustained fundamental.
function fm(t, f, length, level, ratio, depth) {
  const carrier = ctx.createOscillator()
  const modulator = ctx.createOscillator()
  carrier.frequency.value = f
  modulator.frequency.value = f * ratio
  envelope(modulator, t, length * .56, f * depth, .003, carrier.frequency)
  envelope(carrier, t, length, level, .012, band)
}

function solo(track, level, t, beat, i) {
  if (level < .015) return
  const {ratio, duration} = track.score
  const degree = track.melody[phraseBar % 2][i]
  if (degree === undefined || Math.random() < .12) return
  const pitch = pop ? harmony[degree % 4 + 1] : -3 + pentatonic[degree]
  const f = hz(tonic + pitch + 12)
  if (pop) {
    fm(t, f, duration * beat, .077 * level, ratio, 1.15)
    tone(t, f * ratio, .24, .018 * level)
  } else {
    const attack = track.zone === 'stkilda' ? .08 : .016
    tone(t, f, duration * beat, .075 * level, 'sine', f * .997, band, attack)
    tone(t, f * ratio, beat * .6, .022 * level)
  }
}

function piano(t, beat, i) {
  const level = i === 0 ? .069 : .045
  harmony.slice(1).forEach((note, index) => {
    const f = hz(tonic + note)
    const time = t + index * (pop ? .006 : .012)
    if (pop) {
      fm(time, f, beat * (i ? 1.55 : 3), level, 2.005, .88)
    } else {
      tone(time, f, beat * (i ? 2 : 4), level, keys, f * .998, band, .019)
      // Slowly blooming, slightly detuned pad under the Rhodes.
      if (!i) tone(time, f * 1.004, beat * 4.6, .024, 'triangle', f, band, beat * .8)
    }
  })
}

function drums(track, t, i) {
  const accent = track.accent === i
  if ((pop ? i % 4 === 0 : track.score.kicks.includes(i)) || (accent && Math.random() < .4)) {
    tone(t, 142, pop ? .2 : .39, .26, 'sine', pop ? 51 : 43, band, .003, .046)
  }
  if (i === 4 || i === 12) {
    if (pop) {
      for (const delay of [0,.011,.024]) hiss(t + delay, 1650, delay === .024 ? .23 : .06, .15)
    } else {
      hiss(t + .016, 1950, .23, .14)
      tone(t + .014, 213, .14, .09, 'triangle', 154)
    }
  }
  if (pop) {
    hiss(t + Math.random() * .007, 7800, i % 4 === 2 ? .13 : .064, i % 2 ? .024 : .05)
  } else {
    if (i % 2 === 0 || accent) hiss(t + Math.random() * .014, 6600, i === 14 ? .18 : .078, i % 4 ? .047 : .028)
    // A low bed of vinyl hiss and scattered needle ticks.
    if (!(i % 4)) hiss(t, 3700, .92, .006)
    if (Math.random() < .55) hiss(t + Math.random() * .12, 1800 + Math.random() * 4500, .014, .035)
  }
}

function playStep(t, beat, mix) {
  const i = step % 16
  const track = mix < .5 ? current : incoming
  const turnaround = changes === twoOfUs && phraseBar === 3 && i === 8
  if (i === 0 || turnaround) {
    harmony = [...chords[turnaround ? 'I7' : changes[phraseBar]]]
    // Invert one upper voice, keeping the bass root in place.
    if (Math.random() < .5) harmony.push(harmony.splice(1, 1)[0] + 12)
  }
  drums(track, t, i)
  if (track.bassLine.includes(i) || turnaround) {
    const interval = i === 0 || turnaround ? 0 : pick(pop ? [0,7,12,12] : [0,0,7])
    const f = hz(tonic + harmony[0] - 12 + interval)
    tone(t + .014, f, beat * (pop ? .95 : 1.9), .18, bass)
  }
  if (!i || turnaround || i === track.chordHit || (pop && i === 14)) piano(t, beat, i)
  solo(current, Math.cos(mix * Math.PI / 2), t, beat, i)
  if (incoming) solo(incoming, Math.sin(mix * Math.PI / 2), t, beat, i)
  if (i === 15) phraseBar++
  // Keep each swung pair exactly one eighth long through location changes.
  if (i % 2 === 0) swing = pop ? .035 : track.score.swing
}

function beginBar(t, speed) {
  const switchStyle = t - sectionStart >= 90
  if (switchStyle) {
    pop = !pop
    sectionStart = t
    bpm = tempo(speed)
  } else if (phraseBar < changes.length) return
  phraseBar = 0
  if (!pop) changes = pick(minor)
  else if (switchStyle) changes = pick([royalRoad, twoOfUs])
  else changes = changes === royalRoad ? twoOfUs : royalRoad
  current = arrange(current.zone)
  if (incoming) incoming = arrange(incoming.zone)
}

// Schedule slightly ahead. Smooth in audio-clock time so the tempo response
// doesn't vary with display refresh rate or the length of a sixteenth note.
export function tickAudio({speed, zone, nextZone, zoneTime, zoneDuration}) {
  if (!playing || paused) return
  const now = ctx.currentTime
  bpm += (tempo(speed) - bpm) * (1 - Math.exp(-(now - lastTick) / .28))
  lastTick = now
  if (current.zone !== zone) {
    current = incoming?.zone === zone ? incoming : arrange(zone)
    incoming = null
  }
  const remaining = zoneDuration - zoneTime
  if (remaining <= 3 && nextZone && incoming?.zone !== nextZone) incoming = arrange(nextZone)
  const mix = incoming ? Math.max(0, Math.min(1, 1 - remaining / 3)) : 0
  if (next < now) next = now + .01
  while (next < now + .125) {
    if (step % 16 === 0) beginBar(next, speed)
    const beat = 60 / bpm
    playStep(next, beat, mix)
    next += beat / 4 * (step % 2 ? 1 - swing : 1 + swing)
    step++
  }
}

function chomp(t) {
  // Jaw snap followed by a short, lower wooden clack.
  hiss(t, 2900, .065, .24, effects)
  tone(t, 480, .105, .12, 'triangle', 130, effects, .002, .031)
  tone(t + .029, 216, .19, .18, 'triangle', 72, effects, .004, .072)
  hiss(t + .04, 870, .145, .18, effects)
}

export function sound(event) {
  if (!ctx || paused) return
  const t = ctx.currentTime
  const chime = (note, delay, duration, level) => {
    const f = hz(tonic + note)
    tone(t + delay, f, duration, level, 'sine', f, effects)
    tone(t + delay, f * 2.68, duration * .4, level * .23, 'sine', f * 2.68, effects)
  }
  switch (event) {
    case 'shock':
      tone(t, 330, .32, .09, 'triangle', 995, effects, .025, .12)
      break
    case 'pant':
      hiss(t, 990, .22, .21, effects, .049)
      hiss(t + .045, 1860, .21, .092, effects, .038)
      tone(t, 184, .19, .026, 'triangle', 127, effects, .054)
      break
    case 'chomp':
      chomp(t)
      break
    case 'dash':
      tone(t, 1190, .32, .055, 'triangle', 305, effects, .032, .21)
      hiss(t, 1980, .37, .14, effects, .04)
      for (const delay of [.14,.34,.51,.66,.79,.91,1.02,1.12]) {
        tone(t + delay, 144, .084, .1, 'sine', 57, effects)
        hiss(t + delay, 850, .09, .12, effects)
      }
      break
    case 'catch':
      playing = false
      band.gain.setTargetAtTime(0, t, .09)
      chomp(t + biteTimes.catch)
      break
    case 'coin':
      chime(31, 0, .16, .07)
      chime(36, .046, .22, .06)
      break
    case 'blue':
      ;[24,28,31,35,38].forEach((n,i) => chime(n, i * .067, .48, .09))
      break
    case 'mega':
      // Two rising sweeps resolve into an open fifth as the boost kicks in.
      for (const interval of [0, 7]) {
        const f = hz(tonic + interval)
        tone(t, f, .52, .08, 'triangle', f * 4, effects, .035, .19)
        chime(24 + interval, .19, .52, .078)
      }
      chime(36, .26, .6, .065)
      break
    case 'mushroom':
      // A longer reward flourish with a high, quiet echo.
      ;[19,24,28,33,31,38,36].forEach((n,i) => {
        chime(n, i * .063, i === 6 ? .94 : .42, .077)
        chime(n + 12, i * .063 + .115, .29, .023)
      })
      break
    case 'splash':
      band.gain.setTargetAtTime(.22, t, .09)
      // Low impact, spreading spray, then a few rising bubbles.
      tone(t, 170, .24, .11, 'sine', 54, effects, .009, .09)
      hiss(t, 560, .42, .32, effects)
      hiss(t + .045, 3200, .55, .15, effects)
      for (const [delay, pitch] of [[.12,310], [.205,540], [.32,420], [.44,730]]) {
        tone(t + delay, pitch, .12, .048, 'sine', pitch * 1.68, effects, .006, .055)
      }
      break
    case 'fall':
      // Leave room for the game-over notes after the drop.
      band.gain.setTargetAtTime(.22, t, .09)
      tone(t, 630, .63, .105, 'sine', 68, effects, .06, .49)
      tone(t + .14, 390, .49, .07, 'triangle', 48, effects, .045, .34)
      hiss(t, 940, .6, .074, effects)
      break
    case 'jump':
      tone(t, 255, .18, .064, 'sine', 493, effects)
      break
    case 'bounce':
      tone(t, 155, .29, .11, 'triangle', 690, effects)
      break
    case 'hit':
      hiss(t, 740, .38, .27, effects)
      tone(t, 167, .4, .25, 'triangle', 38, effects)
      break
    case 'over':
      playing = false
      band.gain.setTargetAtTime(0, t, .08)
      ;[19,16,14,12].forEach((n,i) => chime(n, .1 + i * .18, .95, .12))
      break
    case 'bell':
      for (const delay of [0, .23]) {
        chime(26, delay, 1.25, .105)
        chime(26.13, delay, .8, .06)
      }
  }
}
