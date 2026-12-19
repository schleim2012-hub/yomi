# YOMI (Project: Yomi) — Spielkonzept & Struktur

**Stand:** 2026-12-18 (Pete Katsche)
**Format:** Android-Handy, **Hochformat (Portrait)**, fotorealistisch (Layered FMV / KI-Videos)
**Leitmotiv:** Endloser Abstieg im Fahrstuhl — nur nach unten (`B1`, `B2`, `B3`, …, `B44`, `B?`). Symbol für den Abstieg ins Unterbewusstsein, ins Jenseits (Yomi) oder in den Wahnsinn. Kein festes Ende, maximaler Wiederspielwert.

> **Interne Stil-Referenzen (Namen NIE im Spiel verwenden):**
> - Japanischer J-Horror (kaltes Neonlicht, feuchte Betonwände, Stille, knarzende/gurgelnde Laute, spürbare Atmosphäre statt billiger Jumpscares).
> - Surreale, nicht-lineare Traumspiel-Logik (endlos, Entscheidungen/Berührungen verschieben die Welt zwischen verstörend, skurril, liminal und seltsam angenehm).
> - Fahrstuhl-Spannung mit Licht-Flackern, Wegschauen-vs.-Bedienen-Dilemma und erzwungenen Warte-Sekunden.

---

## 1. Fotorealistische Umsetzung (Layered Film-Prinzip)

1. **Vordergrund (Fahrstuhl-Innenraum):**
   - Ein hochauflösendes, fotorealistisches Standbild aus fester Ego-Perspektive (plus 4–5 Mutations-Zustände: normal-alt, feucht/rostig, komplett verfallen, surreal/überwuchert, unheimlich sauber).
   - Ausgeschnittene echte Metalltüren mit flüssiger Öffnungs-/Schließbewegung, Schattenwurf und dezentem Fahrstuhl-Wackeln.
   - Echte fotorealistische Elemente statt Cartoon-UI: rote Etagen-Anzeige oben, ein großer abgenutzter **Tür-Schließen-Knopf** unterm Daumen, seitlich per kurzem Wisch erreichbar ein **Sicherungskasten / Not-Hebel** und ein schwacher **Spiegel** im Hintergrund.
2. **Hintergrund (Flure & Besucher):**
   - Einheitliche fotorealistische 8-Sekunden-Clips (z. B. über `theresanaiforthat.com` mit eigenem Bot-Konto), alle mit fester Augenhöhe, gleichem Objektiv und einheitlichem Farblook.
   - Gemeinsames Lichtflackern und feines 35mm-/VHS-Filmkorn verbinden Vordergrund und Clip zu einer echten Filmaufnahme.
   - Kleine Dateigröße (~1–2 MB pro Clip bei 480p/540p) ermöglicht 30–50+ Clips in einer kompakten APK.

---

## 2. Kern-Gameplay & Steuerung

- **Ein-Knopf-Spannung:** Der abgenutzte **Tür-Schließen-Knopf** ist deine Hauptwaffe.
  - Mal schließt die Tür normal.
  - Mal reagiert der Knopf **1–2 Sekunden zeitverzögert**.
  - Bei rennenden Gestalten oder klemmender Mechanik musst du **10–15 Mal panisch draufhämmern**, bis die Tür zugeht.
- **Bewegung im Dunkeln:** Manche Gestalten bewegen sich nur, wenn die Neonröhre kurz schwarz flackert (harter, unsichtbarer Schnitt zwischen Nah-Stufen im Blackout).
- **Hinschauen vs. Bedienen:** Fällt der Strom ab oder klemmt die Tür, musst du kurz nach rechts zum Sicherungskasten/Not-Hebel wischen — und verlierst für diese Sekunden den Flur aus dem Blick.
- **Ablenkungen & Zwangspausen:** Geräusche im Spiegel oder seitlich im Flur; gelegentliche kurze „Reset“-Momente, in denen du mit offener Tür ausharren musst.

---

## 3. Die Endlos-Traumstruktur (Abstieg ohne Ende — 3 Zustände)

Der Fahrstuhl fährt **immer nur nach unten**. Jede Interaktion (wen du reinlässt, wen du aussperrst, wie panisch du drückst, ob du Dinge im Lift berührst) verschiebt unsichtbar drei Traum-Dimensionen:

1. **Vertraut ↔ Skurril / Fremd**
   - *Oben (B1–B5):* Reale japanische Flure — altes Büro, enger Wohnungsflur, leeres Krankenhaus, Tiefgarage, Schulflur.
   - *Mitte (B6–B15):* Realität bekommt Risse — nasse Korridore, Türen an falschen Stellen, endlose Wartezimmer, bekannte Gesichter in falscher Kleidung, Etagen-Anzeige springt (`B14` → `B44`).
   - *Tiefe (ab B16 / tiefe Fahrten):* Reine Traumlogik — überflutete U-Bahn-Schächte, schwebende Lampen, rote Torii-Gänge im Nebel, unmögliche Geometrie, das eigentliche „Yomi“.
2. **Beklemmend / Feindselig ↔ Seltsam Angenehm / Ruhig**
   - Nicht nur Dauer-Horror! Manche Entscheidungen öffnen **unheimlich friedliche oder warme Etagen** mitten im Untergeschoss: ein warmer Regen-Bahnhof, ein leises japanisches Teezimmer mit Windspiel, ein sonniger Balkon in B23, ein freundlicher Fremder ohne Gefahr.
   - Genau dieser Kontrast macht die Atmosphäre unberechenbar und intensiv.
3. **Surreal / Liminal Space / Dreamcore (Akustische Verunsicherung)**
   - Unheimlich leere, traumartige Zwischenräume tief unter der Erde: endlose gekachelte Untergeschoss-Schwimmhallen mit türkisen Neon-Reflexionen, leere neblige Korridore, vergessene Wartehallen ohne sichtbare Bedrohung.
   - **Die Geräuschkulisse trägt die Spannung:** Hohles Wasser-Echo, gedämpfte unverständliche Durchsagen aus fernen Lautsprechern, schwach verzerrte Fahrstuhlmusik, ferne unklare Schritte und plötzliche Totenstille verunsichern den Spieler tief darüber, ob er wirklich sicher ist — oder ob die Tür besser sofort zu sollte.

### Kein klassisches Game Over
- Erwischt dich etwas oder stürzt der Lift ab, wird es schwarz — und **Fahrt 2, Fahrt 3, …** beginnt.
- Zwischen den Fahrten blitzt kurz eine kryptische Traum-Skala auf (ohne Erklärung).
- Die neue Fahrt startet nicht bei Null: Deine vorherige Traum-Position wirkt nach, Flure und Figuren mutieren weiter, und auch der Fahrstuhl selbst verändert sich über die Fahrten hinweg.

---

## 4. Besucher-Typen (Risiko vs. Wirkung)

| Typ | Erkennungszeichen | Wirkung bei Einlass |
|---|---|---|
| **Hilfreiche Menschen** (z. B. Nachtwächter, Krankenschwester, Techniker, alte Frau mit Talisman) | Natürliche Bewegung, echter Blick, stimmiges Geräusch | **Bonus:** Tür reagiert direkt, Licht stabiler, frühere Warnsignale, einmaliger Schutz, oder Verschiebung in ruhigere/angenehmere Traumwelten |
| **Tückische Gäste** (wirken erst normal) | Subtile Fehler: falscher Schatten, unnatürliches Zucken, starres Lächeln, fehlender Atem/Schrittton | **Negativ:** Knopf klemmt öfter, Licht wird dunkler, akustische Täuschungen, oder harter Zug ins Skurrile |
| **Direkte Gefahren** (Rennende, Licht-Flacker-Gestalten, Imitatoren) | Sprint auf die Tür, Bewegung nur im Blackout, verzerrte Haltung/Laute | **Fahrt-Abbruch:** Müssen rechtzeitig ausgesperrt werden (10–15x Knopf hämmern / Hebel ziehen), sonst stürzt die Fahrt ab |
| **Liminal / Dreamcore-Etagen** | Menschenleere, surreale Kachel- oder Nebelräume mit verunsichernder Geräuschkulisse | Verschieben die Traum-Wahrnehmung tief in den Liminal-Zustand; zu langes Offenlassen kann unerwartete Effekte auslösen |
| **Seltene Traum-Begegnungen** | Surreale oder friedliche Gestalten/Orte in tiefen Etagen | Öffnen neue, unerwartete Flur-Zweige (manchmal angenehm, manchmal zutiefst verstörend) |

---

## 5. Audio-Design (halbe Atmosphäre)
- Monotones Fahrstuhl-Brummen, mechanisches *Bing*, schweres Metall-Schleifen der Tür, kaltes Neon-Surren.
- Pro Zustand eigene Raum-Atmosphäre: Tropfen & Stille (Horror), hohles Hallen-Echo + gedämpfte unverständliche Durchsagen + schwach verzerrte Fahrstuhlmusik (Liminal/Dreamcore), Regen & fernes Windspiel (Seltsam Angenehm), Totenstille vor Sprints, dumpfer Herzschlag beim Panik-Hämmern.
- Kein billiges Dauer-Geschrei: Stille und subtile Geräusche tragen die Spannung.

---

## 6. Produktionsplan
1. **Phase 1 — Vertikaler Prototyp (erst testen, bevor Masse produziert wird):**
   - Fertiger Hochformat-Fahrstuhl (Türen, Anzeige, Knopf mit Verzögerung & 10–15x Hämmern, seitlicher Wisch zum Sicherungskasten).
   - 3-Zustands-Traumsystem (Vertraut/Skurril, Beklemmend/Angenehm, Liminal/Dreamcore) + Endlos-Fahrt-Übergang + kurze Skala zwischen Fahrten.
   - Fotorealistische 9:16-Szenen (und nahtlose Video-Clip-Vorbereitung für echte 8-Sekunden-Clips).
   - Als APK direkt auf Petes Samsung Galaxy S26 Ultra testen.
2. **Phase 2 — Ausbau:**
   - Eigenes Konto auf `theresanaiforthat.com` für 30–50+ einheitliche fotorealistische 8-Sekunden-Clips über alle Tiefen & Traum-Zustände, Fahrstuhl-Mutationen, Spiegel-Effekte, seltene Ereignisse und Sound-Feinschliff.

---

## 7. Harte Korrektur-Regeln (Pete, 2026-12-18 — zwingend ab v0.2!)

1. **NULL künstliche UI, NULL Text-Tipps, NULL eingefügte Buttons:**
   - Alle drübergelegten HTML-Buttons (runder `ZU`-Knopf), schwebende Schilder (`SICHERUNG >`) und erklärende Textzeilen am unteren Bildrand fliegen komplett raus.
   - Alles, was man antippt, ist **echter, fotografierter Bestandteil der Fahrstuhl-Kabine**: der reale Tür-Schließen-Knopf und die echten Etagen-Nummern direkt auf der Metall-Bedienleiste rechts neben der Tür.
2. **Echte Kabinen-Wände per Links-/Rechts-Wisch:**
   - **Mitte:** Blick durch die Fahrstuhltür in den Flur.
   - **Wisch zur einen Seite:** Echte Kabinenwand mit einer **Etagen-Karte / Verästelungs-Tafel**, die **nach unten in Verästelungen** weggeht (wie ein unterirdischer Stammbaum/Abstieg, der still zeigt, in welche Tiefen und Zweige man geraten ist).
   - **Wisch zur anderen Seite:** Echte Kabinenwand mit einem **Notfall-Kasten / Hebel** (genaue Funktion wird noch sauber und stimmig ausgearbeitet).
3. **Pure Entscheidung & Psychologie statt „Game-Kram“:**
   - Man kann im Spiel bewusst fast nichts tun außer **wahrnehmen und sich entscheiden**.
   - **Psychologie tief einfließen lassen** (tiefenpsychologische Traumlogik, unbewusste Muster, Symbole, Wiederholungen, veränderte Wahrnehmung je nach eigenem Verhalten, kein Erklären, kein Händchenhalten).

---

## 8. Psychoakustik & Produktions-Mix (Pete, 2026-12-18)

- **60 % des Erlebnisses entsteht über das Hören:**
  - Kopfhörer-Hinweis am Start (damit Tiefbass und Stereo-/Rückraum-Geräusche voll wirken).
  - Tiefbass-Grunddruck (25–50 Hz) + leichte Frequenz-Schwebungen (z. B. 50 / 51,5 Hz), endloser Abwärts-Ton (Shepard-Effekt) beim Hinunterfahren, schleichende Verstimmung von *Bing*, Brummen und Hall über tiefere Etagen und Fahrten.
  - Harter Raum-Kontrast zwischen **Tür zu** (trockener, enger Metallkasten) und **Tür auf** (voller Flur-Hall, Tropfen, Liminal-Echo, gedämpfte Durchsagen, verzerrte Fahrstuhlmusik oder Regen/Windspiel).
  - **Totenstille** als Schockmoment kurz vor Gefahren.
  - Echte organische Aufnahmen / Sound-Effekte (ElevenLabs / CC0-Film-Samples) statt billiger Synthesizer, im Spiel live per Frequenz/Hall/Verstimmung moduliert.
- **Smarter Bild-/Video-Mix (fotorealistisch ohne Kosten-/Größen-Explosion):**
  - Echte 8-Sekunden-KI-Videos gezielt für bewegungsstarke Gänsehaut-Momente (Sprints, Gehen bis an die Tür).
  - Foto-Flure + freigestellte 2D-Foto-Figuren mit subtiler Bewegung (Atmen, Kopfneigung, passender Bodenschatten & Farblook) für ruhige/hintere Szenen.
  - 3–4 Einzelbilder im Blackout-Schnitt für Bewegung im Dunkeln.
  - Wiederverwendbare Flur-Mutationen (anderes Licht, Nebel, Sound, Details) statt alles komplett neu zu bauen.

---

## 9. Tiefe Traum-Mechaniken (Recherche-Erkenntnisse für Endlos-Wiederspielwert, 2026-12-19)

1. **4-Schichten-Transformationszyklus (Welt-Häute):**
   - Alle paar Fahrten/Tiefen mischen sich neue visuelle „Häute“ unter bekannte Flure und die Kabine: Normal → Schrift/Symbole an den Wänden (japanische Traum-Fragmente) → Tiefrot/Verzerrt → Surreal-Grell/Liminal. So wirken selbst wiederkehrende Orte endlos fremd.
2. **Kombinatorische Klang-Bänke:**
   - Jeder Flur mischt Grund-Brummen, Hall, Frequenz-Schwebungen und Hintergrund-Geräusche immer wieder neu, sodass derselbe Ort beim zweiten Besuch völlig anders klingt.
3. **Seltene versteckte surreale Video-Clips („Traum-Blitze“):**
   - Werden durch seltene Auslöser gezündet (z. B. langes Starren in den Spiegel, ruhiges Ausharren vor einer stillen Gestalt ohne Knopf-Druck, oder das Erreichen bestimmter Zweige auf der U-Bahn-Karte) — spielen völlig unerklärt kurze, surreale Clips ab (wie unerwartete „unspielbare Zwischen-Etagen“).
4. **Seltene lautlose „Gedächtnis-Gestalt“:**
   - Taucht selten auf bestimmten Fahrten auf, bewegt sich schnurgerade auf den Lift zu, löst beim Kontakt einen hellen Blitz aus, löscht alte Markierungen auf der U-Bahn-Karte und kippt die Traum-Koordinaten extrem — wodurch geheime, extrem seltene Ereignisse überhaupt erst erreichbar werden.
5. **Unbewusste Rückblenden (Flashbacks):**
   - Nach vielen Fahrten blitzen im Fahrstuhl sekundenkurze, farbig getönte Erinnerungs-Fetzen früherer Begegnungen (mit fremdem Sound) auf — wie echte Traumerinnerungen.
6. **Komplett endlos (kein Game Over):**
   - Jeder Absturz oder jede Begegnung ist niemals das Ende, sondern nur der Sprung in die nächste Fahrt (`Fahrt 01`, `02`, …, `100+`), bei der die U-Bahn-Karte alte Spuren langsam verblassen lässt und neue Zweige öffnet.
