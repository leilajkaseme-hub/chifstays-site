/* chifstays.com/form: the police form every guest fills in (SIBA, the old SEF form).
 *
 * One person can fill in for everybody, or each guest does their own: the first one sends, then gets
 * a link (/form?g=...) for the others. The rules are checked again by the server
 * (stores/chifbay/booking-api/guest-form.js), which encrypts what it keeps.
 * A link can be prepared for a guest: /form?stay=perla&from=2027-07-03&to=2027-07-10&n=2
 */
(function () {
  'use strict';
  var API = 'https://chifbay-booking-api.chifandcopt.workers.dev/stays/v1/guests';
  var root = document.getElementById('gf');
  var STAYS = JSON.parse(root.dataset.stays);          // { key: { name, img } }
  var MAX = 6;

  var T = {
    en: { title: 'Guest registration', lead: 'Portuguese law asks us to register every foreign guest. Have the passports or ID cards next to you.',
      stay: 'Your stay', apt: 'Apartment', from: 'Arrival', to: 'Departure', count: 'How many guests? Count children too.',
      who: 'Who fills in the form?', all: 'I fill in for everyone', each: 'Each guest fills in their own', eachNote: 'You fill in yours now. Then you get a link to send to the others.',
      you: 'Your details', guest: 'Guest {n}', of: 'Guest {n} of {t}', first: 'First names', last: 'Surname', asDoc: 'As written on the document',
      birth: 'Date of birth', d: 'Day', m: 'Month', y: 'Year', nat: 'Nationality', res: 'Country where you live', same: 'Same nationality, country and type of document as the first guest',
      doc: 'Document', passport: 'Passport', id: 'ID card', other: 'Other', num: 'Document number', issuer: 'Country that issued it', pick: 'Choose',
      sign: 'Who signs?', self: 'This guest signs here', spouse: 'Husband or wife of the first guest, who signs for both', child: 'Child under 18 of the first guest, who signs as the parent',
      sig: 'Signature', sigParent: 'Signature of a parent', sigHint: 'Sign with your finger or the mouse.', type: 'Or type your name to sign', clear: 'Clear',
      agree: 'What I wrote is correct. I understand that Chifstays sends it to the Portuguese authorities.', privacy: 'Used only for this registration. Stored encrypted and erased one year after you leave. Questions: hello@chifbay.com',
      send: 'Send', sending: 'Sending…', done: 'Thank you, all done', doneText: 'We have everything we need. See you in Funchal.',
      part: 'Yours is done', partText: '{n} of {t} filled in. Send this link to the other guests.', share: 'Send the link', copy: 'Copy the link', copied: 'Link copied',
      msg: 'Please fill in your guest form for our stay in Funchal:', full: 'Every guest has already filled in this form', gone: 'This link does not work any more', goneText: 'Ask the person who sent it for a new one.',
      eReq: 'Please fill this in', eDate: 'Check this date', eTo: 'Departure must be after arrival', eSig: 'The signature is missing', eSign: 'This choice does not match the age', eAgree: 'Please tick this box',
      eNet: 'It was not sent. Check your connection and try again.', eSlow: 'Too many forms from this connection. Try again in one hour.', eNum: 'Check this number' },
    fr: { title: 'Fiche voyageur', lead: 'La loi portugaise nous demande d’enregistrer chaque voyageur étranger. Gardez les passeports ou cartes d’identité à portée de main.',
      stay: 'Votre séjour', apt: 'Appartement', from: 'Arrivée', to: 'Départ', count: 'Combien de voyageurs ? Comptez aussi les enfants.',
      who: 'Qui remplit la fiche ?', all: 'Je remplis pour tout le monde', each: 'Chacun remplit la sienne', eachNote: 'Vous remplissez la vôtre maintenant. Vous recevez ensuite un lien à envoyer aux autres.',
      you: 'Vos informations', guest: 'Voyageur {n}', of: 'Voyageur {n} sur {t}', first: 'Prénoms', last: 'Nom', asDoc: 'Comme sur le document',
      birth: 'Date de naissance', d: 'Jour', m: 'Mois', y: 'Année', nat: 'Nationalité', res: 'Pays où vous habitez', same: 'Même nationalité, même pays et même type de document que le premier voyageur',
      doc: 'Document', passport: 'Passeport', id: 'Carte d’identité', other: 'Autre', num: 'Numéro du document', issuer: 'Pays qui l’a délivré', pick: 'Choisir',
      sign: 'Qui signe ?', self: 'Ce voyageur signe ici', spouse: 'Mari ou femme du premier voyageur, qui signe pour les deux', child: 'Enfant de moins de 18 ans du premier voyageur, qui signe comme parent',
      sig: 'Signature', sigParent: 'Signature d’un parent', sigHint: 'Signez avec le doigt ou la souris.', type: 'Ou tapez votre nom pour signer', clear: 'Effacer',
      agree: 'Ce que j’ai écrit est exact. Je comprends que Chifstays l’envoie aux autorités portugaises.', privacy: 'Sert seulement à cet enregistrement. Gardé chiffré et effacé un an après votre départ. Questions : hello@chifbay.com',
      send: 'Envoyer', sending: 'Envoi…', done: 'Merci, tout est bon', doneText: 'Nous avons tout ce qu’il faut. À bientôt à Funchal.',
      part: 'Votre fiche est envoyée', partText: '{n} sur {t} remplies. Envoyez ce lien aux autres voyageurs.', share: 'Envoyer le lien', copy: 'Copier le lien', copied: 'Lien copié',
      msg: 'Merci de remplir votre fiche voyageur pour notre séjour à Funchal :', full: 'Tous les voyageurs ont déjà rempli leur fiche', gone: 'Ce lien ne marche plus', goneText: 'Demandez-en un nouveau à la personne qui vous l’a envoyé.',
      eReq: 'À remplir', eDate: 'Vérifiez cette date', eTo: 'Le départ doit être après l’arrivée', eSig: 'Il manque la signature', eSign: 'Ce choix ne va pas avec l’âge', eAgree: 'Cochez cette case',
      eNet: 'La fiche n’est pas partie. Vérifiez votre connexion et réessayez.', eSlow: 'Trop de fiches depuis cette connexion. Réessayez dans une heure.', eNum: 'Vérifiez ce numéro' },
    pt: { title: 'Registo de hóspedes', lead: 'A lei portuguesa obriga-nos a registar todos os hóspedes estrangeiros. Tenha os passaportes ou cartões de identidade consigo.',
      stay: 'A sua estadia', apt: 'Apartamento', from: 'Chegada', to: 'Partida', count: 'Quantos hóspedes? Conte também as crianças.',
      who: 'Quem preenche o boletim?', all: 'Preencho por todos', each: 'Cada hóspede preenche o seu', eachNote: 'Preencha agora o seu. Depois recebe um link para enviar aos outros.',
      you: 'Os seus dados', guest: 'Hóspede {n}', of: 'Hóspede {n} de {t}', first: 'Nomes próprios', last: 'Apelido', asDoc: 'Como está no documento',
      birth: 'Data de nascimento', d: 'Dia', m: 'Mês', y: 'Ano', nat: 'Nacionalidade', res: 'País onde vive', same: 'A mesma nacionalidade, país e tipo de documento do primeiro hóspede',
      doc: 'Documento', passport: 'Passaporte', id: 'Cartão de identidade', other: 'Outro', num: 'Número do documento', issuer: 'País que o emitiu', pick: 'Escolher',
      sign: 'Quem assina?', self: 'Este hóspede assina aqui', spouse: 'Marido ou mulher do primeiro hóspede, que assina pelos dois', child: 'Filho menor de 18 anos do primeiro hóspede, que assina como pai ou mãe',
      sig: 'Assinatura', sigParent: 'Assinatura do pai ou da mãe', sigHint: 'Assine com o dedo ou com o rato.', type: 'Ou escreva o seu nome para assinar', clear: 'Apagar',
      agree: 'Os dados que escrevi estão corretos. Compreendo que a Chifstays os envia às autoridades portuguesas.', privacy: 'Servem apenas para este registo. Ficam cifrados e são apagados um ano após a partida. Dúvidas: hello@chifbay.com',
      send: 'Enviar', sending: 'A enviar…', done: 'Obrigado, está tudo', doneText: 'Temos tudo o que é preciso. Até breve no Funchal.',
      part: 'O seu boletim foi enviado', partText: '{n} de {t} preenchidos. Envie este link aos outros hóspedes.', share: 'Enviar o link', copy: 'Copiar o link', copied: 'Link copiado',
      msg: 'Preencha, por favor, o seu boletim para a nossa estadia no Funchal:', full: 'Todos os hóspedes já preencheram o boletim', gone: 'Este link já não funciona', goneText: 'Peça um novo à pessoa que lho enviou.',
      eReq: 'Preencha este campo', eDate: 'Verifique esta data', eTo: 'A partida tem de ser depois da chegada', eSig: 'Falta a assinatura', eSign: 'Esta opção não corresponde à idade', eAgree: 'Assinale esta caixa',
      eNet: 'O boletim não foi enviado. Verifique a ligação e tente de novo.', eSlow: 'Demasiados boletins a partir desta ligação. Tente de novo daqui a uma hora.', eNum: 'Verifique este número' },
    es: { title: 'Registro de huéspedes', lead: 'La ley portuguesa nos pide registrar a todos los huéspedes extranjeros. Tenga a mano los pasaportes o documentos de identidad.',
      stay: 'Su estancia', apt: 'Apartamento', from: 'Llegada', to: 'Salida', count: '¿Cuántos huéspedes? Cuente también a los niños.',
      who: '¿Quién rellena la ficha?', all: 'La relleno por todos', each: 'Cada huésped rellena la suya', eachNote: 'Rellene ahora la suya. Después recibirá un enlace para enviar a los demás.',
      you: 'Sus datos', guest: 'Huésped {n}', of: 'Huésped {n} de {t}', first: 'Nombre', last: 'Apellidos', asDoc: 'Como en el documento',
      birth: 'Fecha de nacimiento', d: 'Día', m: 'Mes', y: 'Año', nat: 'Nacionalidad', res: 'País donde vive', same: 'Misma nacionalidad, país y tipo de documento que el primer huésped',
      doc: 'Documento', passport: 'Pasaporte', id: 'Documento de identidad', other: 'Otro', num: 'Número del documento', issuer: 'País que lo expidió', pick: 'Elegir',
      sign: '¿Quién firma?', self: 'Este huésped firma aquí', spouse: 'Marido o mujer del primer huésped, que firma por los dos', child: 'Hijo menor de 18 años del primer huésped, que firma como padre o madre',
      sig: 'Firma', sigParent: 'Firma del padre o de la madre', sigHint: 'Firme con el dedo o el ratón.', type: 'O escriba su nombre para firmar', clear: 'Borrar',
      agree: 'Los datos que he escrito son correctos. Entiendo que Chifstays los envía a las autoridades portuguesas.', privacy: 'Solo se usan para este registro. Se guardan cifrados y se borran un año después de su salida. Preguntas: hello@chifbay.com',
      send: 'Enviar', sending: 'Enviando…', done: 'Gracias, todo listo', doneText: 'Tenemos todo lo necesario. Nos vemos en Funchal.',
      part: 'Su ficha está enviada', partText: '{n} de {t} rellenadas. Envíe este enlace a los demás huéspedes.', share: 'Enviar el enlace', copy: 'Copiar el enlace', copied: 'Enlace copiado',
      msg: 'Por favor, rellena tu ficha de huésped para nuestra estancia en Funchal:', full: 'Todos los huéspedes ya han rellenado su ficha', gone: 'Este enlace ya no funciona', goneText: 'Pida uno nuevo a la persona que se lo envió.',
      eReq: 'Rellene este campo', eDate: 'Revise esta fecha', eTo: 'La salida debe ser posterior a la llegada', eSig: 'Falta la firma', eSign: 'Esta opción no corresponde a la edad', eAgree: 'Marque esta casilla',
      eNet: 'La ficha no se ha enviado. Revise su conexión e inténtelo de nuevo.', eSlow: 'Demasiadas fichas desde esta conexión. Inténtelo de nuevo en una hora.', eNum: 'Revise este número' },
    de: { title: 'Gästeanmeldung', lead: 'Nach portugiesischem Recht müssen wir alle ausländischen Gäste anmelden. Halten Sie die Reisepässe oder Ausweise bereit.',
      stay: 'Ihr Aufenthalt', apt: 'Wohnung', from: 'Anreise', to: 'Abreise', count: 'Wie viele Gäste? Kinder bitte mitzählen.',
      who: 'Wer füllt das Formular aus?', all: 'Ich fülle es für alle aus', each: 'Jeder Gast füllt seins selbst aus', eachNote: 'Sie füllen jetzt Ihres aus. Danach erhalten Sie einen Link für die anderen.',
      you: 'Ihre Angaben', guest: 'Gast {n}', of: 'Gast {n} von {t}', first: 'Vornamen', last: 'Nachname', asDoc: 'Wie im Dokument',
      birth: 'Geburtsdatum', d: 'Tag', m: 'Monat', y: 'Jahr', nat: 'Staatsangehörigkeit', res: 'Land, in dem Sie wohnen', same: 'Gleiche Staatsangehörigkeit, gleiches Land und gleiche Dokumentart wie der erste Gast',
      doc: 'Dokument', passport: 'Reisepass', id: 'Personalausweis', other: 'Anderes', num: 'Dokumentnummer', issuer: 'Ausstellendes Land', pick: 'Auswählen',
      sign: 'Wer unterschreibt?', self: 'Dieser Gast unterschreibt hier', spouse: 'Ehepartner des ersten Gastes, der für beide unterschreibt', child: 'Kind unter 18 des ersten Gastes, der als Elternteil unterschreibt',
      sig: 'Unterschrift', sigParent: 'Unterschrift eines Elternteils', sigHint: 'Unterschreiben Sie mit dem Finger oder der Maus.', type: 'Oder zum Unterschreiben den Namen eintippen', clear: 'Löschen',
      agree: 'Meine Angaben sind richtig. Mir ist bekannt, dass Chifstays sie an die portugiesischen Behörden sendet.', privacy: 'Nur für diese Anmeldung. Verschlüsselt gespeichert und ein Jahr nach der Abreise gelöscht. Fragen: hello@chifbay.com',
      send: 'Senden', sending: 'Wird gesendet…', done: 'Danke, alles erledigt', doneText: 'Wir haben alles, was wir brauchen. Bis bald in Funchal.',
      part: 'Ihr Formular ist gesendet', partText: '{n} von {t} ausgefüllt. Senden Sie diesen Link an die anderen Gäste.', share: 'Link senden', copy: 'Link kopieren', copied: 'Link kopiert',
      msg: 'Bitte fülle dein Gästeformular für unseren Aufenthalt in Funchal aus:', full: 'Alle Gäste haben das Formular schon ausgefüllt', gone: 'Dieser Link funktioniert nicht mehr', goneText: 'Bitten Sie die Person, die ihn geschickt hat, um einen neuen.',
      eReq: 'Bitte ausfüllen', eDate: 'Bitte Datum prüfen', eTo: 'Die Abreise muss nach der Anreise liegen', eSig: 'Die Unterschrift fehlt', eSign: 'Diese Auswahl passt nicht zum Alter', eAgree: 'Bitte ankreuzen',
      eNet: 'Nicht gesendet. Bitte Verbindung prüfen und erneut versuchen.', eSlow: 'Zu viele Formulare über diese Verbindung. Bitte in einer Stunde erneut versuchen.', eNum: 'Bitte Nummer prüfen' }
  };
  var NAMES = { en: 'English', fr: 'Français', pt: 'Português', es: 'Español', de: 'Deutsch' };
  var CODES = ('AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GI GR GL GD GT GG GN GW GY HT HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR XK KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW').split(' ');

  var q = new URLSearchParams(location.search);
  var lang = T[q.get('lang')] ? q.get('lang') : ((navigator.languages || [navigator.language || 'en']).map(function (l) { return l.slice(0, 2); }).filter(function (l) { return T[l]; })[0] || 'en');
  var t = function (k, v) { return T[lang][k].replace(/\{(\w)\}/g, function (_, x) { return v[x]; }); };
  var today = new Date().toISOString().slice(0, 10);
  var isDay = function (s) { return /^\d{4}-\d\d-\d\d$/.test(s || ''); };
  var uuid = function () { return [].map.call(crypto.getRandomValues(new Uint8Array(16)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); };
  var n0 = Number(q.get('n'));
  var S = { stay: STAYS[q.get('stay')] ? q.get('stay') : '', from: isDay(q.get('from')) ? q.get('from') : '', to: isDay(q.get('to')) ? q.get('to') : '',
    count: n0 >= 1 && n0 <= MAX ? Math.floor(n0) : 1, mode: 'all', agree: false, people: [], join: null, view: 'form', req: uuid() };
  var errs = {}, busy = false;

  /* ------------------------------------------------------------ helpers */
  function h(tag, attrs) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] === true) e.setAttribute(k, '');
      else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k]);
    }
    for (var i = 2; i < arguments.length; i++) [].concat(arguments[i]).forEach(function (c) { if (c != null && c !== false) e.append(c); });
    return e;
  }
  function person(i) { return S.people[i] || (S.people[i] = { first: '', last: '', d: '', m: '', y: '', nat: '', res: '', doc: 'passport', num: '', issuer: '', same: i > 0, sign: 'self', sig: '', typed: '' }); }
  function birth(p) {
    var s = p.y + '-' + ('0' + p.m).slice(-2) + '-' + ('0' + p.d).slice(-2), d = new Date(s + 'T12:00:00Z');
    return /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(d) && d.toISOString().slice(0, 10) === s ? s : '';
  }
  function minor(p) {
    var b = birth(p), on = S.from || today;
    if (!b) return false;
    return Number(on.slice(0, 4)) - Number(b.slice(0, 4)) - (on.slice(5) < b.slice(5) ? 1 : 0) < 18;
  }
  var shown = function () { return S.join ? 1 : S.mode === 'all' ? S.count : 1; };
  function errorOf(id) { return h('p', { class: 'gf-err', id: id + '-e' }, errs[id] || ''); }
  function setErr(id, msg) {
    if (msg) errs[id] = msg; else delete errs[id];
    var p = document.getElementById(id + '-e'), f = document.getElementById(id);
    if (p) p.textContent = msg || '';
    if (f) msg ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid');
  }
  function field(id, label, control, hint) {
    control.id = id;
    control.setAttribute('aria-describedby', id + '-e');
    if (errs[id]) control.setAttribute('aria-invalid', 'true');
    return h('div', { class: 'gf-field' }, h('label', { for: id }, label), control, hint ? h('p', { class: 'gf-hint' }, hint) : null, errorOf(id));
  }
  function input(obj, key, id, attrs) {
    attrs = attrs || {}; attrs.value = obj[key];
    attrs.oninput = function (e) { obj[key] = e.target.value; setErr(id); };
    return h('input', attrs);
  }
  var lists = {};
  function countries(obj, key, id) {
    if (!lists[lang]) {
      var dn = new Intl.DisplayNames([lang], { type: 'region' });
      lists[lang] = CODES.map(function (c) { return [c, dn.of(c)]; }).sort(function (a, b) { return a[1].localeCompare(b[1], lang); });
    }
    return h('select', { onchange: function (e) { obj[key] = e.target.value; setErr(id); if (key === 'nat') follow(obj, id); } },
      h('option', { value: '' }, t('pick')), lists[lang].map(function (c) { return h('option', { value: c[0], selected: obj[key] === c[0] }, c[1]); }));
  }
  /* Most people live in the country of their passport: the two other lists follow the first one while they are empty. */
  function follow(p, id) {
    var base = id.replace(/nat$/, '');
    ['res', 'issuer'].forEach(function (k) { if (!p[k]) { p[k] = p.nat; var s = document.getElementById(base + k); if (s) s.value = p.nat; setErr(base + k); } });
  }
  function radios(name, legend, options, value, pick, cls) {
    return h('fieldset', { class: 'gf-field' }, h('legend', { id: name, tabindex: '-1' }, legend),
      h('div', { class: cls || 'gf-opts' }, options.map(function (o) {
        return h('label', { class: 'gf-opt' }, h('input', { type: 'radio', name: name, value: o[0], checked: String(value) === String(o[0]),
          onchange: function () { setErr(name); pick(o[0]); } }), o[2] || null, h('span', {}, o[1]));
      })), errorOf(name));
  }

  /* ---------------------------------------------------------- signature */
  function pad(p, id) {
    var W = 600, H = 200, c = h('canvas', { width: W, height: H, role: 'img', 'aria-label': t('sig'), id: id, tabindex: '-1' }), x = c.getContext('2d'), last = null, moved = 0;
    x.lineWidth = 3.5; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = '#14213d';
    if (p.sig) { var im = new Image(); im.onload = function () { x.drawImage(im, 0, 0); }; im.src = p.sig; }
    var at = function (e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    c.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      e.preventDefault(); c.setPointerCapture(e.pointerId);
      if (p.typed) { p.typed = ''; typed.value = ''; x.clearRect(0, 0, W, H); moved = 0; }
      last = at(e);
    });
    c.addEventListener('pointermove', function (e) {
      if (!last) return;
      (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function (s) {
        var n = at(s); x.beginPath(); x.moveTo(last[0], last[1]); x.lineTo(n[0], n[1]); x.stroke();
        moved += Math.hypot(n[0] - last[0], n[1] - last[1]); last = n;
      });
    });
    var end = function () { if (!last) return; last = null; if (moved > 60 || p.sig) { p.sig = c.toDataURL('image/png'); setErr(id); } };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
    function wipe() { x.clearRect(0, 0, W, H); p.sig = ''; moved = 0; }
    var typed = h('input', { type: 'text', value: p.typed, maxlength: '60', autocomplete: 'off', id: id + '-t', oninput: function () {
      p.typed = typed.value; wipe();
      var s = typed.value.trim(); if (!s) return;
      var size = 74; do { x.font = 'italic ' + size + 'px "Snell Roundhand","Segoe Script","Brush Script MT",cursive'; size -= 4; } while (x.measureText(s).width > W - 60 && size > 18);
      x.fillText(s, 30, 120); if (/[^\s]{2}/.test(s)) { p.sig = c.toDataURL('image/png'); setErr(id); }
    } });
    return h('div', { class: 'gf-field' }, h('p', { class: 'gf-label' }, t(minor(p) ? 'sigParent' : 'sig')), h('p', { class: 'gf-hint' }, t('sigHint')),
      h('div', { class: 'gf-pad' }, c, h('button', { type: 'button', class: 'gf-clear', onclick: function () { wipe(); p.typed = typed.value = ''; } }, t('clear'))),
      errorOf(id), h('label', { for: id + '-t', class: 'gf-sub' }, t('type')), typed);
  }

  /* -------------------------------------------------------------- parts */
  function guestPart(i) {
    var p = person(i), id = 'g' + i + '-', lead = S.join || i === 0;
    var months = Array.from({ length: 12 }, function (_, m) { return new Intl.DateTimeFormat(lang, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2026, m, 15)); });
    var was = minor(p);
    var again = function () { setErr(id + 'birth'); setErr(id + 'sign'); if (birth(p) && minor(p) !== was) { p.sign = 'self'; was = minor(p); setTimeout(function () { var a = document.activeElement; draw(a && a.id); }); } };
    var part = function (key, label, max, auto) { var e = input(p, key, id + 'birth', { inputmode: 'numeric', maxlength: max, 'aria-label': label, placeholder: label, autocomplete: auto }); e.addEventListener('change', again); return e; };
    var self = lead && !S.join;
    var title = S.join ? t('of', { n: S.join.filled + 1, t: S.join.count }) : i === 0 ? t('you') : t('guest', { n: i + 1 });
    var opts = [['self', t('self')]].concat(minor(p) ? [['child', t('child')]] : [['spouse', t('spouse')]]);
    return h('section', { class: 'gf-part' }, h('h2', {}, title),
      h('div', { class: 'gf-two' },
        field(id + 'first', t('first'), input(p, 'first', id + 'first', { type: 'text', maxlength: '80', autocomplete: self ? 'given-name' : 'off', autocapitalize: 'words' }), t('asDoc')),
        field(id + 'last', t('last'), input(p, 'last', id + 'last', { type: 'text', maxlength: '80', autocomplete: self ? 'family-name' : 'off', autocapitalize: 'words' }), t('asDoc'))),
      h('fieldset', { class: 'gf-field' }, h('legend', { id: id + 'birth', tabindex: '-1' }, t('birth')),
        h('div', { class: 'gf-birth' }, part('d', t('d'), '2', self ? 'bday-day' : 'off'),
          h('select', { 'aria-label': t('m'), onchange: function (e) { p.m = e.target.value; again(); } }, h('option', { value: '' }, t('m')),
            months.map(function (m, k) { return h('option', { value: k + 1, selected: Number(p.m) === k + 1 }, m); })),
          part('y', t('y'), '4', self ? 'bday-year' : 'off')), errorOf(id + 'birth')),
      lead ? null : h('label', { class: 'gf-check' }, h('input', { type: 'checkbox', checked: p.same, onchange: function (e) { p.same = e.target.checked; draw(id + 'same'); }, id: id + 'same' }), h('span', {}, t('same'))),
      lead || !p.same ? [h('div', { class: 'gf-two' }, field(id + 'nat', t('nat'), countries(p, 'nat', id + 'nat')), field(id + 'res', t('res'), countries(p, 'res', id + 'res'))),
        radios(id + 'doc', t('doc'), [['passport', t('passport')], ['id', t('id')], ['other', t('other')]], p.doc, function (v) { p.doc = v; }, 'gf-opts gf-row')] : null,
      h('div', { class: 'gf-two' },
        field(id + 'num', t('num'), input(p, 'num', id + 'num', { type: 'text', maxlength: '30', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false' })),
        lead || !p.same ? field(id + 'issuer', t('issuer'), countries(p, 'issuer', id + 'issuer')) : null),
      lead ? null : radios(id + 'sign', t('sign'), opts, p.sign, function (v) { p.sign = v; draw(id + 'sign'); }),
      lead || p.sign === 'self' ? pad(p, id + 'sig') : null);
  }
  function stayPart() {
    var date = function (k) { return h('input', { type: 'date', value: S[k], oninput: function (e) { S[k] = e.target.value; setErr(k); } }); };
    return h('section', { class: 'gf-part' }, h('h2', {}, t('stay')),
      radios('stay', t('apt'), Object.keys(STAYS).map(function (k) { return [k, STAYS[k].name, h('img', { src: STAYS[k].img, alt: '', width: '120', height: '80' })]; }), S.stay, function (v) { S.stay = v; }, 'gf-opts gf-flats'),
      h('div', { class: 'gf-two' }, field('from', t('from'), date('from')), field('to', t('to'), date('to'))),
      radios('count', t('count'), Array.from({ length: MAX }, function (_, i) { return [i + 1, String(i + 1)]; }), S.count, function (v) { S.count = Number(v); draw('count'); }, 'gf-nums'),
      S.count > 1 ? radios('mode', t('who'), [['all', t('all')], ['each', t('each')]], S.mode, function (v) { S.mode = v; draw('mode'); }) : null,
      S.count > 1 && S.mode === 'each' ? h('p', { class: 'gf-hint' }, t('eachNote')) : null);
  }
  function head(title, lead) {
    return [h('div', { class: 'gf-head' }, h('h1', { id: 'gf-h1', tabindex: '-1' }, title),
      h('select', { class: 'gf-lang', 'aria-label': 'Language', onchange: function (e) { lang = e.target.value; errs = {}; draw(); } },
        Object.keys(T).map(function (l) { return h('option', { value: l, selected: l === lang, lang: l }, NAMES[l]); }))), lead ? h('p', { class: 'lede' }, lead) : null];
  }
  var nice = function (d) { return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z')); };

  /* ---------------------------------------------------------------- draw */
  function draw(focus) {
    document.documentElement.lang = lang;
    document.title = t('title') + ' | Chifstay';
    var out = [];
    if (S.view === 'wait') return;
    if (S.view === 'gone') out = head(t('gone'), t('goneText'));
    else if (S.view === 'done') {
      var r = S.result, left = r.count - r.filled, link = location.origin + '/form?g=' + r.g;
      out = left ? head(t('part'), t('partText', { n: r.filled, t: r.count })) : head(t(S.already ? 'full' : 'done'), t('doneText'));
      if (left) {
        var note = h('p', { class: 'gf-hint', role: 'status' });
        var copy = function () { navigator.clipboard.writeText(link).then(function () { note.textContent = t('copied'); }, function () { box.select(); }); };
        var box = h('input', { type: 'text', readonly: true, value: link, 'aria-label': t('copy'), onfocus: function () { box.select(); } });
        out.push(h('div', { class: 'gf-share' }, box, h('div', { class: 'gf-acts' },
          navigator.share ? h('button', { type: 'button', class: 'btn btn-p btn-lg', onclick: function () { navigator.share({ text: t('msg') + ' ' + link }).catch(function () {}); } }, t('share'))
            : h('a', { class: 'btn btn-p btn-lg', href: 'https://wa.me/?text=' + encodeURIComponent(t('msg') + ' ' + link), target: '_blank', rel: 'noopener' }, 'WhatsApp'),
          h('button', { type: 'button', class: 'btn btn-o btn-lg', onclick: copy }, t('copy'))), note));
      }
    } else {
      var parts = []; for (var i = 0; i < shown(); i++) parts.push(guestPart(i));
      out = head(t('title'), S.join ? STAYS[S.stay].name + ', ' + nice(S.from) + ' → ' + nice(S.to) + '. ' + t('lead') : t('lead')).concat(
        h('form', { novalidate: true, onsubmit: send }, S.join ? null : stayPart(), parts,
          h('section', { class: 'gf-part' },
            h('label', { class: 'gf-check' }, h('input', { type: 'checkbox', id: 'agree', checked: S.agree, 'aria-describedby': 'agree-e', onchange: function (e) { S.agree = e.target.checked; setErr('agree'); } }), h('span', {}, t('agree'))),
            errorOf('agree'),
            h('button', { class: 'btn btn-p btn-lg gf-send', id: 'gf-send' }, t('send')),
            h('p', { class: 'gf-err', id: 'net-e', role: 'alert' }, errs.net || ''), h('p', { class: 'gf-hint' }, t('privacy')))));
    }
    root.replaceChildren.apply(root, out);
    if (focus) { var f = root.querySelector('input[name="' + focus + '"]:checked') || document.getElementById(focus); if (f) f.focus({ preventScroll: true }); }
  }

  /* ---------------------------------------------------------------- send */
  function check() {
    errs = {};
    if (!S.join) {
      if (!S.stay) errs.stay = t('eReq');
      if (!isDay(S.from)) errs.from = t('eReq');
      if (!isDay(S.to)) errs.to = t('eReq'); else if (S.from && S.to <= S.from) errs.to = t('eTo');
    }
    for (var i = 0; i < shown(); i++) {
      var p = person(i), id = 'g' + i + '-', full = i === 0 || !p.same;
      if (!p.first.trim()) errs[id + 'first'] = t('eReq');
      if (!p.last.trim()) errs[id + 'last'] = t('eReq');
      var b = birth(p); if (!b || b < '1900-01-01' || b > (S.from || today)) errs[id + 'birth'] = t(p.d || p.m || p.y ? 'eDate' : 'eReq');
      if (full) ['nat', 'res', 'issuer'].forEach(function (k) { if (!p[k]) errs[id + k] = t('eReq'); });
      if (!p.num.trim()) errs[id + 'num'] = t('eReq'); else if (p.num.replace(/[^a-z0-9]/gi, '').length < 3) errs[id + 'num'] = t('eNum');
      if (i && ((p.sign === 'child' && !minor(p)) || (p.sign === 'spouse' && minor(p)))) errs[id + 'sign'] = t('eSign');
      if ((i === 0 || p.sign === 'self') && !p.sig) errs[id + 'sig'] = t('eSig');
    }
    if (!S.agree) errs.agree = t('eAgree');
    return !Object.keys(errs).length;
  }
  function toFirstError() {
    var e = [].filter.call(root.querySelectorAll('.gf-err'), function (x) { return x.textContent; })[0];
    var f = e && document.getElementById(e.id.slice(0, -2));
    if (!f) return;
    f.scrollIntoView({ block: 'center' });
    f.focus({ preventScroll: true });
  }
  function send(ev) {
    ev.preventDefault();
    if (busy) return;
    if (!check()) { draw(); toFirstError(); return; }
    var head = person(0), people = [];
    for (var i = 0; i < shown(); i++) {
      var p = person(i), src = i && p.same ? head : p, sign = i ? p.sign : 'self';
      people.push({ first: p.first, last: p.last, birth: birth(p), nat: src.nat, res: src.res, doc: src.doc, issuer: src.issuer, num: p.num, sign: sign, sig: sign === 'self' ? p.sig : '' });
    }
    var body = { req: S.req, agree: true, lang: lang, people: people };
    if (S.join) body.g = S.join.g; else { body.stay = S.stay; body.from = S.from; body.to = S.to; body.count = S.count; }
    busy = true;
    var b = document.getElementById('gf-send'); b.disabled = true; b.textContent = t('sending');
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (r) {
        busy = false;
        if (r.j.ok) { S.result = r.j; S.view = 'done'; S.people = []; finish(); return; }
        if (r.s === 409) { S.result = { g: S.join.g, count: 1, filled: 1 }; S.already = true; S.view = 'done'; S.people = []; finish(); return; }
        if (r.s === 404) { S.view = 'gone'; finish(); return; }
        errs = {};
        var k = r.j.error, map = { sig: 'eSig', sign: 'eSign', birth: 'eDate', num: 'eNum', from: 'eDate', to: 'eTo' };
        var id = r.j.guest != null ? 'g' + r.j.guest + '-' + k : k;
        if (r.s === 429) errs.net = t('eSlow');
        else if (r.s === 400 && document.getElementById(id + '-e')) errs[id] = t(map[k] || 'eReq');
        else errs.net = t('eNet');
        draw(); toFirstError();
      })
      .catch(function () { busy = false; errs = { net: t('eNet') }; draw(); });
  }
  function finish() { draw(); scrollTo({ top: 0, behavior: 'instant' }); document.getElementById('gf-h1').focus({ preventScroll: true }); }

  /* --------------------------------------------------------------- start */
  addEventListener('beforeunload', function (e) { if (S.view === 'form' && S.people[0] && S.people[0].num) e.preventDefault(); });
  if (!q.get('g')) { draw(); return; }
  S.view = 'wait';
  fetch(API + '?g=' + encodeURIComponent(q.get('g'))).then(function (r) { if (r.status === 404) return null; if (!r.ok) throw 0; return r.json(); }).then(function (j) {
    if (!j) S.view = 'gone';
    else if (j.filled >= j.count) { S.view = 'done'; S.already = true; S.result = j; }
    else { S.view = 'form'; S.join = j; S.stay = j.stay; S.from = j.from; S.to = j.to; }
    draw();
  }).catch(function () { root.replaceChildren(h('h1', {}, t('title')), h('p', { class: 'lede' }, t('eNet'))); });
})();
