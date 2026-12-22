# Guide animations

A local tool that records a real flow in a dev site and cuts it into the small animation a guide shows with `GuideAnimation`. Recordings are made on your machine (WSL), never in CI, and only from real imports.

It has its own `package.json` and its own pnpm workspace, so the site's install and CI never download a browser or ffmpeg.

```sh
pnpm --dir tools/animations install
pnpm --dir tools/animations exec playwright install chromium   # once
```

## 1. Record

Start the dev site yourself, on a free port, with a throwaway database so every take starts clean. For the EmDash dev site of the plugin repo:

```sh
cd sites/dev
FLUX_DEV_DB=/tmp/take/data.db FLUX_DEV_UPLOADS=/tmp/take/uploads \
  EMDASH_ENCRYPTION_KEY=emdash_enc_v1_<random base64url> \
  pnpm exec astro dev --port 4713 --host 127.0.0.1
```

Then:

```sh
node tools/animations/record.mjs tools/animations/specs/example.json
```

`record.mjs` drives Chromium at 1280 × 800 and writes `.recordings/<name>.webm`. It prints when each step began, in seconds from the start of the video: use those for `--from`, `--to` and `--poster`.

A spec is JSON: `name`, `baseURL`, optional `setup` steps (run first in a context that is not recorded, and whose session the recording keeps: sign in, create a collection) and `steps`. `record.mjs --check <spec>` validates a spec and finds its upload files without a browser. Relative paths (an `upload` `file`) are resolved against `tools/animations/`, so it runs the same from the repo root or from here, and `baseURL` must be a local dev site (loopback). A step has an `action`:

| Action | Fields |
| --- | --- |
| `goto` | `url` (against `baseURL`) |
| `click` | `target` |
| `fill` | `target`, `value`, optional `typeDelay` (ms per key, so the viewer sees it typed) |
| `select` | `target` (the control that opens the list), `option` (text of the option) |
| `upload` | `file`, optional `css` (default `input[type="file"]`) |
| `waitFor` | `target`, optional `timeout` |
| `pause` | `ms` |
| `api` | `method` (default POST), `path`, `body`; setup only. A 409 (already there) is fine |

A `target` is one of `{ "role", "name" }`, `{ "text" }`, `{ "label" }` or `{ "css" }`; `name`, `text` and `label` are regular expressions, so anchor them (`"^Next: Map$"`). Any step may carry a `note` (printed) and `"optional": true` (skipped if it fails, such as a welcome dialog), and a `timeout` in ms.

`specs/example.json` is the flow behind the size spike: the free plugin's wizard importing a public CSV. Its input is not committed; download it first:

```sh
mkdir -p tools/animations/.recordings/input
curl -L https://raw.githubusercontent.com/datasets/country-list/master/data.csv \
  -o tools/animations/.recordings/input/countries.csv
```

## 2. Convert

```sh
node tools/animations/convert.mjs <name> --from <s> --to <s> [--fps 12] [--width 960] [--quality 60] [--poster <s>] [--no-gif | --gif]
```

It writes `<name>.webp` (animated, loops forever), `<name>.gif` only with `--gif`, and `<name>-poster.png` at `--poster` (default: `--from`), next to the recording, using the ffmpeg binary of `ffmpeg-static`. It fails when an output is over 1,048,576 bytes, naming its size. The defaults (12 fps, 960 px, quality 60, no GIF) come from the size spike in `FINDINGS.md`.

## 3. Use it

Copy the `.webp` and the poster into the guide's `src/assets/guides/<guide>/`, and:

```mdx
import GuideAnimation from "../../../components/guides/GuideAnimation.astro";
import connectPoster from "../../../assets/guides/<guide>/connect-poster.png";
import connectWebp from "../../../assets/guides/<guide>/connect.webp";

<GuideAnimation alt="What the animation shows" poster={connectPoster} animation={connectWebp} caption="…" />
```

Nothing under `.recordings/` is committed.
