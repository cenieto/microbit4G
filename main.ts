/**
 * microbit4G: blocks for 4G modules on the micro:bit.
 */
//% weight=100 color=#0fbc11 icon="\uf012" block="microbit4G"
namespace microbit4G {
    /**
     * Placeholder block: replaced by the real API later.
     */
    //% block="microbit4G version"
    export function version(): string {
        return "0.0.1"
    }

    /**
     * Scroll "Hello world!" on the LED screen: a quick check that the extension loaded.
     */
    //% block="show hello world"
    export function helloWorld(): void {
        basic.showString("Hello world!")
    }
}
