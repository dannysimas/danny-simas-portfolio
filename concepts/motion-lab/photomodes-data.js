// Compatibility and setup transcribed from the exact shared ZIP READMEs.
// See docs/photomode-compatibility.md before updating a package.
export default [
  {
    "id": "exodus",
    "game": "EXODUS",
    "lines": [
      "EXODUS",
      "STEAM DEMO"
    ],
    "downloadUrl": "https://www.dropbox.com/scl/fi/v6o8x2eebiydgm0mgyixr/EXODUS-Photo-Mode-v0.2.43-Steam-Demo.zip?rlkey=3yjjetktpo5gnrohcpcqo44vx&dl=1",
    "preview": "/images/photomodes/exodus.jpg",
    "version": "0.2.43",
    "uploaded": "2026-12-20",
    "platform": "Windows PC",
    "requirements": [
      "UE4SS is included. Stop if the installer detects another loader or an unsupported build.",
      "Built-in capture requires Windows 10 version 2004 or later, or Windows 11."
    ],
    "installation": [
      "Close EXODUS and extract the full ZIP outside the game folder. Keep the extracted files to disable Photo Mode later.",
      "In Steam, right-click EXODUS Demo and choose Manage → Browse local files. Copy the path to the folder containing Exodus.exe and AE.",
      "Right-click Install-Photomode.ps1 and choose Run with PowerShell. Paste the path when prompted and press Enter.",
      "Once the installer confirms Photo Mode is enabled, launch the demo through Steam and load a playable scene."
    ],
    "compatibility": "For EXODUS Demo on Steam, build 26657393 only. The full game and other builds are unsupported.",
    "controls": "Press F8 to open or close Photo Mode, P to switch to portrait and F6 to save a PNG. On a controller, tap Menu or Options to open Photo Mode."
  },
  {
    "id": "phantom-blade-zero",
    "game": "Phantom Blade Zero",
    "lines": [
      "PHANTOM",
      "BLADE ZERO"
    ],
    "downloadUrl": "https://www.dropbox.com/scl/fi/7b4pcw301agwekfmnyl0x/Phantom-Blade-Zero-Photo-Mode-v0.5.0-preview100-Steam.zip?rlkey=oxs8ulbe1nunzi0jxy2n837iq&dl=1",
    "preview": "/images/photomodes/phantom-blade-zero.jpg",
    "version": "0.5.0",
    "build": "0.5.0-preview100",
    "uploaded": "2026-11-21",
    "updated": "2026-12-21",
    "platform": "Windows / Steam",
    "requirements": [
      "Includes UE4SS. No separate loader or ReShade installation is needed.",
      "Built-in capture requires Windows 10 version 2004 or later, or Windows 11.",
      "Stop if the installer detects another loader or an unsupported build. Never overwrite another mod’s files."
    ],
    "installation": [
      "Close the game. If updating a standalone installation, follow README.txt to disable, back up and remove the previous version first.",
      "Extract the entire ZIP into a new folder outside the game. Keep it to disable Photo Mode later.",
      "In Steam, right-click Phantom Blade Zero and choose Manage → Browse local files. Copy the path to the game folder that contains the platform subfolder.",
      "Right-click Install-Photomode.ps1 and choose Run with PowerShell. Paste the path when prompted and press Enter.",
      "After the installer confirms success, launch the game through Steam and load a save."
    ],
    "compatibility": "For Steam build 26936481 / CL-304629_JKS-17496. Disable Photo Mode before updating the game.",
    "controls": "Press F8 to open or close Photo Mode, H to hide the panel, P to switch orientation and F6 to save a PNG. On a controller, press L3 + R3 to open and Menu or Options to exit."
  },
  {
    "id": "kingdom-hearts-3",
    "game": "Kingdom Hearts 3",
    "lines": [
      "KINGDOM",
      "HEARTS 3"
    ],
    "downloadUrl": "https://www.dropbox.com/scl/fi/i3t0qclg4oxu6ftl4zdnm/KH3-FreeCam-PhotoMode-v1.zip?rlkey=bzh1h9mdsgy29tkuqtv9tvdsk&dl=1",
    "preview": "/images/photomodes/kingdom-hearts-3.jpg",
    "version": "3",
    "uploaded": "2026-11-21",
    "platform": "Windows / Steam",
    "requirements": [
      "Keep only one FreeCam PAK active. The README documents the Steam installation path."
    ],
    "installation": [
      "Fully close KINGDOM HEARTS III and back up the previous FreeCam.pak outside the mods folder.",
      "Copy FreeCam.pak into KINGDOM HEARTS III/Content/Paks/~mods inside your game installation.",
      "Confirm only one FreeCam PAK is active, then restart the game."
    ],
    "compatibility": "The included README identifies this as v3 / Test 7, although the ZIP filename says v1. It does not specify a game build.",
    "controls": "F6 toggles freecam. On controller, hold LT + RT, then click L3. Read the README for movement, roll and zoom controls."
  },
  {
    "id": "gears-of-war-e-day",
    "game": "Gears of War E-Day",
    "lines": [
      "GEARS OF WAR",
      "E-DAY"
    ],
    "downloadUrl": "https://www.dropbox.com/scl/fi/74d24s9xos4tch6040tgf/EDayFreeCamera-v0.3.11-Final.zip?rlkey=n03d8o4a68gwcupi0x3ecmtf6&dl=1",
    "preview": "/images/photomodes/gears-of-war-e-day.jpg",
    "version": "0.3.11",
    "uploaded": "2026-11-21",
    "platform": "Windows PC",
    "requirements": [
      "Requires an existing, working Ultra+ UE4SS setup for E-Day. Loader binaries are not included.",
      "Offline solo campaign only. Use the game-specific offline launch described in the README; not multiplayer or co-op."
    ],
    "installation": [
      "Close the game and back up the old EDayFreeCamera folder outside ue4ss/Mods.",
      "Copy the complete EDayFreeCamera folder into the existing ue4ss/Mods folder for your installation.",
      "Keep all seven Lua scripts and enabled.txt together. Preserve the existing Ultra+ files and follow the README launch steps."
    ],
    "compatibility": "Tested in a solo campaign on PC Game Pass / Xbox app (WinGDK). Steam instructions are included, but Steam compatibility is unconfirmed.",
    "controls": "F6 enables freecam; F7 returns to gameplay. Insert pauses or resumes the scene. See CONTROLS.txt for the full reference.",
    "resourceLinks": [
      {
        "label": "Ultra+ loader — author’s download page",
        "url": "https://www.nexusmods.com/site/mods/1586?tab=files"
      }
    ]
  },
  {
    "id": "resonance-a-plague-tale-legacy",
    "game": "Resonance: A Plague Tale Legacy",
    "lines": [
      "RESONANCE:",
      "A PLAGUE TALE LEGACY"
    ],
    "downloadUrl": "https://www.dropbox.com/scl/fi/5ulqmwquftq0e0ns8ddx6/Photomode-v1.1.zip?rlkey=2t04ib2xsakbjpa852dwcs46s&dl=1",
    "preview": "/images/photomodes/resonance-a-plague-tale-legacy.jpg",
    "version": "1.1",
    "uploaded": "2026-11-21",
    "platform": "Windows PC",
    "requirements": [
      "Extends the game’s native Photo Mode. The shortcut does not open or close Photo Mode."
    ],
    "installation": [
      "Close the game and back up any existing dinput8.dll before replacing it.",
      "Copy the included dinput8.dll beside Resonance.exe, then start the game and open Photo Mode normally."
    ],
    "compatibility": "The package contains Controller Debounce Fix Test 7G. Its README does not specify a tested game build or storefront.",
    "controls": "While Photo Mode is open, F7 or L3 + R3 toggles live/frozen motion. Release both stick buttons fully between presses."
  },
  {
    "id": "star-wars-galactic-racer",
    "game": "STAR WARS Galactic Racer",
    "lines": [
      "STAR WARS",
      "GALACTIC RACER"
    ],
    "downloadUrl": "https://www.dropbox.com/scl/fi/28wpr4h7ww69c8f0wix6e/GalacticPhotoMode-v0.1.17.zip?rlkey=p8itni0kbcn5uc1sv6ebac7h7&dl=1",
    "preview": "/images/photomodes/star-wars-galactic-racer.jpg",
    "version": "0.1.17",
    "uploaded": "2026-11-21",
    "platform": "Windows / Steam",
    "requirements": [
      "Install UE4SS Galactic Racer Edition separately. This download contains only the photomode scripts.",
      "Real-time cutscene support is experimental. The camera cannot alter prerecorded video."
    ],
    "installation": [
      "Close the game, extract the ZIP and back up any existing GalacticPhotoMode folder.",
      "Copy the extracted Griffin folder into the game folder, merging folders and updating only the packaged mod files.",
      "Keep all ten Lua files and enabled.txt together under Griffin/Binaries/Win64/ue4ss/Mods/GalacticPhotoMode."
    ],
    "compatibility": "Tested against Steam build 25880680 with UE4SS Galactic Racer Edition Open Beta V0.9.2. Other game builds and loader versions are unverified.",
    "controls": "F6 or L3 + R3 opens photomode in a playable scene. See CONTROLS.txt for the full reference.",
    "resourceLinks": [
      {
        "label": "UE4SS Galactic Racer Edition — author’s download page",
        "url": "https://www.nexusmods.com/starwarsgalacticracer/mods/2?tab=files"
      }
    ]
  },
  {
    "id": "the-sinking-city-2",
    "game": "The Sinking City 2",
    "lines": [
      "THE SINKING",
      "CITY 2"
    ],
    "downloadUrl": "https://www.dropbox.com/scl/fi/1kovl06744a2766744ohq/TSC2-PhotoMode-Unlocked-Camera.zip?rlkey=fa7ctmhijvc95mw5p4s0223wj&dl=1",
    "preview": "/images/photomodes/the-sinking-city-2.jpg",
    "version": "7",
    "build": "Test 7",
    "uploaded": "2026-11-21",
    "platform": "Windows PC",
    "requirements": [
      "Only one version.dll mod and one camera-range PAK/UCAS/UTOC set can be active.",
      "The controller shortcut requires XInput. In-game cutscene entry and recovery are not yet confirmed in the README."
    ],
    "installation": [
      "Close the game and back up conflicting mod files before making changes.",
      "Copy the bundle’s PlayGround folder into the main game folder. Keep version.dll in PlayGround/Binaries/Win64.",
      "Keep the included 500 m PAK, UCAS and UTOC files together in PlayGround/Content/Paks. Read the full setup and recovery instructions before launching."
    ],
    "compatibility": "Requires the exact executable build identified by SHA-256 in the README. The mod refuses to activate on an unknown build.",
    "controls": "L3 + R3 enters native Photo Mode. Use the game’s normal Back/Exit control to leave."
  }
];
