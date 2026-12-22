# Photomode compatibility sources

The original six public Dropbox downloads matched their local packages byte for byte on 2026-11-22. The EXODUS download matched its release checksum on 2026-12-20. Compatibility details come from each included README. Verification did not include running the binaries or testing in game.

Update `concepts/motion-lab/photomodes-data.js` and its Portuguese translations whenever a shared ZIP changes. Preserve distinctions between tested platforms, expected compatibility and unverified behavior. Do not infer a game build or testing date from the ZIP filename or filesystem timestamps.

## EXODUS

Package `Exodus/EXODUS-Photo-Mode-v0.2.43-Steam-Demo.zip`

SHA-256 `01b7e8c701fab48b32156b60ba07d3e2574b5f315d32e500660b1ea51d83c5b6`

`README.txt` covers v0.2.43 for Windows and Steam EXODUS Demo build 26657393 only. UE4SS is included. Built-in capture requires Windows 10 version 2004 or later, or Windows 11.

## Phantom Blade Zero

Package `PBZ/Phantom-Blade-Zero-Photo-Mode-v0.5.0-preview100-Steam.zip`

SHA-256 `28c1b17277e110a2a861c49106d2dba2cb74fc909c144635d12bdd4032f6d036`

`README.txt` covers v0.5.0-preview100 for Windows and Steam build 26936481 / CL-304629_JKS-17496. Run `Install-Photomode.ps1` with the game folder containing `platform`. Manual installation is for fresh installs only. All 120 payload files in the public ZIP matched the SHA-256 hashes in `manifest.json`.

## Kingdom Hearts 3

Package: `KH3/FreeCam/KH3-FreeCam-PhotoMode-v1.zip`

SHA-256: `94babdb98ee93ac26be7887313cf33d3177171445921de67393d6e6a7bc14971`

README.txt says v3 / Test 7 despite the ZIP name. Steam path documented; game build not specified.

## Gears of War E-Day

Package: `EDay/EDayFreeCamera-v0.3.11-Final.zip`

SHA-256: `f1f4190c6b49ec2ab963fb66f2d6f174d791006fefaf0fae45b9659d7d5511a3`

README.txt: 0.3.11; PC Game Pass solo-campaign tests. Steam remains unconfirmed. Existing Ultra+ UE4SS required.

## Resonance: A Plague Tale Legacy

Package: `Resonance/Photomode v1.1.zip`

SHA-256: `8d1ae52fb1695569b22c4dd35ced4968be0e6b131847ed513e7a41b964703625`

README.txt: Controller Debounce Fix Test 7G. Storefront/game build not specified.

## STAR WARS Galactic Racer

Package: `STAR WARS Galactic Racer/GalacticPhotoMode-v0.1.17.zip`

SHA-256: `bb0556bbd2225a4a5b4668350c9eef73a6343f60becc2c2d0db13e4454dc9a55`

README.txt: 0.1.17; Steam build 25880680, UE4SS Galactic Racer Edition Open Beta V0.9.2. Real-time cutscene support unverified.

## The Sinking City 2

Package: `The Sinking City 2/Unlocked Camera Range for Photomode/TSC2-PhotoMode-Unlocked-Camera.zip`

SHA-256: `5f086ff65423e43bf41bc1dca8ed5cca5af2c6680884197e7a8b3f9c0d2e2e69`

Nested README.txt: Test 7; executable SHA-256 D702DA931C686AEEC7FBBCFAF33AE7CDD7C6EE8C0B3F860233967FF9C010DE26. Cutscene entry/recovery unconfirmed.
