import { editHere } from './editor-bridge.js'

editHere(document.querySelector('#open-tutorial'), () => ({ example: 'tutorial' }))
editHere(document.querySelector('#open-change'), () => ({ example: 'tutorial', patch: 'ge' }))
