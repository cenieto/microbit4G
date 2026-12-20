# microbit4G

MakeCode extension for the BBC micro:bit to drive 4G modules.

> Open this page at https://github.com/<user>/microbit4g once it is published, or add it in
> MakeCode with **Extensions** and the repository URL.

## Use as an extension

In https://makecode.microbit.org/, open a project, choose **Extensions**, and search for the
repository URL. The blocks appear under **microbit4G**, and in JavaScript and Python as the
`microbit4G` namespace:

```typescript
microbit4G.helloWorld()
```

```python
microbit4G.hello_world()
```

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

Copy `built/binary.hex` to the micro:bit USB drive to run `test.ts` on the board.

| File | Purpose |
| --- | --- |
| `pxt.json` | Extension manifest: name, dependencies, and the list of source files |
| `main.ts` | Extension code: blocks and API |
| `test.ts` | Usage examples / tests, compiled into the hex but not shipped to users |
| `tsconfig.json` | Editor settings so VS Code type-checks against `pxt_modules/` |

To split the code into several files, add them next to `main.ts` and list them under
`files` in `pxt.json`; MakeCode only compiles the files listed there.

#### Metadata (used for search, rendering)

* for PXT/microbit
<script src="https://makecode.com/gh-pages-embed.js"></script><script>makeCodeRender("{{ site.makecode.home_url }}", "{{ site.github.owner_name }}/{{ site.github.repository_name }}");</script>
