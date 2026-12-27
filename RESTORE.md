# How to Restore the Original Homepage

If you ever want to undo the About section and go back to the exact original homepage, you have **three safe ways** to do it on Windows:

---

## Option 1: Instant Switch (Recommended — takes 5 seconds)
You can turn off the About section and persistent card transition without deleting any files:

1. Open the file `src\config\features.ts` in Notepad or your code editor.
2. Change `true` to `false`:
   ```ts
   export const FEATURES = {
     aboutTransition: import.meta.env.VITE_ABOUT_TRANSITION !== 'false',
   } as const;
   ```
   Replace it with:
   ```ts
   export const FEATURES = {
     aboutTransition: false,
   } as const;
   ```
3. Save the file. The page will immediately show the original homepage only.
   *(Tip: You can also set the environment variable `VITE_ABOUT_TRANSITION=false` when running `npm run dev` or `npm run build`.)*

---

## Option 2: Git Restore (if Git is installed on your PC)
*(Note: Git was not installed on this machine when the checkpoint was created, so this option applies only if you later initialize or use Git.)*

1. Open PowerShell in `D:\FlipGame`.
2. Switch back to your original branch or run:
   ```powershell
   git checkout original-homepage -- .
   ```

---

## Option 3: Copy from the Manual Backup Folder
A full copy of the original homepage (before any About section changes) is saved in:
`D:\FlipGame\backup\original-homepage\`

1. Open File Explorer and go to `D:\FlipGame\backup\original-homepage\`.
2. Copy all files and folders inside it (`src`, `public`, `index.html`, `package.json`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `tsconfig.json`, `tsconfig.node.json`, `eslint.config.js`).
3. Paste them into `D:\FlipGame\` and choose **Replace the files in the destination**.
4. Run `npm run dev` (or `npm run build`) to verify.

---

## Files Added or Edited for the About Section & Card Transition
All new code lives in separate files, and every edit in an existing file is marked with `ABOUT-TRANSITION`:

### New Files
- `src/config/features.ts` — Feature flag (`FEATURES.aboutTransition`).
- `src/features/about/AboutSection.tsx` — The About section (`#about`) with ScrollTrigger entrance animations and reserved right-side card space.
- `src/features/about/scrollState.ts` — Plain module scroll store (`scrollState = { target: 0 }`), `smoothDamp` spring, and initial progress helper.
- `src/features/about/PersistentBadge3D.tsx` — Single persistent root 3D Canvas (`position: fixed`, `pointer-events: none`, `eventSource`), kinematic strap anchor sliding from `58%` (Hero) to `76%` (About) with `7%` upward `sin(PI * p)` leap, touch `pan-y` support, and idle stillness.
- `.agent/rules/restore-homepage.md` — Workspace rule for restoring the original homepage on request.
- `backup/original-homepage/` — Full manual backup of the original homepage.
- `RESTORE.md` — This restore guide.

### Existing Files Edited
- `src/App.tsx` — Added `FEATURES.aboutTransition` check, lazy-loaded `PersistentBadge3D` and `AboutSection` when enabled, synced Lenis with `gsap.ticker` and `ScrollTrigger` on `#hero`, wrapped Hero in `id="hero"`, updated scroll chevron to smooth-scroll to `#about`, and added `#about` hash scroll on page load.
- `src/components/Hero.tsx` — Added optional `skipBadge` prop so `PersistentBadge3D` owns the single root Canvas when `aboutTransition` is `true`.
- `src/components/GiantName.tsx` — Added `IntersectionObserver` to pause the `GiantName` WebGL loop while `#hero` is out of view.
- `eslint.config.js` — Added `backup/**` to `ignores` so the backup folder is never linted.
- `tsconfig.json` — Added `"backup"` to `exclude` so TypeScript ignores the backup folder.
