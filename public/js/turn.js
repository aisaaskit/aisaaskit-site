const find = (id) => document.getElementById(id)
const choices = document.querySelector('#turn .decisions')
const run = find('run')
const note = find('note')
const download = find('download')
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
function emit(name) {
  const row = document.createElement('li')
  row.textContent = name
  find('events').append(row)
  return row
}
function preview() {
  const quoted = note.value.replaceAll("'", "'\\''")
  find('command').textContent =
    "printf '%s\\n' '" + quoted + "' | tee outputs/report.txt"
  find('approve').disabled = !note.value.trim()
}
note.addEventListener('input', preview)
run.addEventListener('click', async () => {
  run.disabled = true
  if (download.href) URL.revokeObjectURL(download.href)
  download.removeAttribute('href')
  download.hidden = true
  note.value = note.defaultValue
  preview()
  find('ready').hidden = true
  find('events').replaceChildren()
  emit('tool_input_available')
  await wait(240)
  emit('tool_approval_requested')
  choices.hidden = false
  find('risk').hidden = false
  find('approve').focus({ preventScroll: true })
})
find('edit').addEventListener('click', () => {
  find('edit-label').hidden = false
  note.select()
  note.focus()
})
function closeReview() {
  choices.hidden = true
  find('risk').hidden = true
  find('edit-label').hidden = true
}
function finish() {
  run.disabled = false
  run.focus({ preventScroll: true })
}
find('deny').addEventListener('click', () => {
  closeReview()
  emit('tool_execution_end · declined')
  finish()
})
find('approve').addEventListener('click', async () => {
  closeReview()
  emit('tool_execution_start')
  const row = emit('tool_output_delta · stdout')
  const text = document.createElement('samp')
  row.append(text)
  const value = note.value + '\n'
  for (const [chunk] of value.matchAll(/.{1,6}/gsu)) {
    text.textContent += chunk
    await wait(95)
  }
  emit('tool_execution_end')
  emit('file_created')
  download.href = URL.createObjectURL(new Blob([value], { type: 'text/plain' }))
  download.hidden = false
  finish()
})
