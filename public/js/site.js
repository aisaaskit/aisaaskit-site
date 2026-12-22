import { build } from './builder.js'
const scrim = document.querySelector('.scrim')
const narrow = matchMedia('(max-width: 760px)')
for (const toggle of document.querySelectorAll('[aria-controls]')) {
  const target = document.getElementById(toggle.getAttribute('aria-controls'))
  const open = (value) => {
    if (target.classList.contains('open') === value) return
    target.classList.toggle('open', value)
    toggle.closest('header,aside').classList.toggle('drawer-open', value)
    scrim.hidden = !value
    toggle.setAttribute('aria-expanded', String(value))
  }
  toggle.addEventListener('click', () =>
    open(!target.classList.contains('open')),
  )
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && target.classList.contains('open')) {
      open(false)
      toggle.focus()
    }
  })
  narrow.addEventListener('change', () => open(false))
  document.addEventListener('focusin', (e) => {
    if (!toggle.contains(e.target) && !target.contains(e.target)) open(false)
  })
  document.addEventListener('click', (e) => {
    if (e.target === scrim && target.classList.contains('open')) toggle.focus()
    if (!toggle.contains(e.target) && !target.contains(e.target)) open(false)
  })
}
for (const group of document.querySelectorAll('[data-switch]')) {
  const choices = group.querySelectorAll('[data-choice]')
  const panels = group.querySelectorAll('[data-panel]')
  choices.forEach((choice, i) =>
    choice.addEventListener('click', () => {
      choices.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
      panels.forEach((p, j) => (p.hidden = i !== j))
    }),
  )
}
for (const b of document.querySelectorAll('[data-copy]')) {
  const code = b.closest('.snippet,.terminal,.install').querySelector('code')
  let timeout
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent)
      b.textContent = 'Copied'
    } catch {
      window.getSelection().selectAllChildren(code)
      b.textContent = 'Selected'
    }
    clearTimeout(timeout)
    timeout = setTimeout(() => (b.textContent = 'Copy'), 1800)
  })
}
// Only fade the right edge while there is more code to reveal.
function markOverflow(pre) {
  pre.classList.toggle(
    'scrollable',
    pre.scrollWidth - pre.scrollLeft - pre.clientWidth > 1,
  )
}
const resize = new ResizeObserver((entries) =>
  entries.forEach(({ target }) => markOverflow(target)),
)
for (const pre of document.querySelectorAll('pre')) {
  resize.observe(pre)
  pre.addEventListener('scroll', () => markOverflow(pre), { passive: true })
}
document.fonts.ready.then(() =>
  document.querySelectorAll('pre').forEach(markOverflow),
)
const form = document.querySelector('#builder')
if (form) {
  const fields = form.elements
  const error = document.querySelector('#error')
  const output = document.querySelector('#result-region')
  let previousStorage = 'r2'
  const notes = {
    r2: document.querySelector('#storage-note').textContent,
    d1: 'Bind DB to D1. SQL WorkspaceFS preserves binary bytes. Remove unused R2 bindings only if no other part of your app needs them.',
    memory:
      'The minimal Worker has no database bindings. Files and sessions in memory can disappear when the isolate restarts.',
  }
  function update() {
    try {
      const { commands, code, workspace } = build(
        fields.project.value,
        fields.sandbox.checked,
        fields.steps.valueAsNumber,
        fields.cost.valueAsNumber,
        fields.release.checked,
        fields.storage.value,
      )
      document.querySelector('#commands code').textContent = commands
      document.querySelector('#agent code').textContent = code
      document.querySelector('#storage-code code').textContent = workspace
      document.querySelector('#storage-note').textContent =
        notes[fields.storage.value]
      document.querySelector('#runner-note').hidden = !fields.sandbox.checked
      output.classList.remove('paused')
      output.querySelectorAll('pre').forEach(markOverflow)
      error.textContent = ''
    } catch (e) {
      error.textContent = e.message + ' Showing the last valid setup.'
      output.classList.add('paused')
    }
  }
  form.addEventListener('input', ({ target }) => {
    if (target === fields.minimal)
      fields.storage.value = fields.minimal.checked ? 'memory' : previousStorage
    if (target === fields.storage)
      fields.minimal.checked = fields.storage.value === 'memory'
    if (fields.storage.value !== 'memory')
      previousStorage = fields.storage.value
    update()
  })
  form.addEventListener('reset', () => {
    previousStorage = 'r2'
    requestAnimationFrame(update)
  })
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    update()
  })
  update()
}
