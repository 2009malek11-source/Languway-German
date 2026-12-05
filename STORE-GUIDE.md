# Languway German – Veröffentlichung / النشر (Suchmaschinen & App-Stores)

Live: https://2009malek11-source.github.io/Languway-German/

## 1. Was schon im Paket ist
| Datei | Zweck |
|---|---|
| index.html | Titel, Beschreibung, canonical, Open Graph, Twitter Card, JSON-LD (WebApplication, Course, FAQPage, WebSite), noscript-Inhalt |
| robots.txt, sitemap.xml | Crawler-Steuerung und URL-Liste (5 URLs inkl. Bild) |
| manifest.webmanifest | PWA: id, Icons 48–512 + maskable, Kategorien, 4 Shortcuts, 5 Screenshots |
| og-image.png (1200×630) | Vorschaubild für Google/WhatsApp/Facebook/X |
| ueber-uns.html, datenschutz.html, nutzungsbedingungen.html, support.html | Pflichtseiten für Stores (Privacy-URL, Support-URL) |
| 404.html | Fehlerseite mit Weiterleitung |
| browserconfig.xml, humans.txt | Windows-Kachel, Info |
| screenshot-*.png | Store-Screenshots (Handy 1080×1920, Breitbild 1920×1080) |
| sw.js, version.json, preload.js, boot.js | Offline + Update-Prüfung mit Ladepunkten (öffnet nur die neueste Version) |

## 2. Suchmaschinen (kostenlos)
1. **Google Search Console** → „URL-Präfix“ `https://2009malek11-source.github.io/Languway-German/` → Bestätigung per HTML-Datei oder Meta-Tag (das Meta-Tag in `<head>` von index.html einfügen) → *Sitemaps* → `sitemap.xml` einreichen → „URL prüfen“ → „Indexierung beantragen“.
2. **Bing Webmaster Tools** → „Import from Google Search Console“ (ein Klick) → Sitemap einreichen. Bing speist auch DuckDuckGo, Ecosia, Yahoo.
3. **Yandex Webmaster** und **Baidu Ziyuan** (optional) → Seite hinzufügen, Sitemap einreichen.
4. **IndexNow** (Bing/Yandex): Schlüsseldatei `<key>.txt` in den Hauptordner legen und URL melden.
5. Hinweis: Die App nutzt `#/`-Routen (werden nicht einzeln indexiert). Darum gibt es die statischen Seiten oben; für mehr Treffer später weitere statische Seiten (z. B. „Deutsch A1 lernen“) ergänzen.
6. Teile den Link in Social Media; Backlinks (Foren, Blogs, Wikipedia-Talk, Reddit r/German) helfen mehr als Meta-Tags.

## 3. App-Stores (PWA → Store)
Alle Wege nutzen die bestehende PWA – kein Neubau nötig. Das Werkzeug **PWABuilder** (pwabuilder.com) liest die URL und erzeugt die Pakete.

**Google Play (Android, TWA)**
- Konto: einmalig ca. 25 USD. 
- PWABuilder → URL eingeben → „Package for stores“ → Android → Paket-ID z. B. `io.languway.german` → AAB herunterladen und in der Play Console hochladen.
- Wichtig: Eine TWA braucht `/.well-known/assetlinks.json` am **Wurzelverzeichnis der Domain**. Unter `github.io/Languway-German/` (Unterpfad) geht das nicht. Lösung: eigene Domain (z. B. `german.languway.com`) auf GitHub Pages legen, oder das Repository `2009malek11-source.github.io` (Wurzel) nutzen. Den SHA-256-Fingerabdruck liefert die Play Console (App-Signatur).
- Da das ZIP flach sein muss, liegt `.well-known/` nicht im ZIP – lege den Ordner im Repository selbst an.

**Apple App Store (iOS)**
- Konto: ca. 99 USD/Jahr + ein Mac mit Xcode. PWABuilder → iOS-Paket (oder Capacitor/WKWebView). Apple verlangt echten Mehrwert: Lernpfad, Offline, Tests, Zertifikate sind vorhanden.

**Microsoft Store** (Windows): PWABuilder → Windows-Paket; einmalig ca. 19 USD (Privatperson). 
**Samsung Galaxy Store / Huawei AppGallery**: gleiches Android-AAB/APK nutzen.

## 4. Store-Texte
### Deutsch
- **Name (30):** Languway German
- **Untertitel (30):** Deutsch lernen A1 bis C2
- **Kurzbeschreibung (80):** Deutsch lernen vom Alphabet bis C1: Stufen, Tests, Zertifikate – kostenlos.
- **Beschreibung:**
Languway German bringt dich Schritt für Schritt vom Alphabet bis zum fortgeschrittenen Deutsch.

• 30 Stufen von Pre-A1 bis C2, aufgeteilt in Einheiten und Lektionen
• Einstufungstest – starte genau auf deinem Niveau
• Wortschatz, Grammatik, Lesen, Hören, Sprechen und Schreiben
• Eigenes Wörterbuch für jede Lektion
• Übersetzer Deutsch ⇄ Englisch mit Artikel, Plural, Zeiten und Fotos
• Wiederholung mit Spaced Repetition, Spiele, Serien und Erfolge
• Stufentests, Niveauprüfungen und Zertifikate mit QR-Code
• KI-Tutor mit deinem eigenen Schlüssel
• Erklärungen auf Deutsch, Englisch und Arabisch
• Läuft auch offline

Kostenlos, ohne Werbung. Unabhängig und nicht mit dem Goethe-Institut verbunden.
- **Stichwörter (100):** Deutsch lernen,German,A1,A2,B1,B2,C1,Grammatik,Wortschatz,Sprachkurs,Übersetzer,Goethe,Vokabeln
### English
- **Title:** Languway German – Learn German A1–C2
- **Short (80):** Learn German from the alphabet to C1: levels, tests, certificates – free.
- **Full:** Languway German takes you step by step from the alphabet to advanced German. 30 levels (Pre-A1 to C2) with units and lessons, a placement test, vocabulary, grammar, reading, listening, speaking and writing, a wordbook for every lesson, a translator that explains articles, plurals and tenses with photos, spaced-repetition review, games, streaks, level tests, exams and certificates with a QR code, an AI tutor (bring your own key), explanations in German, English and Arabic, and offline use. Free, no ads. Independent – not affiliated with the Goethe-Institut.
- **Keywords:** learn german,german course,german A1,german B1,german grammar,german vocabulary,german translator,german exam
### العربية
- **الاسم:** Languway German – تعلّم الألمانية
- **وصف قصير:** تعلّم الألمانية من الحروف حتى C1: مراحل واختبارات وشهادات – مجاناً.
- **الوصف:** يأخذك Languway German خطوة بخطوة من الحروف الأبجدية حتى الألمانية المتقدمة: 30 مرحلة (من Pre-A1 إلى C2) بوحدات ودروس، واختبار تحديد المستوى، ومفردات وقواعد وقراءة واستماع ومحادثة وكتابة، وقاموس لكل درس، ومترجم يشرح الأداة والجمع والأزمنة مع صور، ومراجعة بالتكرار المتباعد، وألعاب وسلاسل إنجازات، واختبارات وامتحانات وشهادات برمز QR، ومدرّس ذكي بمفتاحك الخاص، وشروحات بالعربية والإنجليزية والألمانية، ويعمل دون اتصال. مجاني بلا إعلانات. مستقل وغير تابع لمعهد غوته.

## 5. Antworten für die Store-Formulare
- **Kategorie:** Bildung (Education). **Preis:** kostenlos. **Werbung:** nein. **In-App-Käufe:** nein.
- **Altersfreigabe (IARC/PEGI/USK):** keine Gewalt, keine Sexualität, kein Glücksspiel, keine nutzergenerierten öffentlichen Inhalte → ab 3 / „Everyone“. Datenschutz: nicht für Kinder unter 13 gedacht (siehe datenschutz.html).
- **Play „Data safety“:** Gesammelt (nur mit Konto): Name/Benutzername, App-Aktivität (Lernstand), Konto-Zugangsdaten. Verschlüsselt bei der Übertragung: ja. Löschung anfordern: ja (in der App unter Konto). Anonyme Statistik/Fehlerberichte nur mit Einwilligung (aktuell noch nicht mit einem Server verbunden). Keine Weitergabe an Dritte zu Werbung. Kein Standort, keine Kontakte, keine Fotos.
- **Apple „App Privacy“:** Kontaktinfos (Name) und Nutzerinhalte/Nutzung (Lernstand) – verknüpft mit dem Nutzer, nicht für Tracking.
- **Datenschutz-URL:** https://2009malek11-source.github.io/Languway-German/datenschutz.html
- **Support-URL:** https://2009malek11-source.github.io/Languway-German/support.html
- **Marketing-URL:** https://2009malek11-source.github.io/Languway-German/ueber-uns.html
- **Neuerungen (Release Notes):** „Neues Design, Lernpfad Stufe → Einheit → Lektion, Wörterbuch pro Lektion, Übersetzer mit Erklärung, Profil mit Einschätzung, Animationen und schnellerer Start.“
- **Grafiken:** Icon 512×512 (icon-512.png); Feature-Grafik 1024×500 aus og-image.png zuschneiden; Screenshots: screenshot-*.png.

## 6. Vor dem Einreichen prüfen
0. **Neu (3. Dez. 2026):** Seiten `cookies.html`, `erstattung.html`, `impressum.html`, `daten-loeschen.html`; Einwilligungsdialog (Cookies/Fotos/Statistik), Einwilligungs-Häkchen bei der Registrierung, Datenexport und Kontolöschung in der App. Die Impressum-Seite enthält noch keinen Namen/keine Anschrift – bitte ergänzen.
1. **Impressum:** Für Deutschland/EU braucht ein Anbieter eine Anbieterkennzeichnung (Name, Anschrift, E-Mail). Ergänze sie auf einer Seite `impressum.html` und verlinke sie im Footer – ich kenne deine Angaben nicht und habe nichts erfunden.
2. **Support-E-Mail:** Stores verlangen oft eine Kontakt-E-Mail; die Support-Seite nutzt derzeit GitHub-Tickets.
3. **Lizenzen:** Fotos stammen aus Wikipedia/Wikimedia Commons (freie Lizenzen, Quellenangabe im Bild-Link); die Bilder auf Start/Lektionen sind aus deiner Design-Vorlage zugeschnitten – bestätige, dass du die Rechte daran hast.
4. **Zertifikate** sind Plattform-Zertifikate, keine offiziellen Diplome (steht in den Texten).
