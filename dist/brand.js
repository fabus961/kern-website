const status = document.querySelector('#toast')
const english = document.documentElement.lang === 'en'
let timer
for (const button of document.querySelectorAll('[data-color]')) {
  button.hidden = false
  button.addEventListener('click', async () => {
    const hex = button.dataset.color
    try {
      await navigator.clipboard.writeText(hex)
      status.textContent = hex + (english ? ' copied' : ' kopiert')
    } catch {
      const selection = window.getSelection()
      const range = document.createRange()
      range.selectNodeContents(button.querySelector('code'))
      selection.removeAllRanges()
      selection.addRange(range)
      status.textContent = english ? 'Use Ctrl+C or ⌘C to copy.' : 'Mit Strg+C oder ⌘C kopieren.'
    }
    clearTimeout(timer)
    timer = setTimeout(() => {
      status.textContent = ''
    }, 2600)
  })
}
