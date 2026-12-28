# Attack Hawk VR

PS1/PS2-era first-person attack-helicopter game for Meta Quest 3 (WebXR via Quest Browser), built on Spawn 7. Original code, models, missions and audio. Published on Spawn as Attack Hawk VR.

This repository is the complete game archive: all 182 code/config files plus every final in-game binary asset the code references.

## Contents

- Root + subfolders: full Spawn 7 game code (JS/YML), code sync `b512517`
- `assets-b64/` — all 176 final assets referenced by the code, base64-encoded:
  96 GLB models (near + far LOD), 72 MP3 audio files, 6 PNG + 2 JPG images, 29,336,780 bytes decoded
- `ASSETS-MANIFEST.json` — every asset: filename, original Spawn CDN ref (`cdn/value.<hash>.<ext>`),
  files that reference it, byte size, SHA-256 of the decoded binary
- `screenshots-b64/` — selected screenshots, base64-encoded
- `docs/` — SAVI-PLAN.md (build plan/rubric), AAA-AUDIT.md, FUN-SWARM.md
- `MODELS.md` — model slot/mount system notes

Binaries are base64 because the GitHub connector used for upload stores raw binary incorrectly;
decoded files are byte-identical to the in-game assets (verify against the manifest SHA-256).

## Decode assets

```sh
python3 decode-assets.py            # assets-b64/*.b64 -> assets/
python3 decode-assets.py --verify   # also check SHA-256 against ASSETS-MANIFEST.json
```

## Restore / rebuild on Spawn

1. Create/open a Spawn 7 game and clone its git repo.
2. Copy all code files from this repo into the clone (keep folder structure).
3. Decode assets (above), then upload each file into the world's store from inside the clone:
   `spawn upload assets/<file>` — it prints the `cdn/value.…` name your code writes.
4. For each asset, replace the old CDN ref in the referencing files (see `referenced_by`
   in ASSETS-MANIFEST.json) with the new printed name. Model registration rules are in MODELS.md:
   an `asset*.js` property file with literal `export const model='cdn/value.…glb'`, wired in hangar.js.
5. `spawn preview --check`, test in the dev room, push to main, then publish from Spawn.

## Excluded

Raw Meshy source models (~415 MB pre-optimization) are not included — only the final
in-game assets above. No credentials, tokens, or private data are in this repo.
