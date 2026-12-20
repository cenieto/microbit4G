namespace microbit4G {
    let started = false
    let connected = false
    let errorMessage = ""

    /**
     * Start the serial link to the SIM7600 and wait until it answers AT commands.
     * The module needs about 20 seconds to boot after power-on.
     * After this, the micro:bit serial no longer goes to USB.
     * @param tx micro:bit pin wired to the modem RX (receive) pin
     * @param rx micro:bit pin wired to the modem TX (transmit) pin
     */
    //% block="start SIM7600 with TX %tx RX %rx"
    //% tx.defl=SerialPin.P0 rx.defl=SerialPin.P1
    //% group="Modem" weight=100
    export function start(tx: SerialPin, rx: SerialPin): void {
        serial.setRxBufferSize(254)
        serial.redirect(tx, rx, BaudRate.BaudRate115200)
        started = false
        connected = false
        for (let i = 0; i < 30; i++) {
            if (isOk(sendAT("AT", 1000))) {
                started = true
                break
            }
        }
        if (!started) {
            fail("no answer from modem")
            return
        }
        sendAT("ATE0") // no echo: replies contain only the answer
        errorMessage = ""
    }

    /**
     * Wait for the SIM card and the mobile network, then open the data connection.
     * @param apn access point name of the SIM operator; leave empty to use the SIM default
     */
    //% block="connect to 4G with APN %apn"
    //% apn.defl=""
    //% group="Modem" weight=90
    export function connect(apn: string): void {
        connected = false
        if (!started) {
            fail("modem not started")
            return
        }
        if (sendAT("AT+CPIN?", 5000).indexOf("READY") < 0) {
            fail("SIM not ready")
            return
        }
        if (apn.length > 0 && !isOk(sendAT("AT+CGDCONT=1,\"IP\",\"" + apn + "\""))) {
            fail("APN rejected")
            return
        }
        if (!waitForNetwork(60000)) {
            fail("no mobile network")
            return
        }
        if (!isOk(sendAT("AT+CGACT=1,1", 15000))) {
            fail("data connection failed")
            return
        }
        connected = true
        errorMessage = ""
    }

    /**
     * True when the modem is registered and the data connection is open.
     */
    //% block="4G connected"
    //% group="Status" weight=100
    export function isConnected(): boolean {
        return connected
    }

    /**
     * Mobile signal quality: 0 (none) to 31 (excellent), 99 if unknown.
     */
    //% block="signal quality"
    //% group="Status" weight=90
    export function signalQuality(): number {
        const value = numberAfter(sendAT("AT+CSQ"), "+CSQ:")
        return value < 0 ? 99 : value
    }

    /**
     * Description of the last failure, empty when the last operation succeeded.
     */
    //% block="last error"
    //% group="Status" weight=70
    export function lastError(): string {
        return errorMessage
    }

    /**
     * Send an AT command and return the full reply. It waits until the reply ends with
     * OK or ERROR, or the timeout passes.
     */
    //% block="send AT command %command||timeout %timeoutMs ms"
    //% timeoutMs.defl=2000
    //% advanced=true
    export function sendAT(command: string, timeoutMs: number = 2000): string {
        serial.readString() // discard anything left from earlier replies
        serial.writeString(command + "\r\n")
        return waitFor("OK", timeoutMs)
    }

    /**
     * Read the serial port until a full line containing `expected`, or ERROR, arrives,
     * or the timeout passes. Returns everything read.
     */
    export function waitFor(expected: string, timeoutMs: number): string {
        let reply = ""
        const deadline = control.millis() + timeoutMs
        while (control.millis() < deadline) {
            reply += serial.readString()
            if (hasLine(reply, expected) || hasLine(reply, "ERROR")) {
                break
            }
            basic.pause(10)
        }
        return reply
    }

    export function isOk(reply: string): boolean {
        return hasLine(reply, "OK") && reply.indexOf("ERROR") < 0
    }

    export function fail(message: string): void {
        errorMessage = message
    }

    /**
     * The integer right after `marker` in `text` (spaces skipped), or -1.
     */
    export function numberAfter(text: string, marker: string): number {
        const index = text.indexOf(marker)
        if (index < 0) {
            return -1
        }
        return numberAt(text, index + marker.length)
    }

    /**
     * The integer starting at `index` in `text` (spaces and line breaks skipped), or -1.
     */
    export function numberAt(text: string, index: number): number {
        while (index < text.length && " \r\n".indexOf(text.charAt(index)) >= 0) {
            index++
        }
        let digits = ""
        while (index < text.length && "0123456789".indexOf(text.charAt(index)) >= 0) {
            digits += text.charAt(index)
            index++
        }
        return digits.length > 0 ? parseInt(digits) : -1
    }

    function hasLine(text: string, expected: string): boolean {
        const index = text.indexOf(expected)
        return index >= 0 && text.indexOf("\n", index) >= 0
    }

    // Registered on the home network (1) or roaming (5), on LTE (CEREG) or 2G/3G (CGREG).
    function waitForNetwork(timeoutMs: number): boolean {
        const deadline = control.millis() + timeoutMs
        while (control.millis() < deadline) {
            if (isRegistered(sendAT("AT+CEREG?"), "+CEREG:")
                || isRegistered(sendAT("AT+CGREG?"), "+CGREG:")) {
                return true
            }
            basic.pause(2000)
        }
        return false
    }

    // Reply format: +CEREG: <n>,<stat>
    function isRegistered(reply: string, marker: string): boolean {
        const index = reply.indexOf(marker)
        if (index < 0) {
            return false
        }
        const comma = reply.indexOf(",", index)
        if (comma < 0) {
            return false
        }
        const stat = numberAt(reply, comma + 1)
        return stat == 1 || stat == 5
    }
}
