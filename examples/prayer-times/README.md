# Gebetszeiten für Xiaomi Smart Band 10

Erste Vela-JS-App für das **Islamische Kulturcenter Halle (Saale), Am Meeresbrunnen 3**. Sie zeigt die fünf täglichen Gebetszeiten und einen sekündlichen Countdown zum nächsten Adhan. Eigenständige, inoffizielle App; kein Zifferblatt und keine offizielle MAWAQIT-App.

## Funktionsumfang

- Oberfläche für das 212 × 520 Pixel große Band-10-Display, mit dunklem Hintergrund und hervorgehobenem nächsten Gebet.
- Fajr, Dhuhr, Asr, Maghrib und Isha; Sonnenaufgang separat.
- Ab Gebetsbeginn eine Minute lang „Jetzt ist Gebetszeit“, anschließend Countdown zum folgenden Gebet.
- Nach Isha Countdown zum tatsächlichen Fajr des Folgetags.
- Offline-Kalender, Abrufdatum und Datenquelle in der Infoansicht.
- Sommer-/Winterzeit wird beim Import für jede Uhrzeit in `Europe/Berlin` berücksichtigt. Der Countdown verwendet absolute Zeitstempel; die Geräteuhr muss richtig eingestellt sein.
- Aktualisierung nur bei sichtbarer Seite. Beim Wiederöffnen wird die Restzeit aus der aktuellen Uhrzeit neu berechnet.
- Bei fehlenden oder abgelaufenen Daten erscheint „Kalender erneuern“. Es werden keine Zeiten geschätzt oder über das Jahresende wiederholt.

Der Offline-Kalender reicht vom **17. Oktober 2026 bis 31. Dezember 2027**. Alle 365 Tage des Jahres 2027 stammen aus dem [MAWAQIT-Jahresplan mit Iqama](https://mawaqit.net/de/calendar/26c5601b-7e59-42bd-a19a-2281ec9ccba7.pdf?year=2027&iqama=1), abgerufen am 31. Dezember 2026. Beim doppelten Eintrag für den 1. März gilt die Märzseite (Fajr 05:25 Uhr). Nach dem letzten Isha im Dezember 2027 fehlt der folgende Fajr. Nachträgliche Änderungen der Moschee werden erst durch einen neuen Import übernommen.

Der Countdown bezieht sich auf **Adhan**, nicht auf Iqama. Die beiden Freitagsgebete stehen separat in der Infoansicht; sie ersetzen Dhuhr im Countdown nicht. Keine Hintergrundalarme, Vibrationen oder automatische Synchronisierung mit Android in dieser Version.

## Bauen und testen

Node.js 20 oder neuer:

```sh
cd examples/prayer-times
npm install
npm test
npm run build
```

Ausgabe: `dist/de.halle.gebetszeiten.debug.0.2.2.rpk`.

`npm run build` erzeugt vorher aus `data/calendar.json` die kompakten Dateien `src/common/calendar-rows.js` und `src/common/calendar-info.js`. Das ganze Jahr liegt damit offline im Paket; die App wandelt auf dem Band immer nur heute und morgen in Gebetszeiten um und wechselt um Mitternacht selbst weiter. Tägliches Neuinstallieren ist nicht nötig. Grund: Version 0.2.1 enthielt den ausgeschriebenen Kalender bis Ende 2027 in jeder Seite (Startseite 267 KB) und zeigte beim Öffnen auf dem Band nur einen schwarzen Bildschirm. Ob die kompakte Version 0.2.2 das behebt, ist noch am Band zu prüfen.

## Experimentelle Seitenkachel mit Notify

Version 0.2.0 enthält zusätzlich eine Widget-Komponente (`src/widgets/next/index.ux`). Im `router.widgets`-Abschnitt des Manifests ist sie als Standardkarte registriert. Sie zeigt denselben Offline-Kalender und Countdown wie die App. Das lokale Vela-Build-Werkzeug legt ihre kompilierte Datei im `.rpk` ab.

**Die Registrierung als seitlich erreichbare Kachel auf dem Smart Band 10 ist nicht bestätigt.** Ein erfolgreich installiertes `.rpk` beweist nur, dass die App installiert wurde. Die Kachel erscheint erst, wenn die Firmware diese Art von Karten in ihre Auswahlliste übernimmt. [Notify erklärt](https://www.mibandnotify.com/features/device-customization.php), dass Kachel- und Menüfunktionen vom jeweiligen Gerät und dessen Firmware abhängen.

Für den Test mit Notify: Die neue `.rpk` in Notify for Xiaomi unter **Gerät → Drittanbieter-App → Hochladen** auswählen. Notify öffnet danach seine Ansicht **Update firmware**, erkennt die Datei als **Valid app file** und installiert sie über **Install**. Danach auf dem Band in der Kachelauswahl nach **„Nächstes Gebet“** schauen.

**Gerätetest am 17. Oktober 2026:** Notify meldete auf einem verbundenen Xiaomi Band 10 mit Firmware 3.2.8 **Update completed**; „Gebetszeiten“ wurde anschließend unter **Drittanbieter-App** geführt. Unter **Band settings → Widget** blieb die Liste bei den vier vorhandenen Systemkacheln. Der Plus-Knopf zeigte vor und nach der Installation **Error: this watch model may not be supported yet**. Der Nutzer prüfte auch die Kachelauswahl direkt am Band: Dort erschienen nur vorinstallierte Kacheln. Die eigene Seitenkachel lässt sich auf dieser Kombination aus Notify und Band-Firmware derzeit nicht hinzufügen. Die Widget-Komponente bleibt als experimenteller Prototyp im Quelltext; ihr Vorhandensein im `.rpk` reicht dafür nicht aus.

In dieser Arbeitskopie werden die bereits vorhandenen Build-Werkzeuge aus `../songbird/node_modules` über einen lokalen, nicht versionierten Symlink verwendet. Ein frischer Checkout installiert sie mit `npm install` selbst.

Die Tests prüfen Countdown-Grenzen, Gebetsbeginn, Sonnenaufgang, Tageswechsel, fehlende Daten, Wiederaufnahme nach Zeitänderung, Sommer-/Winterzeit und die Validierung des Imports. Ein erfolgreicher Build ersetzt keinen Test auf dem Band.

## Auf Android und Band installieren

Mit **Notify for Xiaomi** und einem per ADB verbundenen, entsperrten Android-Handy:

Im Wurzelverzeichnis dieses Repositorys:

```sh
./scripts/deploy-notify.sh --app examples/prayer-times
```

Oder direkt in diesem App-Verzeichnis: `npm run deploy:notify`. Das Skript testet und baut die App, prüft Paketname und Version, überträgt die RPK und drückt nach Notify-Erkennung als **„Valid app file“** automatisch **Install**. Es wartet anschließend auf **„Update completed“**. Mit `--no-build` wird das bestehende Paket verwendet; mit `--no-install` bleibt der Klick manuell. Alle Optionen: [Notify-Installation](../../docs/deployment-notify.md).

Bei einem Update `versionCode` und `versionName` in `src/manifest.json` erhöhen. Der ältere Installationsweg über die interne Mi-Fitness-Ansicht bleibt separat in [Geräteinstallation](../../docs/deployment-real-device.md) dokumentiert; er wurde mit deinem Band 10 nicht getestet.

## Zeiten aktualisieren

Der folgende HTML-Importer setzt eine öffentliche Anzeige mit eingebetteter `confData` voraus. Er ersetzt beim Erfolg den gesamten Kalender. Der Jahresplan 2027 wurde aus dem datierten PDF-Export übernommen.

```sh
cd examples/prayer-times
npm run update-times
npm test
npm run build
```

Anschließend die neue App-Version installieren. Der Import holt einmalig die [öffentliche MAWAQIT-Anzeigeseite der Moschee (ID 12288)](https://mawaqit.net/de/msjd-hlh-zlh-halle-saale-06122-germany) und liest das dort eingebettete JSON. Er übernimmt alle zusammenhängend vorhandenen Kalendertage ab dem Abrufdatum, ohne ein festes Tageslimit. Da die Quelldaten keine Jahreszahl tragen, endet der Import spätestens am 31. Dezember des Abrufjahres. Bei einer Lücke oder einer Abweichung zur Tagesanzeige bricht er ab und behält die vorhandene Datei.

Das ist **keine offizielle API-Anbindung**. Das Seitenformat kann sich ändern. Die MAWAQIT-API ist laut [MAWAQIT-Hilfe](https://help.mawaqit.net/en/articles/11991838-can-i-use-your-api) privat. Für eine langfristige automatische Versorgung sollte eine abgestimmte Datenquelle der Moschee bzw. von MAWAQIT verwendet werden.

Alternativ eine bereits gespeicherte HTML-Seite importieren; der Zeitstempel muss der tatsächliche Abrufzeitpunkt sein:

```sh
node tools/import-mawaqit.mjs \
  --file /tmp/halle-mawaqit.html \
  --fetched-at 2026-10-16T17:46:12.231Z
```

Der Import wertet keinen JavaScript-Code aus der Seite aus. Er schreibt nur den benötigten Kalender, Herkunft, Abrufdatum und Freitagsgebetszeiten in `data/calendar.json` und erzeugt daraus die kompakten Dateien der App.

## Emulator und nächste Ausbaustufe

Wenn ein passender Vela-Emulator läuft:

```sh
./scripts/emu-deploy.sh --project examples/prayer-times
```

Für die Darstellung Band 10 mit 212 × 520 Pixeln wählen. Prüfen: Countdown und Lesbarkeit, alle fünf Zeilen, Infoansicht mit Scrollen und Zurücknavigation, Schließen/Wiederöffnen sowie Ablauf des Kalenders.

Das Band 10 unterstützt laut [Xiaomi-Dokumentation](https://iot.mi.com/vela/quickapp/en/features/network/fetch.html) `system.fetch` nicht. Eine spätere automatische Synchronisierung braucht daher eine Android-Gegenstelle. Xiaomi dokumentiert dafür [Interconnect](https://iot.mi.com/vela/quickapp/en/features/network/interconnect.html); SDK-Zugang, Kopplung und Übertragung müssen separat auf dem tatsächlichen Gerät geprüft und implementiert werden. Diese App behauptet keine bereits funktionierende Telefon-Synchronisierung.

[Display- und Skalierungsdokumentation](https://iot.mi.com/vela/quickapp/en/guide/multi-screens/): `designWidth: 212` verwendet die native Pixelbreite als Entwurfsbreite.
