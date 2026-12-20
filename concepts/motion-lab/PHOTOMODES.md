# Photomode downloads

The [Photomodes page](https://dannysimas.com/photomodes/) builds the cards and game discussions from `photomodes-data.js`. Keep each game's `id` stable so existing comments and links to `#photomode-<id>` continue to work.

For Dropbox releases, set `downloadUrl` to the public link with `dl=1` and preserve the share key. Store the 600 × 900 cover under `public/images/photomodes/` and record its [source](../../docs/photomode-cover-sources.md). Check the included README for [compatibility and setup](../../docs/photomode-compatibility.md) and add translations in `locales/pt-BR.js`. Set `downloadUrl` to null to show the coming-soon state.

The renderer displays setup details only when supplied, and rejects non-HTTP(S) URL schemes. No binaries are executed by the site or during setup.
