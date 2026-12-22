# Photomode downloads

The [Photomodes page](https://dannysimas.com/photomodes/) builds the cards and game discussions from `photomodes-data.js`. Keep each game's `id` stable so existing comments and links to `#photomode-<id>` continue to work.

For Dropbox releases, set `downloadUrl` to the public link with `dl=1` and preserve the share key. Store the 600 × 900 cover under `public/images/photomodes/` and record its [source](../../docs/photomode-cover-sources.md). Check the included README for [compatibility and setup](../../docs/photomode-compatibility.md) and add translations in `locales/pt-BR.js`. Set `downloadUrl` to null to show the coming-soon state.

Use the short numeric release identifier in `version`. Keep preview and test designations in `build` or the compatibility notes. The Sinking City 2 uses the number from Test 7 because its README gives no separate version.

Set `uploaded` to the first day the download was available on the site. Set `updated` only when replacing the package. It defaults to the upload date. Use New York calendar dates in `YYYY-MM-DD` format. The first six downloads appeared in `71db3da`, EXODUS in `7642528`, and the Phantom Blade Zero update in `ab3a7e0`.

The renderer displays setup details only when supplied, and rejects non-HTTP(S) URL schemes. No binaries are executed by the site or during setup.
