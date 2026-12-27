# Restore Original Homepage Rule

If the user says "go back to original", "revert", "undo the about page" or similar, restore the original homepage following `RESTORE.md`:

1. First set `aboutTransition` to `false` in `src/config/features.ts` (or set `VITE_ABOUT_TRANSITION=false`), rebuild, and verify the homepage matches the checkpoint (screenshot compare at `1440x900`).
2. If anything differs, restore from the `original-homepage` git tag (`git checkout original-homepage -- .`, if git is available) or copy the files from `/backup/original-homepage/` back into the project root.
3. Never delete the `original-homepage` tag, the `/backup/original-homepage/` folder, or `RESTORE.md` unless the user explicitly asks.
