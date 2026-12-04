/**
 * Grove Ear-clip Heart Rate Sensor (Seeed Studio) für den Calliope mini.
 * Der Sensor liefert pro Herzschlag einen kurzen High-Puls am Signalpin.
 */
//% color=#D83B3B weight=80 icon="" block="Herzfrequenz"
namespace groveHeartRate {
    // Anzahl der Pulsabstände für die Mittelwertbildung
    const maxSamples = 5
    // Ab so vielen Abständen wird ein Wert ausgegeben
    const minSamples = 3
    // 250 ms = 240 bpm: kürzere Abstände sind Störungen
    const minPulseInterval = 250
    // 2000 ms = 30 bpm: längere Abstände bedeuten Signalverlust
    const maxPulseInterval = 2000

    let activePin: DigitalPin
    let registeredPins: DigitalPin[] = []
    let intervals: number[] = []
    let lastPulse = 0
    let hasLastPulse = false
    let currentBpm = 0
    let beatHandler: () => void

    function resetMeasurement(): void {
        intervals = []
        hasLastPulse = false
        currentBpm = 0
    }

    /**
     * Getrimmter Mittelwert: kleinster und größter Abstand werden verworfen,
     * damit ein verpasster oder doppelt erkannter Schlag den Wert nicht verfälscht.
     */
    function computeBpm(): number {
        const sorted = intervals.slice(0)
        sorted.sort((a, b) => a - b)
        let total = 0
        for (let i = 1; i < sorted.length - 1; i++) {
            total += sorted[i]
        }
        return Math.round(60000 * (sorted.length - 2) / total)
    }

    function handlePulse(): void {
        const now = control.millis()

        if (!hasLastPulse || now - lastPulse > maxPulseInterval) {
            // Erster Puls oder Signal war unterbrochen: Messung neu beginnen
            resetMeasurement()
            lastPulse = now
            hasLastPulse = true
            return
        }

        const interval = now - lastPulse
        // Störspitzen ignorieren, ohne den Zeitpunkt des letzten echten Schlags zu verlieren
        if (interval < minPulseInterval) return

        lastPulse = now
        intervals.push(interval)
        if (intervals.length > maxSamples) intervals.shift()

        if (intervals.length >= minSamples) {
            currentBpm = computeBpm()
        }

        // Eigener Fiber, damit ein pause() im Handler die Pulsmessung nicht blockiert
        if (beatHandler) control.runInParallel(beatHandler)
    }

    function signalLost(): boolean {
        return !hasLastPulse || control.millis() - lastPulse > maxPulseInterval
    }

    /**
     * Startet die Messung am angegebenen Pin. Einmal beim Start aufrufen.
     * Der Wert ist 0, bis genügend Herzschläge erkannt wurden.
     * @param pin Pin, an dem die Signalleitung des Sensors angeschlossen ist, eg: DigitalPin.C16
     */
    //% blockId=grove_heart_rate_start
    //% block="Herzfrequenzsensor an Pin $pin starten"
    //% pin.defl=DigitalPin.C16
    //% pin.fieldEditor="gridpicker" pin.fieldOptions.columns=4
    //% weight=100
    export function start(pin: DigitalPin): void {
        activePin = pin
        resetMeasurement()

        if (registeredPins.indexOf(pin) < 0) {
            registeredPins.push(pin)
            // PulseValue.Low löst am Ende eines Low-Pulses aus, also an der
            // steigenden Flanke – genau dann, wenn der Sensor einen Schlag meldet.
            pins.onPulsed(pin, PulseValue.Low, function () {
                if (activePin == pin) handlePulse()
            })
        }
    }

    /**
     * Aktuelle Herzfrequenz in Schlägen pro Minute.
     * Liefert 0, solange noch kein gültiger Wert vorliegt oder das Signal fehlt.
     */
    //% blockId=grove_heart_rate_bpm
    //% block="Herzfrequenz (bpm)"
    //% weight=90
    export function bpm(): number {
        if (signalLost()) return 0
        return currentBpm
    }

    /**
     * Wahr, wenn ein gültiger Herzfrequenzwert vorliegt.
     */
    //% blockId=grove_heart_rate_has_signal
    //% block="Herzfrequenz erkannt"
    //% weight=80
    export function hasSignal(): boolean {
        return bpm() > 0
    }

    /**
     * Führt Code bei jedem erkannten Herzschlag aus, z. B. um ein Herz anzuzeigen.
     */
    //% blockId=grove_heart_rate_on_beat
    //% block="wenn Herzschlag erkannt"
    //% weight=70
    export function onBeat(handler: () => void): void {
        beatHandler = handler
    }
}
