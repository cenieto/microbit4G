# microbit4G

MakeCode extension for the BBC micro:bit to drive 4G modules.

> Open this page at https://github.com/<user>/microbit4g once it is published, or add it in
> MakeCode with **Extensions** and the repository URL.

## Use as an extension

In https://makecode.microbit.org/, open a project, choose **Extensions**, and search for the
repository URL. The blocks appear under **microbit4G**, and in JavaScript and Python as the
`microbit4G` namespace.

### Wiring the SIM7600E

| micro:bit | SIM7600E board |
| --- | --- |
| P0 (TX) | RXD |
| P1 (RX) | TXD |
| GND | GND |

- **Power the modem from its own supply** (5 V, 2 A or more). It draws current peaks of
  about 2 A when transmitting, far more than the micro:bit can give. Join the grounds.
- **Logic levels:** the micro:bit uses 3.3 V. Use a board with a 3.3 V-compatible UART
  (most SIM7600 HATs and breakouts have level shifters); the bare module pins are 1.8 V.
- The modem must be switched on (PWRKEY) and needs about 20 seconds to boot.
- While the extension runs, the micro:bit serial goes to the modem, not to USB.

### Send data to ThingSpeak

```typescript
microbit4G.start(SerialPin.P0, SerialPin.P1)
microbit4G.connect("")   // APN of your SIM operator, or "" for the SIM default
basic.forever(function () {
    microbit4G.sendToThingSpeak("YOUR_WRITE_API_KEY", input.temperature(), input.lightLevel())
    basic.pause(20000)
})
```

```python
microbit4G.start(SerialPin.P0, SerialPin.P1)
microbit4G.connect("")
def on_forever():
    microbit4G.send_to_thing_speak("YOUR_WRITE_API_KEY", input.temperature(), input.light_level())
    basic.pause(20000)
basic.forever(on_forever)
```

The write API key is in the channel's **API Keys** tab. A free ThingSpeak account accepts
one update every 15 seconds; faster updates are rejected.

Updates go over HTTPS: the SIM7600 encrypts the connection itself, so the API key does not
travel in clear text. The modem does not check the server certificate. If HTTPS fails on your
modem firmware (**last HTTP status** 715 or another 7xx code), switch to plain HTTP with
**ThingSpeak use HTTPS off** (under **more**).

| Block | Purpose |
| --- | --- |
| start SIM7600 with TX RX | Open the serial link and wait for the modem |
| connect to 4G with APN | Wait for SIM and network, open the data connection |
| send to ThingSpeak | Write field1..field8 (click **+** for more fields) |
| last ThingSpeak update succeeded | True when ThingSpeak stored the last update |
| 4G connected, signal quality, last HTTP status, last error | Status and diagnostics |
| ThingSpeak use HTTPS (under **more**) | HTTPS (default) or plain HTTP |
| send AT command (under **more**) | Raw AT command, returns the modem reply |

## Development

The extension is written in Static TypeScript, the language MakeCode extensions are authored
in; MakeCode generates the Blocks and Python APIs from it. The MakeCode CLI (`pxt` with the
micro:bit target) runs in a Docker container, so only Docker is needed on the host.

```bash
./stack build        # build the image
./stack up           # start the container (project mounted at /app)
./stack pxt          # install dependencies and build the extension; hex in built/
./stack pxt <args>   # any other pxt command, e.g. ./stack pxt clean
./stack exec         # shell inside the container
./stack down         # remove the container
```

Copy `built/binary.hex` to the micro:bit USB drive to run `test.ts` on the board (set your
write API key in it first).

| File | Purpose |
| --- | --- |
| `pxt.json` | Extension manifest: name, dependencies, and the list of source files |
| `main.ts` | Namespace and block category |
| `modem.ts` | SIM7600 serial link, AT commands, 4G connection |
| `thingspeak.ts` | HTTP upload to ThingSpeak |
| `test.ts` | Usage examples / tests, compiled into the hex but not shipped to users |
| `tsconfig.json` | Editor settings so VS Code type-checks against `pxt_modules/` |

To split the code into several files, add them next to `main.ts` and list them under
`files` in `pxt.json`; MakeCode only compiles the files listed there.

#### Metadata (used for search, rendering)

* for PXT/microbit
<script src="https://makecode.com/gh-pages-embed.js"></script><script>makeCodeRender("{{ site.makecode.home_url }}", "{{ site.github.owner_name }}/{{ site.github.repository_name }}");</script>
