import { createGame, input, update } from './game.js'
import { draw } from './render.js'
import { intro, caught, INTRO_DURATION, CATCH_DURATION } from './cinematics.js'
import { startIntro, tickIntro, startAudio, pauseAudio, sound, setMuted, tickAudio } from './audio.js'

const $ = selector => document.querySelector(selector)
const canvas = $('canvas')
const ctx = canvas.getContext('2d')
ctx.imageSmoothingEnabled = false

function read(key) {
  try { return localStorage.getItem('tram2.' + key) } catch { return null }
}
function save(key, value) {
  try { localStorage.setItem('tram2.' + key, value) } catch { /* Private browsing */ }
}

let best = Number(read('best')) || 0
let game, mode, resumeMode, elapsed, lastTime, gesture, animation, rewardUntil
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const format = value => Math.floor(value).toLocaleString('en-US')

function mute(value) {
  setMuted(value)
  $('#sound').classList.toggle('muted', value)
  $('#sound').ariaLabel = value ? 'Enable sound' : 'Mute sound'
  save('muted', value)
}
mute(read('muted') === 'true')
$('#sound').onclick = () => mute(!$('#sound').classList.contains('muted'))

function show(next) {
  cancelAnimationFrame(animation)
  gesture = null
  mode = next
  const paused = mode === 'pause'
  const scene = paused ? resumeMode : mode
  const overlay = paused || mode === 'over'
  canvas.classList.toggle('cinematic', scene === 'intro' || scene === 'catch')
  $('#title').hidden = mode !== 'menu'
  $('footer').hidden = !overlay && mode !== 'menu'
  $('#hud').hidden = mode !== 'run'
  $('#skip').hidden = mode !== 'intro'
  $('#pause').hidden = mode === 'menu' || overlay
  $('#overlay').hidden = !overlay
  $('#best').textContent = format(best)
  if (overlay) {
    $('#results').hidden = scene === 'intro'
    const ending = game.splash ? 'Splash!' : game.fell ? 'You fell!' : 'Caught!'
    $('h2').textContent = paused ? 'Paused' : ending
    $('#again span').textContent = paused ? 'Resume' : 'Retry'
    $('#results').textContent = format(game.score) + ' pts  ·  ' +
      format(game.distance) + ' m  ·  ' + format(game.coins) + (game.coins === 1 ? ' coin' : ' coins')
  }
}
show('menu')

function animate(next) {
  show(next)
  lastTime = performance.now()
  animation = requestAnimationFrame(frame)
}

function startRun() {
  startAudio(game)
  animate('run')
}

function play() {
  if (mode === 'pause') {
    pauseAudio(false)
    animate(resumeMode)
    return
  }
  if (mode !== 'menu' && mode !== 'over') return
  game = createGame()
  rewardUntil = 0
  if (mode === 'menu' && !reducedMotion.matches) {
    elapsed = 0
    startIntro()
    animate('intro')
  } else startRun()
}

function pause() {
  if (mode !== 'run' && mode !== 'intro' && mode !== 'catch') return
  resumeMode = mode
  pauseAudio(true)
  show('pause')
}

function skipOpening() {
  if (mode === 'intro') startRun()
}

$('#play').onclick = $('#again').onclick = play
$('#skip').onclick = canvas.onclick = skipOpening
$('#pause').onclick = pause
$('#home').onclick = () => show('menu')
window.addEventListener('blur', pause)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})

const controls = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', ArrowDown: 'roll', KeyS: 'roll'
}
window.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  const code = event.code
  if (code === 'Enter' && event.target.closest('button')) return
  if (!controls[code] && !['Enter', 'Escape', 'KeyP'].includes(code)) return
  event.preventDefault()
  if (event.repeat) return
  if (code === 'Escape' || code === 'KeyP') {
    if (mode === 'pause') play()
    else pause()
  } else if (mode === 'intro') {
    skipOpening()
  } else if (mode === 'run') {
    if (controls[code]) input(game, controls[code])
  } else if (code === 'Space' || code === 'Enter') play()
})

for (const button of document.querySelectorAll('.pad button')) {
  button.onpointerdown = () => input(game, button.dataset.action)
}

const surface = $('main')
surface.onpointerdown = e => {
  if (mode !== 'run' || !e.isPrimary || e.target.closest('button')) return
  surface.setPointerCapture(e.pointerId)
  gesture = { x: e.clientX, y: e.clientY }
}
surface.onpointermove = e => {
  if (!gesture || !e.isPrimary) return
  const dx = e.clientX - gesture.x
  const dy = e.clientY - gesture.y
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return
  input(game, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'roll' : 'jump'))
  gesture = null
}
surface.onlostpointercapture = () => { gesture = null }

const locations = {
  swanston: 'Swanston St',
  bourke: 'Bourke St',
  stkilda: 'St Kilda Rd',
  collins: 'Collins St',
  yarra: 'Yarra River'
}
const zone = $('#zone')
function showLocation({ zoneTime, zoneDuration, zone: current, nextZone }) {
  const upcoming = zoneDuration - zoneTime <= 3
  const place = upcoming ? nextZone : current
  zone.hidden = !place || (!upcoming && zoneTime >= 3)
  if (zone.hidden || (zone.dataset.place === place && zone.classList.contains('next') === upcoming)) return
  zone.dataset.place = place
  zone.classList.toggle('next', upcoming)
  zone.querySelector('b').textContent = locations[place]
}

const mega = $('#mega')
const reward = $('#reward')
function showBonuses() {
  mega.hidden = !(game.mega > 0)
  if (!mega.hidden) {
    mega.querySelector('span').textContent = (Math.ceil(game.mega * 10) / 10).toFixed(1) + 's'
    mega.style.setProperty('--remaining', game.mega / 3)
  }
  reward.hidden = game.time >= rewardUntil
  if (!reward.hidden) reward.style.opacity = Math.min(1, (rewardUntil - game.time) * 3)
}

function finishRun() {
  // Clear the bite caption before showing the result over the track.
  if (mode === 'catch') draw(ctx, game)
  sound('over')
  show('over')
}

function frame(time) {
  const delta = Math.max(0, (time - lastTime) / 1000)
  lastTime = time
  if (mode === 'intro') {
    elapsed += delta
    if (elapsed >= INTRO_DURATION || reducedMotion.matches) return startRun()
    tickIntro(elapsed)
    intro(ctx, elapsed)
  } else if (mode === 'catch') {
    elapsed += delta
    if (elapsed >= CATCH_DURATION || reducedMotion.matches) return finishRun()
    caught(ctx, elapsed, game)
  } else if (mode === 'run') {
    runFrame(Math.min(.1, delta))
    if (game.over) {
      if (game.score > best) {
        best = game.score
        save('best', best)
      }
      if (game.fell || game.splash || reducedMotion.matches) return finishRun()
      elapsed = 0
      sound('catch')
      show('catch')
    }
  } else return
  animation = requestAnimationFrame(frame)
}

function runFrame(dt) {
  while (dt > 0 && !game.over) {
    const step = Math.min(dt, 1 / 60)
    update(game, step)
    dt -= step
  }
  tickAudio(game)
  for (const event of game.events.splice(0)) {
    if (event === 'mushroom') rewardUntil = game.time + 1.5
    if (event !== 'over') sound(event)
  }
  draw(ctx, game)
  showLocation(game)
  showBonuses()
  $('#score').textContent = format(game.score)
  $('#coins').textContent = format(game.coins)
  $('#distance').textContent = format(game.distance) + ' m'
  $('#speed').textContent = game.speed.toFixed(1) + ' km/h'
  $('#danger').hidden = game.danger <= 0
  if (game.danger > 0) $('#danger span').textContent = game.danger.toFixed(1) + 's'
}
