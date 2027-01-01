# BOOKVERSE 3D by Subin Khullar

**Your Books. Your Characters. Your Universe.**

Version 4.0 · 2027

A personal reading assistant for one reader on one browser profile. The library starts empty. Books, profile pictures, knowledge, goals, notes, covers and reading history live in IndexedDB. No account or hosted application server is required.

## Start reading

Extract the ZIP. Use the [installation guide](INSTALLATION.md) to serve this folder on localhost or HTTPS. All the runtime files are included. The separate [single-file edition](dist/BOOKVERSE-3D.html) also works from a static server. It embeds its assets and omits service-worker installation.

1. Choose **Get started**. Enter your name, frame a picture and choose a theme. Use **Skip setup** to go directly to the dashboard. Reopen setup in Settings.
2. Choose **Add book** and enter an ISBN, title or author. **Find metadata & cover** sends that query to Open Library. Select a candidate, review the proposed values, accept metadata or just the cover, adjust the edition details and save. You can also type all the details and upload your own cover.
3. Open **Import / Export**. Download the [four-column template](templates/bookverse_knowledge.csv) or [sample](templates/bookverse_knowledge_sample.csv). Select a book, upload a CSV and check the preview. Import only after reviewing the warnings.
4. Open **Knowledge Graph**. Confirm whether to reveal unrated entries for that book. Select an entity, then use Expand to explore one neighbourhood or Collapse to isolate it. Reset restores the complete book view.
5. In **Reading**, choose a book and start a timer. Stop pauses the timer and opens the session form. Save the ending page, date and notes. Use manual percentages for books with no known length.
6. Save a **Full library backup** regularly, especially before clearing browser storage, changing devices or switching host names.

## Knowledge CSV

The primary format always has exactly four headings. In this example the connection points to another row in the same book.

```csv
type,name,description,connections
Character,Arin,Main protagonist,Lyra
Character,Lyra,Scholar and ally,Arin
```

- Use Character, Location, Concept, Organisation, Event, Object, Glossary or Custom. Give each entry a name. Descriptions and connections may be blank.
- Separate related names with semicolons. In a semicolon-delimited file, quote a cell containing multiple connections. Save as UTF-8. Quote fields with delimiters, embedded quotes or line breaks.
- Names are matched after trimming and case normalisation. Unresolved names produce warnings and never create new entities. Generic reciprocal links become a single **Related To** connection. The Book node identifies the selected book. It does not imply a relationship to every entry.
- The supplied sample gives five knowledge entities, one book node and four connections. Use a separate test book if the sample has nothing to do with your reading.
- Review the detected columns, correct individual rows or skip them explicitly. A report can include private content. Cancelling the wizard leaves the library unchanged.
- For advanced files open **Show advanced import options**. Load Characters, Glossary or Nodes before Relationships or Edges. Use a unique external `id` and matching `source` and `target` values for ambiguous names. Original fields remain available in the full backup. The app uses its own UUIDs internally.
- Optional `spoiler_level` values are percentages from 0 through 100. Zero is visible from the beginning. Current Progress reveals rated entries at or below the book's progress. No Spoilers permits only level zero among rated entries. Unrated content requires a per-book choice. Review it under Settings. Full Knowledge reveals everything after a warning.
- Use **Add entity** and the link control to enter facts manually, including explicit relationships across books. Matching names across books always stay separate.
- Export all permitted knowledge, an individual book, the visible graph or the selected entry and its neighbours. JSON, GraphML and separate node and edge CSVs preserve identifiers. PNG uses a flat layout with node and edge identifiers in a PNG text chunk. It is a visual reference. Use a full backup for restoration.

## Controls and reading records

- For the shelf and graph, drag to rotate, right-drag to pan, and scroll or pinch to zoom. With canvas focus, use the arrow keys, Shift + arrows and + or −. Use the title picker, grid, list or 2D explorer for keyboard navigation.
- Press Ctrl + K or Command + K to search locally. Mobile navigation includes the remaining destinations under More.
- The book editor handles tags, collection, rating and dates. Select the heart to manage favourites. Smart lists follow book fields. Custom lists retain their own order and membership.
- Page goals use new pages beyond the highest recorded page of a book. Backtracking and logging the same ending page again do not add pages. Completed-book totals count distinct completed library records by completion date. A session is recorded in local calendar time. Time is summed in seconds before converting to minutes.
- Standard goals cover a day, Monday-to-Sunday week, month or year. Adjust dates for a custom challenge. Pausing a goal suspends its active status and reminders. The totals reflect actual activity within the selected date range.
- The audio panel opens from the waveform icon. Choose a soundscape and press Play. Silent is the default. Rain, fireplace, forest, café and noise effects are synthesised. Soft Piano uses an original Sound-generated instrumental with level adjustment and fades. The welcome illustration was generated for this release. The book-and-nodes logo is included as SVG and PNG.

## Local data and recovery

Backup JSON includes every store and image, spoiler-protected content and preferences. It is unencrypted. Keep it private. Review the file counts and matching IDs before confirming restoration.

| Choice | Effect |
|---|---|
| Skip duplicates | Add new UUIDs and keep existing records, local profile and settings |
| Merge | Add new records and use incoming matching records, profile and settings |
| Replace | Clear and repopulate every store in one transaction |

The public metadata lookup contacts Open Library and its Internet Archive cover hosts. Its response can vary by edition. No private CSV is sent. Browser voices may require a network connection. Use an on-device voice for sensitive notes. The app includes no analytics or advertising.

## Source and development

`app.js` coordinates the views. `database.js` manages versioned stores, UUIDs and transactions. Reading, profile, theme, shelf, graph, import and audio each have their own modules. Supporting code is in `modules/`. The worker parses and validates CSV away from the UI. Three.js and graph physics load on demand. The release includes local browser bundles in `vendor/`.

For source changes use Node.js 24, npm and Python 3. No npm install is needed to run the distributed PWA.

```sh
npm ci
npm run build
npm test
npm run release
```

The build regenerates the templates, licences, browser bundles, offline cache version and standalone HTML. The release command uses Python's standard ZIP library to package an explicit set of files. See [testing](TESTING.md), [known limitations](KNOWN-LIMITATIONS.md) and [third-party licences](THIRD-PARTY-LICENSES.md).

© Copyright 2027 Subin Khullar. All rights reserved.
