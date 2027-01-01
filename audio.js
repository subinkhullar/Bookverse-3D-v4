import { S, prefs } from './database.js'
import { A, $, B, X, sel, F, check, modal, toast, esc } from './modules/ui.js'
const modes = [
  'Silent',
  'Rainy Library',
  'Fireplace',
  'Forest Ambience',
  'Soft Piano',
  'Cafe Ambience',
  'Night Rain',
  'White Noise',
]
let ctx,
  source,
  master,
  piano,
  state = 'Stopped',
  offset = 0,
  started = 0,
  track = '',
  savedText = '',
  generation = 0
const synth = window.speechSynthesis
function context() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.connect(ctx.destination)
  }
  ctx.resume()
  return ctx
}
function volume() {
  if (master) master.gain.value = S.mute ? 0 : +S.volume / 100
  if (piano) piano.volume = S.mute ? 0 : +S.volume / 100
}
function soundscape(name) {
  const c = context(),
    rate = 22050,
    count = rate * 18,
    buffer = c.createBuffer(2, count, rate)
  for (let ch = 0; ch < 2; ch++) {
    const a = buffer.getChannelData(ch)
    let low = 0,
      warm = 0,
      burst = 0,
      pitch = 0
    for (let i = 0; i < count; i++) {
      const t = i / rate,
        x = Math.random() * 2 - 1
      low += 0.023 * (x - low)
      warm += 0.2 * (x - warm)
      const rain = name === 'Rainy Library'
      let y = x * 0.11
      if (name === 'Fireplace') {
        if (Math.random() < 0.00085) burst = Math.random() * 0.48
        burst *= 0.989
        y = low * 0.78 + warm * burst * 2 + x * 0.009
      } else if (name === 'Forest Ambience') {
        const u = (t + ch * 0.61) % 3
        y =
          low * (0.38 + 0.18 * Math.sin(t * 2.094)) +
          warm * 0.025 +
          (u < 0.46
            ? 0.054 * Math.sin((Math.PI * u) / 0.46) ** 3 * Math.sin(u * 13300 + Math.sin(u * 39) * 22)
            : 0)
      } else if (name === 'Cafe Ambience') {
        if (i % 4400 === 0) pitch = 100 + Math.random() * 140
        y =
          low * 0.65 +
          warm * 0.072 +
          Math.sin(t * pitch * 6.28) * 0.02 * Math.sin((Math.PI * (i % 4400)) / 4400) ** 2
        if (t % 6 < 0.16) y += 0.036 * Math.sin(6.28 * 1180 * t) * Math.exp(-26 * (t % 6))
      } else if (name !== 'White Noise') {
        if (Math.random() < 0.004) burst = Math.random() * 0.2
        burst *= 0.989
        y =
          warm * (rain ? 0.28 : 0.17) +
          low * (rain ? 0.3 : 0.7) +
          x * burst +
          (!rain ? 0.05 * Math.sin(220 * t) * Math.sin(t * 0.35) ** 8 : 0)
      }
      a[i] = y * Math.min(1, i / 180, (count - i) / 180)
    }
  }
  return buffer
}
function sync() {
  const status = $('#audioState')
  if (status) status.textContent = state + ' · ' + S.mode
  document.body.classList.toggle('playing', state === 'Playing')
}
A.stopAudio = () => {
  generation++
  if (source) {
    source.onended = null
    source.stop()
    source.disconnect()
    source = null
  }
  if (piano) {
    piano.pause()
    piano.currentTime = 0
  }
  offset = 0
  state = 'Stopped'
  sync()
}
A.playAudio = async () => {
  if (S.mode === 'Silent') {
    A.stopAudio()
    return toast('Choose a soundscape to play.')
  }
  if (state === 'Playing') return
  const id = ++generation
  track = S.mode
  if (track === 'Soft Piano') {
    piano ??= new Audio('assets/audio/reading.mp3')
    piano.loop = !!S.loop
    piano.onended = A.stopAudio
    volume()
    await piano.play()
    if (id !== generation) return
  } else {
    const c = context()
    source = c.createBufferSource()
    source.buffer = soundscape(track)
    source.loop = !!S.loop
    source.connect(master)
    volume()
    source.onended = A.stopAudio
    started = c.currentTime - offset
    source.start(0, offset % 18)
  }
  state = 'Playing'
  sync()
}
A.pauseAudio = () => {
  if (state !== 'Playing') return
  if (track === 'Soft Piano') piano.pause()
  else {
    offset = ctx.currentTime - started
    source.onended = null
    source.stop()
    source.disconnect()
    source = null
  }
  state = 'Paused'
  sync()
}
A.tone = () => {
  if (S.mute || !window.AudioContext) return
  const c = context(),
    o = c.createOscillator(),
    g = c.createGain()
  o.frequency.value = 590
  g.gain.setValueAtTime(0.026, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.19)
  o.connect(g)
  g.connect(c.destination)
  o.start()
  o.stop(c.currentTime + 0.2)
}
document.addEventListener('click', (e) => {
  if (S?.effects && e.target.closest('button') && e.isTrusted) A.tone()
})
const voices = () => synth?.getVoices() || []
A.speak = (t) => {
  savedText = t
  A.audio()
  A.say()
}
A.say = () => {
  if (!synth || !savedText) return toast('Select a description, entry or note to read aloud.')
  synth.cancel()
  const u = new SpeechSynthesisUtterance(savedText)
  u.rate = Number(S.rate)
  u.voice = voices().find((v) => v.voiceURI === S.voice) || voices().find((v) => v.localService) || null
  if (
    u.voice &&
    !u.voice.localService &&
    !confirm('This voice may send text to a speech service. Continue?')
  )
    return
  u.onerror = (e) => {
    if (!['interrupted', 'canceled'].includes(e.error))
      $('#speechState') && ($('#speechState').textContent = 'Speech unavailable for this voice.')
  }
  u.onend = () => {
    if ($('#speechState')) $('#speechState').textContent = 'Finished'
  }
  synth.speak(u)
}
A.speechCmd = (k) => synth?.[k]()
A.audio = () => {
  const f = modal(
    'Soundscapes',
    `${sel('Ambience', 'mode', modes, S.mode)}<div class="row">${B('Play', 'playAudio', 'Play', 'primary') + B('Pause', 'pauseAudio', 'Pause') + B('Stop', 'stopAudio', 'Square')}</div><small id="audioState" role="status"></small>
 ${F('Ambient volume', 'volume', S.volume, 'range', 'min="0" max="100"')}<div class="row">${check('Mute', 'mute', S.mute) + check('Loop', 'loop', S.loop)}</div>
 <small>Original piano and synthesised environments. Audio stays off when you open the app.</small>
 <details><summary>Sound preferences</summary><div class="stack">${check('Interface sounds', 'effects', S.effects) + check('Reading timer sounds', 'timerSounds', S.timerSounds) + check('Notification sounds', 'notificationSounds', S.notificationSounds)}</div></details>
 <h3>Read aloud</h3>${
   synth
     ? sel(
         'Voice',
         'voice',
         [
           ['', 'Browser default'],
           ...voices().map((v) => [
             v.voiceURI,
             v.name + ' · ' + v.lang + (v.localService ? '' : ' · online'),
           ]),
         ],
         S.voice,
       ) +
       F('Speech rate', 'rate', S.rate, 'range', 'min="0.5" max="2" step="0.1"') +
       (savedText
         ? `<small id="speechState">${esc(savedText.slice(0, 90))}</small><div class="row">${B('Play', 'say', 'Play') + B('Pause', 'speechCmd', 'Pause', '', 'pause') + B('Resume', 'speechCmd', 'Play', '', 'resume') + B('Stop', 'speechCmd', 'Square', '', 'cancel')}</div>`
         : '<p>Use the speaker icon beside a description, note or definition. Voice availability varies by browser.</p>')
     : '<small>This browser does not support speech synthesis.</small>'
 }`,
  )
  sync()
  f.oninput = async (e) => {
    const t = e.target,
      k = t.name,
      v = t.type === 'checkbox' ? t.checked : t.value
    if (k === 'mode') A.stopAudio()
    await prefs({ [k]: v })
    volume()
    sync()
    if (k === 'loop') {
      if (piano) piano.loop = v
      if (source) source.loop = v
    }
  }
}
A.clearSpeech = () => {
  savedText = ''
  synth?.cancel()
}
