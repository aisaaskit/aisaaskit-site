const demo = document.querySelector('#cli-demo')
const toggle = demo.querySelector('#play-cli')
const tabs = [...demo.querySelectorAll('.options button')]
const progress = demo.querySelector('progress')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const scenes = [...demo.querySelectorAll('.terminal')].map((panel) => ({
  panel,
  command: panel.querySelector('code').textContent,
  typed: panel.querySelector('pre span'),
  rows: panel.querySelectorAll('li'),
}))

// Each chapter holds on its complete command before advancing.
const duration = 4200
let index = 0
let elapsed = 0
let playing = false
let visible = false
let started = false
let frame
let last

function render() {
  const { panel, command, typed, rows } = scenes[index]
  const fraction = elapsed / duration
  progress.value = index + fraction
  const typing = !reduced.matches && fraction < 0.45
  panel.classList.toggle('typing', typing)
  panel.classList.toggle('working', !reduced.matches && fraction < 0.8)
  if (typing) {
    const prefix = command.slice(
      0,
      Math.ceil((command.length * fraction) / 0.45),
    )
    if (typed.textContent !== prefix) typed.textContent = prefix
  }
  rows.forEach((row, n) =>
    row.classList.toggle(
      'pending',
      !reduced.matches && fraction < 0.46 + n * 0.12,
    ),
  )
}

function select(i, time) {
  index = i
  elapsed = time
  scenes.forEach(({ panel }, n) => {
    panel.setAttribute('aria-hidden', String(n !== i))
    tabs[n].setAttribute('aria-pressed', String(n === i))
  })
  render()
}

function tick(now) {
  elapsed = Math.min(duration, elapsed + now - (last ?? now))
  last = now
  if (elapsed < duration) render()
  else if (index + 1 < scenes.length) select(index + 1, 0)
  else {
    render()
    return play(false)
  }
  frame = requestAnimationFrame(tick)
}

function play(value) {
  cancelAnimationFrame(frame)
  last = undefined
  playing = value
  const done = progress.value === progress.max
  if (playing && done) select(0, 0)
  toggle.textContent = playing ? 'Pause' : done ? 'Replay' : 'Play'
  demo.classList.toggle('playing', playing && visible && !document.hidden)
  if (demo.classList.contains('playing')) frame = requestAnimationFrame(tick)
}

toggle.hidden = false
toggle.addEventListener('click', () => {
  started = true
  play(!playing)
})
tabs.forEach((tab, i) =>
  tab.addEventListener('click', () => {
    started = true
    select(i, duration)
    play(false)
  }),
)
// Never change the selected command while someone is reading or copying it.
function inspect() {
  started = true
  select(index, duration)
  play(false)
}
demo.querySelector('.result-spacer').addEventListener('focusin', inspect)
demo.addEventListener('click', (e) => {
  if (e.target.matches('[data-copy]')) inspect()
})
document.querySelector('.watch-cli')?.addEventListener('click', () => {
  started = true
  select(0, 0)
  play(true)
})
reduced.addEventListener('change', inspect)
document.addEventListener('visibilitychange', () => play(playing))
new IntersectionObserver(
  ([entry]) => {
    visible = entry.intersectionRatio >= 0.35
    if (visible && !started && !reduced.matches) {
      started = true
      select(0, 0)
      play(true)
    } else play(playing)
  },
  { threshold: [0.35] },
).observe(demo)
