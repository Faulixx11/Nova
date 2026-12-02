'use strict';

let materialPreview = null;

function materialLibrary() {
 const decks = state.privateDecks || [];
 return '<section class="card"><h2>Eigene Lernkarten</h2><p>Importiere Frage und Antwort als zwei Spalten, getrennt durch einen Tabulator. Die Karten bleiben in deinem lokalen Profil.</p>' +
  '<details id="materialForm"><summary>Karten importieren</summary><div class="material-form">' +
  '<label for="materialSource">Titel oder Quelle</label><input id="materialSource" maxlength="160" placeholder="z. B. Meine Unterrichtsnotizen">' +
  '<label for="materialSubject">Wissensgebiet</label><select id="materialSubject">' +
  subjects.map(s => '<option value="' + s.id + '">' + esc(s.title) + '</option>').join('') + '</select>' +
  '<label for="materialFile">Text- oder TSV-Datei (optional)</label><input type="file" id="materialFile" accept=".txt,.tsv,text/plain,text/tab-separated-values">' +
  '<label for="materialText">Eine Karte pro Zeile</label><textarea id="materialText" rows="5" maxlength="250000"></textarea>' +
  button('Vorschau prüfen','materialPreview') + '<div id="materialPreview" role="status"></div></div></details>' +
  decks.map(d => '<div class="line row between"><div><strong>' + esc(d.title) + '</strong><br><small>' +
   esc(subject(d.subject)?.title || 'Eigenes Material') + ' · ' + d.flashcards.length + ' Karten</small></div>' +
   button('Fällige Karten üben','materialLearn','',d.id) + '</div>').join('') + '</section>';
}

function clearMaterialPreview() {
 materialPreview = null;
 if ($('materialPreview')) $('materialPreview').replaceChildren();
}

document.addEventListener('input', event => {
 if (['materialText','materialSource','materialSubject'].includes(event.target.id)) clearMaterialPreview();
});
document.addEventListener('change', async event => {
 if (event.target.id !== 'materialFile') return;
 clearMaterialPreview();
 const file = event.target.files[0], field = $('materialText');
 if (!file || !field) return;
 if (file.size > 250000) {msg('Die Datei darf höchstens 250 KB groß sein.');return}
 try {
  const text = await file.text();
  if (field.isConnected && event.target.files[0] === file) {field.value = text;clearMaterialPreview();msg('')}
 } catch {msg('Die ausgewählte Datei konnte nicht gelesen werden.')}
});

function materialAction(action, id) {
 if (action === 'materialLearn') {
  const deck = state.privateDecks?.find(d => d.id === id);
  if (!deck) return true;
  const entries = E.flashcardQueue(state,[deck],null,Date.now(),20);
  if (!entries.length) {msg('Alle Karten dieses Sets sind für später eingeplant.');return true}
  nav('karten');
  flashRun = {entries, index:0, known:0, revealed:false};
  msg('');render();
  return true;
 }
 if (action !== 'materialPreview' && action !== 'materialConfirm') return false;
 const title = $('materialSource').value.trim(), subjectId = Number($('materialSubject').value);
 if (!title || title.length>160 || !subject(subjectId)) {msg('Gib eine Quelle mit bis zu 160 Zeichen und ein Wissensgebiet an.');return true}
 const result = E.parsePrivateCards($('materialText').value, state.privateDecks || [], subjectId);
 const signature = JSON.stringify([title,subjectId,result.cards]);
 if (action === 'materialPreview') {
  materialPreview = result.cards.length && !result.error ? signature : null;
  $('materialPreview').innerHTML = result.error ? esc(result.error) :
   '<p>' + result.cards.length + ' neue Karten · ' + result.duplicates + ' Dubletten</p>' +
   '<ol>' + result.cards.slice(0,6).map(c => '<li><strong>' + esc(c.front) + '</strong> — ' + esc(c.back) + '</li>').join('') + '</ol>' +
   (result.cards.length > 6 ? '<p>Die Vorschau zeigt die ersten sechs Karten.</p>' : '') +
   (materialPreview ? button('Privat speichern','materialConfirm','primary') : '');
  msg('');return true;
 }
 if (!materialPreview || signature !== materialPreview || result.error) {clearMaterialPreview();msg('Bitte prüfe die Vorschau erneut.');return true}
 const nonce = new Uint8Array(16);
 crypto.getRandomValues(nonce);
 const hex = Array.from(nonce,b=>b.toString(16).padStart(2,'0')).join('');
 const deckId = 'private-' + [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
 const deck = {id:deckId,title,subject:subjectId,version:1,flashcards:result.cards.map((c,i)=>({...c,id:deckId+'-'+i}))};
 const decks = [...(state.privateDecks || []),deck];
 if (!E.validPrivateDecks(decks)) {msg('Das Profil unterstützt bis zu 100 eigene Sets und insgesamt 2.000 Karten.');return true}
 state = {...state,privateDecks:decks};clearMaterialPreview();persist();render();msg('Kartenset im privaten Lernbereich hinzugefügt.');
 return true;
}
