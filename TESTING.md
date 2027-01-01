# BOOKVERSE 3D · Version 4.0 verification

The release was tested with Linux, Node.js 24.22, Playwright 1.62.1, Chromium 156 with software WebGL, axe-core 4.14.1. The application was served on a loopback HTTP port. Tests used temporary browser profiles with synthetic data. Live provider checks used Jane Austen’s *Pride and Prejudice*.

## Results and repeatable checklist

**Pass** describes an executed check. **Partial** identifies the remaining manual work. Each row describes a check to repeat on other devices.

| # | Scenario | Result | Check |
|---|---|---|---|
| 1 | Create profile | Pass | Enter a name, finish setup and check the personalised greeting. |
| 2 | Profile image | Pass | Upload a PNG, save the framed preview and verify its data in the backup. |
| 3 | Change theme | Pass | Select each theme and check that the UI still functions. |
| 4 | Play ambient audio | Pass | Start all seven soundscapes by user action. Chromium reported playback. |
| 5 | Pause audio | Pass | Pause, resume and stop each soundscape. Browser tests do not measure speaker output. |
| 6 | Read aloud | Partial | Invoke narration on a note, pause, resume and stop. Chromium had no installed voices and displayed an unavailable message. Listen on a device with a supported voice. |
| 7 | Add book | Pass | Save manual metadata, edit, favourite, filter, upload a cover and delete. |
| 8 | Retrieve cover | Pass | Accept the Open Library candidate and verify that the stored image loads offline. |
| 9 | Retrieve description | Pass | Check that the live candidate returns a non-empty description. |
| 10 | Bookshelf | Pass | Display the Three.js canvas and exercise the cover-grid fallback without WebGL. |
| 11 | Download CSV | Pass | Download both files and verify the exact four-column header. |
| 12 | Minimal import | Pass | Import the sample. Verify five entities and four edges plus a separate book node. |
| 13 | Imperfect CSV | Pass | Import tab-delimited UTF-8 with BOM, multiline text, duplicate, missing name and unresolved reference. Edit, skip, download the report and import. |
| 14 | Render graph | Pass | Review unrated data and check the WebGL canvas. |
| 15 | Navigate graph | Pass | Focus, zoom, fit, reset and switch to the 2D explorer. Check cross-book separation. |
| 16 | Expand graph | Pass | Expand connected nodes, collapse to one and reset. |
| 17 | Export graph | Pass | Download JSON, GraphML, PNG and separate CSV files using the four scopes. Check IDs, counts and PNG metadata. |
| 18 | Progress | Pass | Enter pages and manual percentage. Verify totals and a hidden spoiler above the current percentage. |
| 19 | Goal | Pass | Create, pause and resume a goal. Compare annual progress with actual completed books. |
| 20 | List | Pass | Add, reorder, export, remove and delete lists. Library records survive. |
| 21 | Session | Pass | Start, pause, resume, stop and save a timed session. Log time with no new pages and check no page duplication. |
| 22 | Offline | Pass | Install the service worker, emulate offline mode, reload and inspect saved records. A separate persistent test profile reported no manifest or Chromium installability errors. OS installation was not performed. |
| 23 | Backup | Pass | Download full JSON, inspect the profile, image, books, sessions and knowledge. |
| 24 | Restore | Pass | Restore after deletion using Replace, Merge and Skip duplicates. Reject a malformed backup and preserve the library. |
| 25 | Persistence | Pass | Reload with the network disabled and locate the saved book, name and graph. |
| 26 | Mobile | Pass | Check 390 × 844 welcome and 375 × 812 page layouts plus the More menu at 360 × 800. No horizontal overflow on the ten scanned pages. |
| 27 | Accessibility | Partial | Keyboard open and Escape, reduced-motion mode, 2D fallback, and axe WCAG A/AA scans ran. No axe violations on dashboard, library, reading, lists, profile, settings, data, goals, glossary and graph in tested states. A screen-reader and full keyboard audit remain manual. |
| 28 | Copyright | Pass | Assert exact wording on the welcome footer. |
| 29 | Branding | Pass | Read the manifest name and inspect the desktop and mobile welcome captures. |
| 30 | Button coverage | Partial | Major workflows above were exercised. Repeat every control in each state on target browsers, including sound hardware, touch gestures and update prompts. Exhaustive coverage is not claimed. |

Ten automated CSV cases also verify aliases, quoted values, deliberate duplicate handling, explicit typed relationships, foreign-book isolation, malformed input, spreadsheet formula escaping, the exact template, a 50,000-record parse and validation, and rejection above the limit.

The single-file edition loaded over HTTP without secondary resource requests. Adding a book, importing the sample and reloading persisted data. The managed browser disallowed direct local file navigation.

## Run again

From the extracted project, install development dependencies with `npm ci`. Use Node 24 and an installed Chromium. Provide the Chromium executable path in `CHROMIUM` if it differs from `/usr/bin/chromium`. Each browser command starts and stops a temporary local server.

```sh
npm test
npm run browser
EXTRA=1 npm run browser
PWA=1 npm run browser
LIVE=1 npm run browser
SINGLE=1 npm run browser
```

The main test includes graph and reading workflows, offline checks, axe scans, narrow viewports and single-file checks. EXTRA exercises error cases, forced WebGL fallback, lists and mobile navigation. PWA uses a temporary persistent profile. LIVE needs internet and depends on provider results. The browser tests save downloads and screenshots under `dist/` or `TEST_OUTPUT`. The release packager excludes these test records.

© Copyright 2027 Subin Khullar. All rights reserved.
