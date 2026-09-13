# fragments

Fragments back-end API - cloud computing course

## Prerequisites

- [Node.js](https://nodejs.org/en) (LTS)
- `npm` (comes with Node.js)

Install dependencies before running any script:

```sh
npm install
```

## Available Scripts

### `npm run lint`

Runs ESLint against all files in `src/` and reports any style/syntax problems. Should show **no errors** before committing.

```sh
npm run lint
```

### `npm start`

Starts the server normally (no auto-restart, no debugger). Uses port `8080` by default, or the `PORT` environment variable if set.

```sh
npm start
```

### `npm run dev`

Starts the server in development mode: automatically restarts when source files change (Node's `--watch` flag), and loads environment variables from `.env.debug` (sets `FRAGMENTS_LOG_LEVEL=debug` for pretty, colorized log output).

```sh
npm run dev
```

### `npm run debug`

Same as `npm run dev`, but also starts the Node inspector on port `9229`, so a debugger ( VSCode) can attach to the running process.

```sh
npm run debug
```

To use it with VSCode: open the **Run and Debug** panel, select **"Debug via npm run debug"** from the dropdown, and press the play button (or `F5`). Set breakpoints in the editor gutter before starting, or attach and set them while running.

## Testing the Server

Once the server is running (via any of the scripts above), visit [http://localhost:8080](http://localhost:8080) in a browser, or from another terminal:

```sh
curl -s localhost:8080 | jq
```

You should get a JSON response like:

```json
{
  "status": "ok",
  "description": "fragments service running",
  "author": "Nikita Chizhikov",
  "githubUrl": "https://github.com/Chzhqv/fragments",
  "version": "0.0.1",
  "timestamp": "2026-01-02T16:07:54.483Z"
}
```

To inspect response headers (e.g., `Cache-Control`, `Access-Control-Allow-Origin`):

```sh
curl -i localhost:8080
```

## Environment Variables

- `PORT` — port the server listens on (default: `8080`)
- `FRAGMENTS_LOG_LEVEL` — Pino log level (default: `info`; set to `debug` for pretty/colorized logs). Set automatically when using `npm run dev` or `npm run debug` via `.env.debug`.
