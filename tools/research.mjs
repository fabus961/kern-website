import { imprint } from './metadata.mjs'
import { commit } from '../dist/kern/data.js'

const paths = {
  research: ['/forschung/', '/en/research/', 'Forschung', 'Research'],
  needs: [
    '/forschung/bedarf/',
    '/en/research/needs/',
    'Die letzte Regeländerung',
    'Your last rule change',
  ],
  review: ['/forschung/studie/', '/en/research/study/', 'Änderungen prüfen', 'Review changes'],
  feedback: ['/forschung/feedback/', '/en/research/feedback/', 'Feedback zu Kern', 'Feedback on Kern'],
  privacy: [
    '/forschung/datenschutz/',
    '/en/research/privacy/',
    'Datenschutz und Widerruf',
    'Privacy and withdrawal',
  ],
}
export const trials = Object.keys(paths)
  .slice(1)
  .flatMap((kind) =>
    ['de', 'en'].map((lang, i) => ({
      kind,
      lang,
      path: paths[kind][i],
      title: paths[kind][2 + i] + ' – Kern',
      trial: true,
    })),
  )

export function research(page) {
  const en = page.lang === 'en',
    t = (de, english) => (en ? english : de)
  const path = (kind) => paths[kind][Number(en)]
  const title = (kind) => paths[kind][Number(en) + 2]
  const link = (kind) => `<a href="${path(kind)}">${title(kind)}</a>`
  const doc = (name, caption, section = '') =>
    `<a href="https://github.com/fabus961/kern/blob/${commit}/docs/decisions/${name}.md${section}">${caption}</a>`
  const note = t(
    'Öffentliche Vorschau · Keine Übermittlung von Antworten',
    'Public preview · No answers sent',
  )
  const intro = {
    needs: t(
      'Wie hast du die letzte Änderung geprüft? Probiere den Ablauf mit einer erfundenen Situation aus. Für die Bedarfsprüfung fehlen fünf moderierte Gespräche aus mindestens zwei Teams.',
      'How did you check the last change? Try a fictional situation. We still need five moderated interviews across at least two teams.',
    ),
    review: t(
      'Würdest du die vorgeschlagene Regel freigeben? Vergleiche zwei Darstellungen. Die Studie mit acht Personen hat noch nicht begonnen.',
      'Would you accept the proposed rule? Compare two ways of displaying it. The eight-person study has yet to start.',
    ),
    feedback: t(
      'Was hat beim Ausprobieren geholfen und wo bist du hängen geblieben? Solche Rückmeldungen werten wir getrennt von der Prüfübung aus.',
      'What helped and where did you get stuck? We examine feedback separately from the review exercise.',
    ),
    privacy: t(
      'In der öffentlichen Vorschau bleiben deine Antworten im geöffneten Tab. Die Website legt dafür weder Cookies noch einen lokalen Antwortverlauf an. Beim Aufruf erhält der Webserver die üblichen Verbindungsdaten.',
      'In the public preview your answers stay in this tab. The site sets no cookies and keeps no local history of answers. The web server receives ordinary connection data when you open a page.',
    ),
  }
  const header = `<div class="eyebrow">${page.trial ? link('research') : title('research')}</div>
  <h1>${page.trial ? title(page.kind) : t('Wann hilft Kern?', 'When does Kern help?')}</h1>`
  if (!page.trial) {
    const row = (n, kind, text) =>
      `<a class="route" href="${path(kind)}"><span>${n}</span><div><strong>${title(kind)}</strong><small>${text}</small></div><b aria-hidden="true">↗</b></a>`
    return (
      header +
      `<p>${t('Eine Regel soll erst oberhalb von 50 MB greifen. Was passiert bei genau 50 MB? Wir untersuchen, ob Menschen solche Fehler mit Kern leichter entdecken.', 'A rule should apply only above 50 MB. What happens at exactly 50 MB? We want to find out whether Kern helps people catch mistakes like this.')}</p>
    <div class="boundary" aria-hidden="true"><span>49 MB</span><strong>50 MB</strong><span>51 MB</span></div>
    <h2>${t('Ablauf ausprobieren', 'Try the process')}</h2><p class="mode">${note}</p>
    <div class="routes">
    ${row('01', 'needs', t('Ein Beispiel aus den letzten vier Wochen beschreiben', 'Describe an example from the past four weeks'))}
    ${row('02', 'review', t('Eine Grenze im Code und in Kern vergleichen', 'Compare a boundary in code and in Kern'))}
    ${row('03', 'feedback', t('Ein Hindernis beim Ausprobieren benennen', 'Identify a difficulty when trying Kern'))}
    </div>
    <p><a href="https://research.kern-artificial.dev/${en?'en/':''}">${t('Zur Studienseite','Study site')}</a> · ${link('privacy')} · ${doc('research-service', t('Plan für die Erhebung', 'Data collection plan'))}</p>
    <h2 id="results">${t('Was wissen wir schon?', 'What do we know so far?')}</h2>
    <p>${t('Im Pilotversuch löste dasselbe Modell mit JavaScript und mit Kern jeweils drei von vier Änderungen. Es löste unterschiedliche Aufgaben. Ob Menschen besser prüfen, ist weiterhin offen.', 'In the pilot, the same model solved three of four changes in each language, but it solved different tasks. We still do not know whether people review changes more accurately.')}</p>
    <figure class="evidence">
      <figcaption>${t('P1 · Tokens für vier Änderungen','P1 · Tokens for four changes')}</figcaption>
      <div><span>JavaScript</span><strong>409</strong></div><meter value="409" min="0" max="1000" aria-label="JavaScript · 409 Tokens">409</meter>
      <div><span>${t('Kern mit vorgegebenem Ausschnitt','Kern with a preselected slice')}</span><strong>983</strong></div><meter value="983" min="0" max="1000" aria-label="Kern · 983 Tokens">983</meter>
    </figure>
    <p>${t('Diese beiden Varianten gehören zu 24 Modellversuchen. Die Suche nach dem Ausschnitt ist hier noch nicht eingerechnet. Aus dieser kleinen Stichprobe lässt sich keine allgemeine Ersparnis ableiten.','These two variants were part of 24 model runs. Finding the slice is not included. This small sample does not establish a general saving.')} ${doc('research-review',t('Pilotversuch nachlesen','Read about the pilot'))}</p>
    <h3>${t('Was die technischen Proben zeigen','What the technical checks show')}</h3>
    <p>${t('Für zwei erfundene Arbeitsabläufe genügten vorhandene Einstellungen. Bei der Suche brauchte Variante F 870 Eingabebytes gegenüber 821 bei B. Die Antworten waren vorbereitet. Bytes messen hier die Textmenge, keine Modellkosten.','Existing settings sufficed for two fictional workflows. In the search exercise, variant F needed 870 input bytes and B needed 821. The responses were prepared in advance. Bytes measure text size here, not model cost.')} ${doc('rehearsals',t('Übungen wiederholen','Repeat the exercises'))}</p>
    <p>${t('Im lokalen Browsertest gaben acht simulierte Plätze jede Änderung frei. Die Auswertung erkannte acht kritische Fehlfreigaben mit Kern. Nach einem Widerruf fehlten acht von 64 Entscheidungen. Die erneute Prüfung beim Speichern stoppte den veralteten Download. Das Ergebnis blieb offen.','In the local browser test, eight simulated participants accepted every change. Scoring caught eight critical false approvals with Kern. A withdrawal removed eight of 64 decisions. A fresh check on save blocked the outdated download. The result remained unresolved.')}</p>
    <p>${t('In einer Simulation haben wir 288 geplante Versuche durchgespielt und 58 Fehler eingebaut. Fehlende Einträge blockierten die Auswertung. Es gab keine neuen Modellaufrufe.','We simulated 288 planned attempts and injected 58 failures. Missing entries blocked the report. There were no new model calls.')} ${doc('rehearsals', t('Ablauf nachprüfen','Reproduce the checks'), '#r-10-and-r-11--capacity-and-operating-cost')}</p>
    <p>${t('Die technische Probe lief lokal mit Node.js 26 und einer leeren MySQL-26.10-Datenbank. Beim Wiederherstellen der Sicherung blieben der widerrufene und der abgelaufene Fall ausgeschlossen. Auch bei einem unterbrochenen Stopp blieben Eingaben gesperrt und Widerrufe möglich. Die Wiederherstellung beim Hoster steht aus.','The local rehearsal used Node.js 26 and a fresh MySQL 26.10 database. Recovery excluded a withdrawn case and an expired case. Even during an interrupted shutdown, submissions stayed blocked and withdrawal remained available. Recovery at the hosting provider still needs a separate check.')} ${doc('research-service', t('Betrieb und Freigabe', 'Operations and launch checks'))}</p>
    <h3>${t('Wann würde sich die Umstellung lohnen?', 'When would switching pay off?')}</h3>
    <p>${t('Ein fiktives Rechenbeispiel setzt vier Minuten Ersparnis pro Änderung an. Bei 20 Änderungen im Monat wären die Einrichtungskosten nach 36 Monaten gedeckt, bei 40 nach 7,2 Monaten. Nur das zweite Beispiel bleibt unter der angenommenen Grenze von zwölf Monaten.','A hypothetical example assumes four minutes saved per change. Setup would pay for itself in 36 months at 20 changes a month, or 7.2 months at 40. Only the second example meets the assumed 12-month limit.')} ${doc('rehearsals', t('Annahmen und Rechnung','Assumptions and calculation'), '#r-11-and-r-12--paired-work-and-decision-rehearsal')}</p>
    <h3>${t('Wie aussagekräftig wäre eine größere Studie?', 'What could a larger study tell us?')}</h3>
    <p>${t('Wir haben gleiche Trefferquoten und 30 % weniger Tokens für Kern angenommen. Selbst mit 2.952 Aufgabengruppen erreichten nur 50 von 100 Simulationen beide Prüfziele für Qualität und Kosten. Ob Kern tatsächlich Tokens spart, bleibt offen.','We assumed equal success rates and 30% fewer tokens for Kern. Even with 2,952 task groups, only 50 of 100 simulations met both the quality and cost thresholds. Actual token savings remain unknown.')} ${doc('rehearsals', t('Fünf Szenarien vergleichen','Compare five scenarios'), '#r-13--precision-simulation')}</p>
    <h3>${t('Welche Daten fehlen?','What evidence is missing?')}</h3>
    <p>${t('Zuerst fehlen fünf freiwillige Gespräche aus mindestens zwei Teams. Erst bei einem wiederkehrenden Problem folgt die Prüfung mit acht Personen und neuen Aufgaben. Die Erhebung ist geschlossen.','We still need five voluntary interviews across at least two teams. A review with eight people and fresh tasks depends on identifying a recurring problem. Data collection is closed.')}</p>
    <p>${doc('research-status', t('Befunde und Grenzen', 'Findings and limitations'))} · ${doc('research-plan', t('Prüfplan', 'Study plan'))}</p>`
    )
  }
  const privacy = `<h2>${t('Wer ist verantwortlich?', 'Who is responsible?')}</h2>
  <p>${t('Verantwortlich ist die im','The controller is listed in the')} <a href="${imprint}">${t('Impressum','legal notice')}</a>${t(' genannte Stelle.','.')}</p>
  <p>${t('Bei Fragen zum Datenschutz erreichst du uns unter','For privacy questions, email us at')} <a href="mailto:research@kern-artificial.dev">research@kern-artificial.dev</a>. ${t('Bitte sende keine Antworten, Einladungs- oder Löschcodes per E-Mail.', 'Please keep answers, invitation codes and deletion codes out of email.')}</p>
  <h2>${t('Was speichert die technische Probe?', 'What does the rehearsal store?')}</h2>
  <p>${t('Die separate Testanwendung läuft mit Node.js und MySQL. Die Erhebung ist geschlossen. Bei einer technischen Probe speichert die Anwendung nur synthetische Antworten. Sie erfasst nach Bestätigung Auswahlfelder, Zahlen, Sprache und Zeitpunkt. Bei der Prüfübung kommen Reihenfolge, Dauer, Hilfen und Entscheidungen hinzu. Bitte verwende ausschließlich erfundene Beispiele.', 'The separate test application runs on Node.js and MySQL. Collection is closed. Technical rehearsals are for fictional answers only. After confirmation it records choices, numbers, language and time. The review also records order, duration, help and decisions. Use fictional examples only.')}</p>
  <p>${t('Der Löschcode der Testinstallation gilt auch nach Ende der Sitzung. Er wird einmal angezeigt. Ohne ihn können wir die Antworten keiner Person zuordnen. Abgebrochene Sitzungen werden nach 24 Stunden, abgeschlossene spätestens 90 Tage nach Studienende zur Löschung fällig.', 'The test installation displays a deletion code once. It also works after the session ends. Without it we cannot match answers to a person. Abandoned sessions are due for deletion after 24 hours, completed ones no later than 90 days after the study ends.')}</p>
  <p>${t('Hier in der Vorschau genügt es, die Seite neu zu laden. Es gibt keinen Datensatz zum Widerrufen.', 'Here in the preview, just reload the page. There is no stored record to withdraw.')} <a href="https://research.kern-artificial.dev${en?'/en/research/privacy/':'/forschung/datenschutz/'}">${t('Testantworten mit Löschcode entfernen','Delete test answers using a deletion code')}</a></p>`
  return (
    header +
    `<p>${intro[page.kind]}</p>
    <div class="lab" data-study="${page.kind}" data-mode="preview">
    <p class="mode">${note}</p>
    <div id="exercise">${page.kind === 'privacy' ? privacy : `<noscript>${t('Für diese Übung brauchst du JavaScript.', 'This exercise requires JavaScript.')}</noscript>`}</div>
    </div>
    ${page.kind === 'review' ? `<p><a href="/review.html${en ? '?lang=en' : ''}">${t('Vollständige Offline-Übung öffnen', 'Open full offline exercise')}</a></p>` : ''}
    <p>${link('research')}${page.kind === 'privacy' ? ' · ' + doc('research-service', t('Erhebungsplan', 'Plan')) : ' · ' + link('privacy')}</p>`
  )
}
