namespace microbit4G {
    let httpStatus = 0
    let entryId = 0
    let secure = true

    /**
     * Send to ThingSpeak over HTTPS (encrypted, the default) or plain HTTP.
     * The modem does the encryption; it does not check the server certificate.
     */
    //% block="ThingSpeak use HTTPS %on"
    //% on.shadow="toggleOnOff" on.defl=true
    //% advanced=true
    export function useHttps(on: boolean): void {
        secure = on
    }

    /**
     * Write values to a ThingSpeak channel. Fields left out are not changed.
     * A free ThingSpeak account accepts one update every 15 seconds.
     * @param apiKey write API key of the channel
     */
    //% block="send to ThingSpeak|write API key %apiKey|field1 %field1||field2 %field2|field3 %field3|field4 %field4|field5 %field5|field6 %field6|field7 %field7|field8 %field8"
    //% apiKey.defl="YOUR_WRITE_API_KEY"
    //% expandableArgumentMode="enabled"
    //% group="ThingSpeak" weight=100
    export function sendToThingSpeak(apiKey: string, field1: number,
        field2?: number, field3?: number, field4?: number,
        field5?: number, field6?: number, field7?: number, field8?: number): void {
        const values = [field1, field2, field3, field4, field5, field6, field7, field8]
        let url = (secure ? "https" : "http") + "://api.thingspeak.com/update?api_key=" + apiKey
        for (let i = 0; i < values.length; i++) {
            if (values[i] !== undefined && values[i] !== null) {
                url += "&field" + (i + 1) + "=" + values[i]
            }
        }
        httpGet(url)
        if (httpStatus == 200 && entryId == 0) {
            fail("ThingSpeak rejected the update (too frequent?)")
        }
    }

    /**
     * True when ThingSpeak stored the last update.
     */
    //% block="last ThingSpeak update succeeded"
    //% group="ThingSpeak" weight=90
    export function lastSendSucceeded(): boolean {
        return httpStatus == 200 && entryId > 0
    }

    /**
     * HTTP status of the last request: 200 when the server answered, 0 when no answer,
     * 7xx for a modem error (715: HTTPS handshake failed).
     */
    //% block="last HTTP status"
    //% group="Status" weight=80
    export function lastHttpStatus(): number {
        return httpStatus
    }

    /**
     * GET `url` (http:// or https://) with the SIM7600 HTTP client. Sets the HTTP status and, from the response
     * body, the ThingSpeak entry id (0 when the update was rejected).
     */
    export function httpGet(url: string): void {
        httpStatus = 0
        entryId = 0
        fail("")
        if (!isConnected()) {
            fail("not connected")
            return
        }
        sendAT("AT+HTTPTERM") // close a session left open by an earlier failure
        if (!isOk(sendAT("AT+HTTPINIT", 5000))) {
            fail("HTTP start failed")
            return
        }
        if (!isOk(sendAT("AT+HTTPPARA=\"URL\",\"" + url + "\""))) {
            fail("bad URL")
            sendAT("AT+HTTPTERM")
            return
        }
        // Replies OK at once, then +HTTPACTION: <method>,<status>,<length> when the server answers.
        serial.readString()
        serial.writeString("AT+HTTPACTION=0\r\n")
        const action = waitFor("+HTTPACTION:", 60000)
        httpStatus = numberAfter(action, "+HTTPACTION: 0,")
        if (httpStatus < 0) {
            httpStatus = 0
            fail("no answer from server")
            sendAT("AT+HTTPTERM")
            return
        }
        const length = numberAfter(action, "+HTTPACTION: 0," + httpStatus + ",")
        if (length > 0) {
            // Reply: +HTTPREAD: DATA,<length> <line break> <body> ... +HTTPREAD: 0
            const read = sendReadBody(length)
            const data = read.indexOf("+HTTPREAD: DATA,")
            if (data >= 0) {
                const body = read.indexOf("\n", data)
                if (body >= 0) {
                    entryId = Math.max(numberAt(read, body + 1), 0)
                }
            }
        }
        sendAT("AT+HTTPTERM")
        if (httpStatus != 200) {
            fail("HTTP status " + httpStatus)
        }
    }

    function sendReadBody(length: number): string {
        serial.readString()
        serial.writeString("AT+HTTPREAD=0," + length + "\r\n")
        return waitFor("+HTTPREAD: 0", 5000)
    }
}
