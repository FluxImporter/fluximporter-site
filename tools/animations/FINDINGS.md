# Animation size spike

One real flow, recorded with `record.mjs` against the EmDash dev site (`sites/dev` of the plugin repo, EmDash 1.6.0, a throwaway database), converted with `convert.mjs`'s ffmpeg arguments (ffmpeg-static 5.3.0, ffmpeg 7.0.2).

**The flow** (`specs/example.json`): the free plugin's New import wizard. A public CSV (the country list from [datasets/country-list](https://github.com/datasets/country-list), 249 records) is uploaded, the Countries collection is chosen, the suggested mapping is accepted, and the import is previewed and run (249 created). It is a real import; nothing is mocked. The recording is 13.2 s at 1280 × 800; the clip converted is 7.8 s (5.0 s to 12.8 s, Source to "Import complete"), and the poster is the frame at 12.5 s.

## Bytes

Limit: 1,048,576 bytes. Sizes in bytes.

| Output | Width | fps | Quality | Bytes | vs the limit |
| --- | --- | --- | --- | --- | --- |
| WebP | 960 | 10 | 60 | 91,198 | 9% |
| WebP | 960 | 10 | 75 | 185,890 | 18% |
| WebP | 960 | 12 | 60 | 94,790 | 9% |
| WebP | 960 | 12 | 75 | 186,138 | 18% |
| WebP | 960 | 15 | 60 | 93,154 | 9% |
| WebP | 960 | 15 | 75 | 189,422 | 18% |
| WebP | 1280 | 10 | 60 | 182,086 | 17% |
| WebP | 1280 | 10 | 75 | 465,340 | 44% |
| WebP | 1280 | 12 | 60 | 180,912 | 17% |
| WebP | 1280 | 12 | 75 | 460,188 | 44% |
| WebP | 1280 | 15 | 60 | 183,310 | 17% |
| WebP | 1280 | 15 | 75 | 445,058 | 42% |
| GIF | 960 | 10 | n/a | 1,861,378 | over |
| GIF | 960 | 12 | n/a | 1,883,078 | over |
| GIF | 960 | 15 | n/a | 2,062,202 | over |
| GIF | 1280 | 10 | n/a | 2,682,005 | over |
| GIF | 1280 | 12 | n/a | 2,765,915 | over |
| GIF | 1280 | 15 | n/a | 2,926,617 | over |
| Poster PNG (128 colours) | 960 | n/a | n/a | 57,868 | |
| Poster PNG (128 colours) | 1280 | n/a | n/a | 86,149 | |

One more point, outside the matrix: a GIF at 640 wide and 10 fps is 765,538 bytes, but 640 px is too small to read the interface text.

Encoding takes under 2 s per output on this machine.

## Judgement

- **Frame rate barely matters.** An admin UI is still most of the time, so identical frames cost almost nothing: 10, 12 and 15 fps differ by about 3% in WebP size. 12 fps is smooth enough for a click and a progress bar, and leaves room for busier flows.
- **Quality 60 is enough, and 75 doubles the size.** Compared at 1:1 on one frame, text and borders at 60 are sharp and legible; 75 is not visibly better. The faint blue panel backgrounds show a little banding at 60, which does not harm reading.
- **Width 960 is enough.** The article column is narrower than 960 px, so the browser scales it down anyway; 1280 doubles the bytes for no gain. The recording itself stays 1280 × 800, so a later change of width needs no new take.
- **GIF is not worth shipping.** Every GIF at 960 or 1280 is over the limit, up to 2.8 times it, and a GIF that fits (640 wide) is unreadable. Animated WebP is supported by every current browser. The GIF code stays in the tool behind `--gif`, and `checkSize` refuses any GIF that is over.
- **Poster at 128 colours, no dither.** A full-colour PNG of the frame is about 130 KB at 960 px; at 128 colours it is 58 KB, with no visible change in flat interface colours. That is under the 150 KB budget with room to spare.

## Defaults chosen

`args.mjs` `DEFAULTS`: 12 fps, 960 px wide, WebP quality 60, no GIF (`--gif` turns it on).

A 7.8 s animation at these defaults is about 95 KB, a tenth of the limit, so a longer flow, or 1280 px for a dense screen, fits when an article needs it.

## Reproducing

```sh
node record.mjs specs/example.json          # needs the dev site on port 4713; see README.md
node convert.mjs example --from 5 --to 12.8 --poster 12.5
node convert.mjs example --from 5 --to 12.8 --width 1280 --fps 15 --quality 75 --gif   # any point in the table
```
