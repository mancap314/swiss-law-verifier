# Swiss Law Verifier

**Offline, deterministic trilingual quality-assurance tool for Swiss legislative drafts (DE / FR / IT).**

Designed for legislative drafters and parliamentary editorial services (*Redaktionskommission / Parlamentsdienste / Bundeskanzlei*) reviewing unpublished bills, ordinances, and final-vote texts (*Schlussabstimmungstexte*).

## Quick Start (Zero Installation)

1. Open [`index.html`](index.html) directly in any modern browser (Chrome, Edge, Firefox, Safari) by double-clicking it. No web server, Node.js, or internet connection is required.
2. Paste draft text in **1, 2, or 3 official languages** (German, French, Italian) — or drag-and-drop plain `.txt` or Fedlex **Akoma Ntoso `.xml`** files directly onto each pane.
3. Click **Run Verification** (or press `Ctrl+Enter` / `Cmd+Enter`).
4. Export the review memo as **Markdown**, **JSON**, or **Print / PDF**.

*(Tip: use the **Sample** dropdown to test five preloaded cases, including real verified Swiss federal/cantonal examples and a clean draft.)*

## Privacy & Security

- **100% Offline:** All analysis runs locally in browser memory using pure JavaScript.
- **Zero Network Calls:** Enforced by a strict Content-Security-Policy (`connect-src 'none'`). No CDNs, no external fonts, no analytics, no cookies, and no AI/LLM APIs.
- **No Server / No CORS:** The offline repealed-SR lookup table (`repealed_sr.js`) is loaded as a local script so the application works identically over `file://` on air-gapped or restricted workstations.

## Checks Performed (10 Deterministic Classes)

| # | Check Class | What It Detects |
|---|---|---|
| 1 | `impossible_date` | Calendar-impossible dates (`DD.MM.YYYY` and DE/FR/IT named months, leap-year aware, e.g. *31. September*, *29. Februar 2023*, *31 settembre*) |
| 2 | `repeated_word` | Consecutive duplicated words (with DE/FR/IT whitelists for valid idioms such as Italian *"via via"*) |
| 3 | `repealed_sr` | References to **3,059 strictly repealed federal SR/RS numbers** (Fedlex snapshot) plus outdated enactment dates of major totally revised federal acts (e.g. 1992 DSG, 1998 EnG, 1970 OBG), skipping explicit abrogation/transitional clauses |
| 4 | `structural_missing` | Missing articles (`Art. N`) or numbered paragraphs (`Abs. / al. / cpv.`) across the provided language versions |
| 5 | `numeric_monetary_mismatch` | Divergent monetary amounts (`CHF` / `Fr.`) or percentages (`%`) in aligned paragraphs |
| 6 | `duration_unit_mismatch` | Divergent durations or time-unit swaps (days / weeks / months / years, including number words 1–12 such as *vier Monaten* vs. *quattro anni*) |
| 7 | `working_vs_calendar_days` | *Arbeitstage / jours ouvrables / giorni lavorativi* in one language vs. plain calendar days in another |
| 8 | `minmax_boundary_flip` | Min vs. Max inversions (*mindestens / au moins / almeno* vs. *höchstens / sino a / au plus*) and strict (`>`) vs. inclusive (`≥`) boundary flips on the same number |
| 9 | `modal_logic_flip` | Deontic modal flips (`OBLIGATION` *muss/doit/deve* vs. `PERMISSION` *kann/peut/può* vs. `PROHIBITION` *darf nicht*) and explicit `AND` vs. `OR` flips |
| 10 | `gross_net_incl_excl` | Gross vs. Net (*brutto/brut/lordo* vs. *netto/net/netto*) and Inclusive vs. Exclusive (*einschliesslich/y compris* vs. *ausgenommen/hors TVA/escluso*) flips |

Each finding also includes an expandable **Lean 4 theorem snippet** compatible with `SwissLawAudit.lean` (`by decide`).

## Files

- `index.html` — Application shell (4-language UI: EN / DE / FR / IT, strict CSP)
- `style.css` — Institutional light/dark theme + print stylesheet
- `engine.js` — Deterministic verification engine & Akoma Ntoso XML extractor
- `repealed_sr.js` — Offline Fedlex snapshot of 3,059 repealed federal SR numbers + superseded dated acts

## Scope & Limitations

Automated deterministic checks are designed to catch high-signal drafting defects quickly before publication. They complement — and do not replace — legal and linguistic review (*Rechts- und Sprachprüfung*). Because the repealed-SR catalog is an offline snapshot (December 2026), it should be refreshed periodically from Fedlex SPARQL.
