groveHeartRate.start(DigitalPin.P0)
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
