import { build } from './builder.js'
for (const toggle of document.querySelectorAll('[aria-controls]')) {
  const target = document.getElementById(toggle.getAttribute('aria-controls'))
  const open = (value) => {
    target.classList.toggle('open', value)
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
  document.addEventListener('click', (e) => {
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
const form = document.querySelector('#builder')
if (form) {
  const fields = form.elements
  const error = document.querySelector('#error')
  const output = document.querySelector('#result-region')
  function update() {
    try {
      const { commands, code } = build(
        fields.project.value,
        fields.sandbox.checked,
        fields.steps.valueAsNumber,
        fields.cost.valueAsNumber,
        fields.release.checked,
      )
      document.querySelector('#commands code').textContent = commands
      document.querySelector('#agent code').textContent = code
      document.querySelector('#runner-note').hidden = !fields.sandbox.checked
      output.hidden = false
      error.textContent = ''
    } catch (e) {
      error.textContent = e.message
      output.hidden = true
    }
  }
  form.addEventListener('input', update)
  form.addEventListener('reset', () => requestAnimationFrame(update))
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    update()
  })
  update()
}
