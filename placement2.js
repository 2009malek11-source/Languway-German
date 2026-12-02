/* Languway German – placement test, extended: 48 questions (6 bands x 8) covering vocabulary, grammar, reading, listening, word order and writing */
(function () {
  'use strict';
  var D = window.LGContent; if (!D || !D.PLACEMENT || D.PLACEMENT.length !== 30) return;
  function m(k, q, o, a, exp, x) { var r = { t: 'mcq', k: k, q: q, o: o, a: a, exp: exp }; if (x) for (var i in x) r[i] = x[i]; return r; }
  function ty(k, q, ans, exp) { return { t: 'type', k: k, q: q, ans: ans, exp: exp }; }
  var NEW = [
    [m('Hören', 'Wie alt ist Sara?', ['Zwölf', 'Zwanzig', 'Zweiundzwanzig'], 1, 'Sara ist zwanzig Jahre alt.', { audio: 'Ich heiße Sara. Ich bin zwanzig Jahre alt.' }),
     ty('Schreiben', 'Schreibe auf Deutsch: „thank you“', ['danke', 'Danke'], 'Danke!'),
     m('Grammatik', 'Wir ___ Studenten.', ['bist', 'sind', 'seid', 'ist'], 1, 'wir sind')],
    [m('Hören', 'Wann fährt der Zug?', ['Um 8.30 Uhr', 'Um 9.30 Uhr', 'Um 5.00 Uhr'], 0, 'Halb neun = 8.30 Uhr.', { audio: 'Der Zug nach Hamburg fährt um halb neun von Gleis fünf ab.' }),
     m('Grammatik', 'Ich gebe ___ Freundin ein Geschenk.', ['meine', 'meiner', 'meinen', 'meinem'], 1, 'Dativ feminin: meiner Freundin.'),
     ty('Schreiben', 'Schreibe das Gegenteil von „früh“.', ['spät'], 'früh ≠ spät')],
    [m('Hören', 'Wann machen sie einen Ausflug?', ['Wenn es regnet', 'Wenn das Wetter schön ist', 'Wenn sie Zeit haben'], 1, 'Bei schönem Wetter.', { audio: 'Wenn das Wetter schön ist, machen wir morgen einen Ausflug an den See.' }),
     m('Grammatik', 'Das ist die Frau, mit ___ ich gesprochen habe.', ['der', 'die', 'dem', 'den'], 0, 'mit + Dativ feminin: mit der.'),
     m('Grammatik', 'Ich warte seit einer Stunde ___ den Bus.', ['auf', 'für', 'an', 'über'], 0, 'warten auf + Akkusativ.')],
    [m('Hören', 'Was stellt der Sprecher fest?', ['Die Preise sind gesunken.', 'Trotz höherer Preise kaufen mehr Menschen online.', 'Niemand kauft mehr im Internet.'], 1, 'Obwohl = trotz der höheren Preise.', { audio: 'Obwohl die Preise gestiegen sind, kaufen immer mehr Menschen im Internet ein.' }),
     m('Grammatik', 'Hätte ich mehr Zeit gehabt, ___ ich länger geblieben.', ['wäre', 'würde', 'hätte', 'bin'], 0, 'Irreal der Vergangenheit: wäre … geblieben.'),
     m('Grammatik', 'Der Vertrag wurde von beiden Seiten ___.', ['unterschrieben', 'unterschreibt', 'unterschreiben', 'unterschrieb'], 0, 'Passiv Präteritum: wurde + Partizip II.')],
    [m('Lesen', 'Warum sind die Ergebnisse nur bedingt übertragbar?', ['Es wurden nur Großstädte untersucht.', 'Die Studie war zu kurz.', 'Die Ergebnisse sind falsch.'], 0, 'lediglich Großstädte untersucht', { text: 'Die Ergebnisse der Studie sind zwar aufschlussreich, lassen sich jedoch nur bedingt verallgemeinern, da lediglich Großstädte untersucht wurden.' }),
     m('Grammatik', 'Er behauptet, den Unfall nicht ___ zu haben.', ['gesehen', 'sehen', 'gesehe', 'sah'], 0, 'Infinitiv Perfekt: gesehen zu haben.'),
     m('Wortschatz', 'Was bedeutet „etwas in Frage stellen“?', ['etwas bezweifeln', 'etwas fragen', 'etwas beantworten'], 0, 'in Frage stellen = bezweifeln')],
    [m('Grammatik', 'Wäre er nicht so stur, ___ wir längst eine Lösung gefunden.', ['hätten', 'haben', 'hatten', 'würden'], 0, 'Konjunktiv II der Vergangenheit: hätten … gefunden.'),
     m('Wortschatz', 'Was bedeutet „jemandem einen Bären aufbinden“?', ['jemanden belügen oder täuschen', 'jemandem ein Tier schenken', 'jemanden einladen'], 0, 'Redewendung: jemanden täuschen.'),
     m('Grammatik', 'Sie tat, als ___ sie nichts gehört.', ['hätte', 'hat', 'habe', 'hatte'], 0, 'als hätte sie … gehört (Konjunktiv II).')]
  ];
  var out = []; for (var b = 0; b < 6; b++) out = out.concat(D.PLACEMENT.slice(b * 5, b * 5 + 5), NEW[b]);
  D.PLACEMENT = out;
})();
