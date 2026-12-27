# Reusable Finish-Phase Workflow: FlipGame

Run this workflow at the end of every phase before creating the Walkthrough artifact. All steps must pass with zero errors.

## Step 1: Install Dependencies
Ensure all dependencies are clean and correctly resolved:
```bash
npm install
```

## Step 2: Code Quality & Linting
Run ESLint across all source and test files:
```bash
npm run lint
```

## Step 3: Strict TypeScript Typechecking
Verify that no type errors or `any` violations exist:
```bash
npm run typecheck
```

## Step 4: Unit & Game Engine Tests (Vitest)
Execute all unit tests for pure game engines, variety generators, and audio/component helpers:
```bash
npm run test:run
```

## Step 5: Production Build Verification
Verify that the production build succeeds without bundle errors:
```bash
npm run build
```

## Step 6: End-to-End & Responsive Tests (Playwright)
Run the Playwright test suite across all target viewports (phone, tablet, desktop):
```bash
npx playwright test
```

## Step 7: Browser Agent Inspection
Launch the dev server and use the built-in browser agent or automated screenshots to capture:
- Phone viewport (390x844)
- Tablet viewport (820x1180)
- Desktop viewport (1440x900)
Embed verification findings and media in the phase's Walkthrough artifact.
