# Grove-Ohrclip-Herzfrequenzsensor für Calliope mini

Diese MakeCode-Erweiterung liest die digitalen Pulse des [Grove Ear-clip Heart Rate Sensor](https://wiki.seeedstudio.com/Grove-Ear-clip_Heart_Rate_Sensor/).

## Anschluss

Schließe den Sensor an einen Grove-kompatiblen Adapter für den Calliope mini V3 an. Verbinde die Signalleitung mit einem vom Adapter unterstützten digitalen Pin und wähle denselben Pin im MakeCode-Block aus. Versorge den Sensor mit **3,3 V**, damit das Signal innerhalb des zulässigen Spannungsbereichs der Calliope-GPIO-Pins bleibt. Ein 5-V-Signal darf nicht direkt mit einem Calliope-Pin verbunden werden.

## Verwendung

1. Füge dieses Paket zu einem MakeCode-Projekt für den Calliope mini hinzu.
2. Verwende beim Start den Block **Herzfrequenzsensor an Pin C16 starten** (Standard; oder den Pin, an dem die Signalleitung angeschlossen ist).
3. Lies in einer Dauerschleife den Block **Herzfrequenz (bpm)** aus und zeige den Wert zum Beispiel auf dem Display an.

| Block | Funktion |
|---|---|
| Herzfrequenzsensor an Pin … starten | Startet die Messung (einmal beim Start) |
| Herzfrequenz (bpm) | Aktueller Puls, `0` ohne gültiges Signal |
| Herzfrequenz erkannt | Wahr, sobald ein gültiger Wert vorliegt |
| wenn Herzschlag erkannt | Wird bei jedem Herzschlag ausgeführt |

## Messverfahren

- Ausgewertet wird die steigende Flanke des Sensorsignals.
- Ab drei gültigen Pulsabständen (ca. 3 Sekunden) wird ein Wert ausgegeben. Danach werden die letzten fünf Abstände verwendet.
- Größter und kleinster Abstand werden verworfen (getrimmter Mittelwert). So verfälscht ein verpasster oder doppelt erkannter Schlag den Wert kaum.
- Abstände unter 250 ms (über 240 bpm) werden als Störsignale ignoriert.
- Kommt länger als 2 Sekunden kein Puls (unter 30 bpm, z. B. Ohrclip abgenommen), liefert der BPM-Block `0` und die Messung beginnt neu.

## Beispiel

```blocks
groveHeartRate.start(DigitalPin.C16)
groveHeartRate.onBeat(function () {
    basic.setLedColor(0xff0000)
    basic.pause(100)
    basic.turnRgbLedOff()
})
basic.forever(function () {
    if (groveHeartRate.hasSignal()) {
        basic.showNumber(groveHeartRate.bpm())
    } else {
        basic.showIcon(IconNames.SmallHeart)
    }
})
```
