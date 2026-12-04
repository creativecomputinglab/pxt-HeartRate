# Grove-Ohrclip-Herzfrequenzsensor für Calliope mini

Diese MakeCode-Erweiterung liest die digitalen Pulse des [Grove Ear-clip Heart Rate Sensor](https://wiki.seeedstudio.com/Grove-Ear-clip_Heart_Rate_Sensor/).

## Anschluss

Schließe den Sensor an einen Grove-kompatiblen Adapter für den Calliope mini V3 an. Verbinde die Signalleitung mit einem vom Adapter unterstützten digitalen Pin und wähle denselben Pin im MakeCode-Block aus. Versorge den Sensor mit **3,3 V**, damit das Signal innerhalb des zulässigen Spannungsbereichs der Calliope-GPIO-Pins bleibt. Ein 5-V-Signal darf nicht direkt mit einem Calliope-Pin verbunden werden.

## Verwendung

1. Füge dieses Paket zu einem MakeCode-Projekt für den Calliope mini hinzu.
2. Verwende beim Start den Block **Grove-Herzfrequenzsensor an Pin P0 starten** (oder den Pin, an dem die Signalleitung angeschlossen ist).
3. Lies in einer Dauerschleife den Block **Herzfrequenz (bpm)** aus und zeige den Wert zum Beispiel auf dem Display an.

Der BPM-Block liefert zunächst `0`, bis fünf gültige Pulsabstände gemessen wurden. Danach gibt er einen gleitenden Mittelwert aus und aktualisiert ihn mit jedem Puls. Abstände unter 250 ms werden als Störsignale ignoriert; kommt länger als 2 Sekunden kein Puls, beginnt die Messung erneut.
