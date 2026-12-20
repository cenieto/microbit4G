// Usage example; compiled by `./stack pxt` but not shipped to users.
// Every 20 seconds, send the temperature and light level to a ThingSpeak channel.
microbit4G.start(SerialPin.P0, SerialPin.P1)
microbit4G.connect("")
if (microbit4G.isConnected()) {
    basic.showIcon(IconNames.Yes)
} else {
    basic.showString(microbit4G.lastError())
}

basic.forever(function () {
    microbit4G.sendToThingSpeak("YOUR_WRITE_API_KEY", input.temperature(), input.lightLevel())
    if (microbit4G.lastSendSucceeded()) {
        basic.showIcon(IconNames.Heart)
    } else {
        basic.showIcon(IconNames.No)
    }
    basic.pause(20000)
})
