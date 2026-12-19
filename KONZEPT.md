# YOMI v5.0 — Komplettes Spiel- & Technik-Konzept

## Vision
Fotorealistisches, endloses japanisches Psycho-Horror-Fahrstuhlspiel im 9:16-Hochformat. Kein Game Over, kein künstliches Tutorial-UI, keine KI-Fantasiezeichen. Jede Bedienhandlung findet an realen Bauteilen einer alten japanischen Edelstahl-Fahrstuhlkabine statt.

## Gezielt steuerbares 4-Richtungen- & 4-Enden-System
Der Spieler steuert das Spiel bewusst über **3 echte Eingaben** — ohne Text-Erklärung, allein durch Beobachtung, Bedienfeld-Wahl und die leuchtende japanische Schacht-Karte links:
1. **Etagen-Knöpfe rechts (`1F`, `B1`, `B2`, `B4`, `B5`, `B10`):** Jeder Knopf verschiebt den Traum-Vektor nachvollziehbar (oben = Ruhe/Dreamcore, Mitte = Parallel/Spiegel, tief = Abgrund/Horror) und bedient optional die geheime japanische Isekai-Sequenz.
2. **Tür-Steuerung (`開` / `閉`):** Menschen retten (Tür offen lassen / rechtzeitig schließen), Bedrohungen aussperren (`閉` schnell drücken) oder ruhig im *Ma* (Stille) verweilen.
3. **Wischen (Links / Mitte / Rechts):**
   - **Links:** Hinterleuchtete japanische Schacht-Systemtafel (`地下昇降路系統図`) mit 4 Schächten, Live-Fahrtspur und 4 Ziel-Knoten, deren Ziel-Indikatoren sichtbar stärker glühen, je gezielter man auf sie zusteuert.
   - **Mitte:** Blick durch die Fahrstuhltür in 20 echte 480p-Bewegtbild-Welten + authentisches Edelstahl-Bedienfeld rechts.
   - **Rechts:** Verkratzter Spiegel (subtile Präsenz/Atem-Kanji) + fotorealistischer roter **Notfall-Hebel (`非常用 · 非常復帰`)** = **Kompletter Full Reset** (Hebel klappt mechanisch runter, Strom-Aus, kompletter Neustart bei Null).

### Die 4 gezielt erreichbaren Enden / Ziele
1. **黄泉・深淵 (Abgrund-Ende — Schacht B·深):**
   - *Steuerung:* Tiefe Knöpfe (`B5` / `B10`) drücken + in der Dunkelheit konfrontieren/aussperren (Downer-Achse maximieren).
   - *Auflösung:* Tiefstes rotes Abgrund-Finale mit schwerem Tiefbass, danach nahtloser endloser Weiterlauf oder Reset.
2. **境界・白昼夢 (Liminal-Dreamcore-Ende — Ausbruch nach oben `▲ 1F → ▲ 2F → ▲ ∞`):**
   - *Steuerung (schwer erreichbar):* Ruhig bleiben (kein panisches Knöpfehämmern), friedliche Gestalten retten + wiederholt obere Knöpfe (`1F` / `B1`) wählen → öffnet den versteckten oberen Schacht bis zum sonnendurchfluteten Wolken-Pavillon (`▲ ∞`).
3. **鏡界・横移動 (Surreale Parallelwelt — Schacht C·鏡):**
   - *Steuerung:* Mittlere/gespiegelte Knöpfe (`B2` / `B4`) + friedliche/seltsame Gäste einlassen → löst surreale Seitwärtsfahrten (`◀` / `▶`) aus und führt tief in die seltsam-angenehme Zwischenwelt.
4. **帰還・現世 (Geheimes Rückkehr-Ende — Schacht D·帰):**
   - *Steuerung (Isekai-Elevator-Ritual):* Die alte japanische Sequenz **`B4 → B2 → B10 → B5 → 1F`** drücken (subtil als Wartungs-Stempel `手順: 4-2-10-5-1` auf der linken Metall-Schachttafel vermerkt), ohne dass eine feindliche Gestalt eindringt → Aufzug bricht aus dem Zyklus aus und kehrt ans Tageslicht zurück.

## Wasserdichte Ebenen-Architektur (100 % frei von Tür-/Panel-Überlappung)
- `#wall-front` nutzt `transform-style: flat` & `isolation: isolate` (kein Android-WebView-3D-Compositing-Bug!).
- `#door-opening` (`z-index: 2`, `overflow: hidden`, `clip-path: inset(0)`) ist strikt auf die lichte Türöffnung begrenzt (`left: 15.5%`, `width: 60.5%` — rechter Rand `76%`, meilenweit weg vom Bedienfeld!).
- `#cabin-frame` (`z-index: 10`) rahmt die Öffnung fotorealistisch ein.
- `#control-panel` (`z-index: 20`) ist ein eigenständiges, fotorealistisches japanisches Edelstahl-Bedienfeld auf dem rechten Pfosten (`left: 79.5%`, `width: 18.5%`) mit echten hinterleuchteten Metall-Tasten (`1F`, `B1`, `B2`, `B4`, `B5`, `B10`, `開`, `閉`).
