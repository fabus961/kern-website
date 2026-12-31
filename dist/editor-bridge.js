// Keep a single editor alive per page. Only the selected example and current
// input values cross this same-origin boundary, never the URL or a backend.
let dialog,frame,ready=false,pending,returnTo
function send() {
  if (!ready || !pending) return
  frame.contentWindow.postMessage({ ...pending, type: 'kern:open:1' }, location.origin)
  pending = null
}
function dismissEditor() {
  if (!dialog.open) return
  const link = returnTo
  dialog.close()
  // Restore focus before the user can move on. The close event runs in a later task.
  if (link?.isConnected && document.activeElement !== link) link.focus({ preventScroll: true })
}
function createEditor() {
  const en = document.documentElement.lang === 'en'
  dialog = document.createElement('dialog')
  dialog.className = 'editor-dialog'
  dialog.setAttribute('aria-label', en ? 'Kern editor' : 'Kern-Editor')
  const bar = document.createElement('div')
  const close = document.createElement('button')
  close.type = 'button'
  close.textContent = en ? '← Back to example' : '← Zum Beispiel'
  close.onclick = dismissEditor
  dialog.oncancel = event => {
    event.preventDefault()
    dismissEditor()
  }
  const status = document.createElement('span')
  bar.append(close, status)
  frame = document.createElement('iframe')
  frame.title = en ? 'Kern editor' : 'Kern-Editor'
  frame.allowFullscreen = true
  frame.setAttribute('data-kern-editor', '')
  frame.src = '/editor.html' + (en ? '?lang=en' : '')
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || event.origin !== location.origin) return
    if (event.data?.type === 'kern:ready:1') {
      ready = true
      status.textContent = en ? 'Editor stays open on this page' : 'Editor bleibt auf dieser Seite geöffnet'
      status.hidden = false
      send()
    }
    if (event.data?.type === 'kern:return:1') dismissEditor()
  })
  dialog.append(bar, frame)
  document.body.append(dialog)
}

export function editHere(link, selection) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    const request = selection()
    if (!request) return
    pending = request
    returnTo = link
    if (!dialog) createEditor()
    if (!ready) {
      const status = dialog.querySelector('span')
      const fallback = document.createElement('a')
      fallback.href = link.href
      fallback.textContent = document.documentElement.lang === 'en' ? 'Open example directly' : 'Beispiel direkt öffnen'
      status.replaceChildren(fallback)
    }
    dialog.showModal()
    send()
  })
}
