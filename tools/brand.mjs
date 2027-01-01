import { palette } from './identity.mjs'

const assets = '/assets/brand/'
const docs = 'https://github.com/fabus961/kern-website/blob/main/docs/brand/'
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'

export function brand(en) {
  const t = (de, english) => (en ? english : de)
  const file = (path, label, accessible = label) =>
    '<a href="' + assets + path + '" download aria-label="' + accessible + '">' + label + '</a>'
  const wordmark = (theme, label) => `
 <figure class="logo-sample">
   <div class="logo-canvas ${theme}"><img width="124" height="40" alt="Kern" src="${assets}kern-${theme}.svg"></div>
   <figcaption><span>${label}</span>
     ${file('kern-' + theme + '.svg', 'SVG', label + ' SVG')}
     ${file('kern-' + theme + '.png', 'PNG', label + ' PNG')}
   </figcaption>
 </figure>`.trim()
  const meanings = en
    ? ['Accent', 'Background', 'Text', 'Accent on light', 'Secondary text', 'Panel']
    : ['Akzent', 'Hintergrund', 'Text', 'Akzent auf hell', 'Begleittext', 'Fläche']
  const samples = palette
    .slice(0, 6)
    .map(
      ({ name, id, hex }, i) => `
  <li class="swatch">
    <span class="swatch-color" style="background:var(--${id})"></span>
    <div><strong>${name}</strong><br><span>${meanings[i]}</span></div>
    <button class="copy-color" hidden type="button" aria-label="${t('Farbwert kopieren', 'Copy color')} ${hex}" data-color="${hex}"><code>${hex}</code>${icon('copy')}</button>
    <noscript><code>${hex}</code></noscript>
  </li>`,
    )
    .join('')
  const chapters = [
    ['strategy', t('Positionierung', 'Positioning')],
    ['voice', t('Sprache und Ton', 'Voice and tone')],
    ['identity', t('Logo und Schutzraum', 'Logo and clear space')],
    ['style', t('Farben und Schrift', 'Color and type')],
    ['imagery', t('Bildwelt und Diagramme', 'Imagery and diagrams')],
    ['interface', t('Oberfläche', 'Interface')],
    ['accessibility', t('Barrierefreiheit', 'Accessibility')],
    ['communications', t('Presse und Vorlagen', 'Press and templates')],
    ['maintenance', t('Pflege und Freigabe', 'Maintenance and review')],
  ]
  return `
 <div class="book-intro">
   <div>
     <div class="eyebrow">Brandbook · 1.1</div>
     <h1>${t('Die Marke <em>Kern.</em>', 'The <em>Kern</em> brand.')}</h1>
     <p>${t('Du schreibst über Kern, baust eine Integration oder hältst einen Vortrag? Hier findest du die Logos, Farben und Formulierungen für deinen Beitrag.', 'Writing about Kern, building an integration or preparing a talk? Get the logos, colors and language to introduce the project.')}</p>
     <div class="book-actions">
       <a class="btn primary" href="${assets}kern-brand-kit.zip" download>${icon('download')}Brand Kit · ZIP</a>
       <a class="btn" href="${assets}Kern-Brandbook.pdf">${icon('book')}${t('Brandbook · PDF (EN)', 'Brandbook · PDF')}</a>
     </div>
   </div>
   <img class="blueprint" src="${assets}construction.svg" alt="${t('K-Zeichen auf einem Raster. Rundherum bleibt ein Viertel der Zeichenhöhe frei.', 'The K mark on a grid with a quarter of its height left clear on all sides.')}" width="540" height="370">
 </div>
 <div class="book-links">
   <a href="#logos">Logo</a><a href="#palette">${t('Farben', 'Color')}</a><a href="#type">${t('Schrift', 'Type')}</a><a href="#voice">${t('Sprache', 'Voice')}</a><a href="#resources">${t('Material', 'Resources')}</a>
 </div>
 <section class="book-section" id="logos">
   <h2>${t('Das Kern-Logo', 'The Kern logo')}</h2>
   <p>${t('Nutze die Kombination aus Zeichen und Schriftzug, wenn du Kern zum ersten Mal vorstellst. Lass rundum ein Viertel der Zeichenhöhe frei. Die beiden Varianten haben einen transparenten Hintergrund.', 'Introduce Kern with the symbol and name together. Leave a quarter of the symbol height clear on every side. Both versions have transparent backgrounds.')}</p>
   <div class="book-pair">
    ${wordmark('dark', t('Auf Dunkel', 'On dark'))}
    ${wordmark('light', t('Auf Hell', 'On light'))}
   </div>
   <div class="logo-notes">
     <div><h3>${t('Platzierung', 'Placement')}</h3><p>${t('Das vollständige Logo braucht mindestens 96 px Breite. Ist der Name bereits sichtbar, genügt das einzelne Zeichen ab 20 px.', 'Use the full logo at a width of at least 96 px. If the name is already present, the standalone symbol works from 20 px.')}</p></div>
     <div><h3>${t('Einfarbig', 'Monochrome')}</h3><p>${t('Für einfarbigen Druck stehen zwei weitere Varianten bereit. Halte den Punkt frei und behalte die Proportionen bei.', 'For single-color printing, use the versions below. Keep the dot clear and preserve the original proportions.')}</p>
     <div class="file-list">${file('kern-black.svg', t('Schwarz · SVG', 'Black · SVG'))}${file('kern-white.svg', t('Weiß · SVG', 'White · SVG'))}</div></div>
   </div>
 </section>
 <section class="book-section" id="palette">
   <h2>${t('Farben', 'Color palette')}</h2>
   <p>${t('Mint lenkt den Blick auf die nächste Aktion. Auf hellem Grund übernimmt Pine diese Aufgabe. Wähle einen Farbwert, um ihn zu kopieren.', 'Mint highlights the next action. Pine serves the same purpose on light backgrounds. Select a color value to copy it.')}</p>
   <ul class="book-pair colors">${samples}</ul>
   <div class="file-list">${file('tokens.css', 'CSS custom properties')}${file('tokens.json', 'Design tokens · JSON')}</div>
   <div id="toast" role="status"></div>
 </section>
 <section class="book-section" id="type">
   <h2>${t('Zwei Schriften', 'Two typefaces')}</h2>
   <div class="book-pair type-pair">
     <div><div class="type-spec">Manrope</div><h3>${t('Überschriften und Text', 'Headings and body text')}</h3><p>${t('Manrope 700 setzt Überschriften. Gewicht 500 hält längere Texte bei 16 bis 18 px gut lesbar.', 'Use Manrope 700 for headlines. For longer passages, use weight 500 at 16 to 18 px.')}</p></div>
     <div><div class="type-spec mono">$sizeMB</div><h3>${t('Code und Messwerte', 'Code and measurements')}</h3><p>${t('JetBrains Mono 400 zeigt Programmtexte. Gewicht 500 kennzeichnet Ergebnisse und kurze technische Begriffe.', 'Use JetBrains Mono 400 for code and weight 500 for output and short technical labels.')}</p></div>
   </div>
   <p class="book-caption">${t('Beide Schriften liegen mit ihren OFL-Lizenzen im Brand Kit.', 'The kit includes both fonts and their OFL licenses.')}</p>
 </section>
 <section class="book-section" id="voice">
   <h2>${t('So klingt Kern', 'The voice of Kern')}</h2>
   <p>${t('Beginne mit einer Entscheidung, die Menschen selbst prüfen können. Nenne die Eingabe, die Regel und das Ergebnis.', 'Start with a decision people can verify. Name the input, the rule and the result.')}</p>
   <blockquote>${t('„Bei 50 MB bleibt die Datei in einem Stück. Bei 51 MB plant Kern sechs Blöcke. Im Trace siehst du, welcher Vergleich darüber entscheidet.“', '“At 50 MB, the file stays in one piece. At 51 MB, Kern plans six chunks. The trace shows which comparison makes the decision.”')}</blockquote>
   <h3>${t('Logik verfolgen. Änderungen testen.', 'Trace the logic. Test the change.')}</h3>
   <p>${t('Kern ist eine quelloffene, typisierte Datenflusssprache. Ein JSON-Graph verbindet Eingaben, Berechnungen und Ausgaben. Menschen und Agenten können einzelne Berechnungen ändern und mit eingebetteten Tests prüfen, wie sich das Ergebnis verändert.', 'Kern is an open-source, typed dataflow language. A JSON graph connects inputs, calculations and outputs. People and agents can edit individual calculations and use built-in tests to check how the result changes.')}</p>
 </section>
 <section class="book-section" id="resources">
   <h2>${t('Material für deinen Beitrag', 'Resources for contributors')}</h2>
   <img class="media-preview" loading="lazy" src="${assets}repository.jpg" width="1600" height="460" alt="${t('Kern – Logik verfolgen. Änderungen testen.', 'Kern – Trace the logic. Test the change.')}">
   <div class="file-list">
     ${file('repository.jpg', 'Kern Graph · 1600 × 460')}
   </div>
   <img class="media-preview" loading="lazy" src="${assets}ledger-repository.jpg" width="1600" height="460" alt="${t('Kern Ledger – Verschlüsselter Programmverlauf', 'Kern Ledger – Encrypted program history')}">
   <div class="file-list">
     ${file('ledger-repository.jpg', 'Kern Ledger · 1600 × 460')}
     <a href="/assets/share.jpg" download>Social · 1200 × 630</a>
     ${file('kern-avatar.png', 'Avatar · 1024 × 1024')}
   </div>
   <p>${t('Verwende einen eigenen Namen für unabhängige Erweiterungen. Beschreibe die Verbindung zum Projekt zum Beispiel mit „für Kern“.', 'Give independent extensions their own names. Use “for Kern” to describe compatibility.')}</p>
   <h3 class="chapters-heading">${t('Das englische Handbuch auf GitHub', 'Full manual on GitHub')}</h3>
   <div class="chapters">${chapters.map(([slug, label]) => '<a href="' + docs + slug + '.md">' + label + '</a>').join('')}</div>
 </section>`
}
