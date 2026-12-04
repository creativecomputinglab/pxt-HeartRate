//% color=#D83B3B weight=80
namespace groveHeartRate {
    const sampleCount = 5
    const minPulseInterval = 250
    const maxPulseInterval = 2000

    let activePin: DigitalPin
    let registeredPins: DigitalPin[] = []
    let pulseIntervals: number[] = []
    let pulseIntervalIndex = 0
    let lastPulse = 0
    let hasLastPulse = false
    let currentBpm = 0

    function resetMeasurement(): void {
        pulseIntervals = []
        pulseIntervalIndex = 0
        lastPulse = 0
        hasLastPulse = false
        currentBpm = 0
    }

    function handlePulse(): void {
        const now = control.millis()
        if (!hasLastPulse) {
            lastPulse = now
            hasLastPulse = true
            return
        }

        const interval = now - lastPulse
        if (interval > maxPulseInterval) {
            resetMeasurement()
            lastPulse = now
            hasLastPulse = true
            return
        }

        // Ignore noise spikes without losing the timing of the last valid beat.
        if (interval < minPulseInterval) return

        lastPulse = now
        if (pulseIntervals.length < sampleCount) {
            pulseIntervals.push(interval)
        } else {
            pulseIntervals[pulseIntervalIndex] = interval
            pulseIntervalIndex = (pulseIntervalIndex + 1) % sampleCount
        }

        if (pulseIntervals.length == sampleCount) {
            let totalInterval = 0
            for (let i = 0; i < pulseIntervals.length; i++) {
                totalInterval += pulseIntervals[i]
            }
            currentBpm = Math.round(60000 * sampleCount / totalInterval)
        }
    }

    /**
     * Start measuring heart rate from a Grove sensor connected to a digital pin.
     * Call once at startup. The reading is 0 until enough beats have been detected.
     */
    //% blockId=grove_heart_rate_start
    //% block="Grove-Herzfrequenzsensor an Pin %pin starten"
    //% weight=100
    export function start(pin: DigitalPin): void {
        activePin = pin
        resetMeasurement()

        if (registeredPins.indexOf(pin) < 0) {
            registeredPins.push(pin)
            pins.onPulsed(pin, PulseValue.High, function () {
                if (activePin == pin) handlePulse()
            })
        }
    }

    /**
     * Get the latest heart rate in beats per minute, or 0 before a reading is ready.
     */
    //% blockId=grove_heart_rate_bpm
    //% block="Herzfrequenz (bpm)"
    //% weight=90
    //% blockGap=8
    export function bpm(): number {
        return currentBpm
    }
}
