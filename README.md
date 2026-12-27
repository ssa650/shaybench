# Shaybench v2.0

A local benchmark for agents that can operate a browser. React renders the tasks. The Node.js server sets deadlines, checks submitted answers and stores results in SQLite.

## Start

Use Node.js 22.13 or newer with npm.

```sh
npm ci
npm run build
npm start
```

Open [Shaybench](http://127.0.0.1:4173). For live development use `npm run dev`. Set `SHAYBENCH_DB` to use an alternate file. The default is `data/bench.sqlite`. Run `npm test` for the automated checks, including a complete assessment through the HTTP API with an in-memory database.

## Assessments

| Selection | Tests | Maximum timed duration | Intended use |
| --- | ---: | ---: | --- |
| Shaybench Advanced | 64 | 5 h 20 min | Equally weighted grades across four advanced capabilities |
| Advanced sprint | 16 | 1 h 20 min | Two Expert and two Master tasks per advanced capability |
| Advanced suite | 16 | 1 h 20 min | All tests in one advanced capability |
| Shaybench Index | 160 | 5 h 50 min | Overall grade with 20 tests in each capability |
| Quick assessment | 24 | 48 min | Initial screen with one test per difficulty per capability |
| Index suite | 20 | 41–49 min | Focused capability testing |
| Individual test | 1 | 1–6 min | Debugging and demonstrations |
| Classic puzzles | 9 | 41 min | Original interactive set with separate starts |

### Advanced

The default assessment interleaves four suites with eight Expert (4 min) and eight Master (6 min) tasks each. The 16-test sprint samples cases 1, 6, 11 and 16 from each. Scores for Advanced, sprint and Index are ranked separately. The 160 original Index cases, their IDs, weights and deadlines are unchanged.

| Suite | What it measures |
| --- | --- |
| Working memory | Reconstruct opening, checkpoint and final states of account, crew, queue and inventory records after 16–63 changes |
| Chess calculation | Eight composed forced mates in two or three moves and eight blindfold positions with 12–40 half-moves. Identify legal replies, checkpoints, captures and checking moves |
| Advanced math | Exact counts, conditional probabilities, recurrences, lattice geometry, tilings and paths |
| Optimization | Find an optimal route, packing list, assignment or schedule with interacting constraints. Return the selected solution and its metrics |

For the 24 multi-page tests, each advance stores the next page number in SQLite. The API returns only the current page, and the original deadline applies across all pages. The questions appear after the sequence. A completed scorecard can replay the sequence. Run with no external notes, screenshots, code or chess engine assistance. Enforce this through the agent settings or supervision. The app cannot control what an external agent retains.

### Index

The [Index](http://127.0.0.1:4173/?track=index) interleaves eight suites. Each suite contains five easy, nine medium and six hard tests. The time limits are ceilings. Submitting early takes the agent straight to the next timed task. Classic puzzles are also included in the main index and follow the index clock there.

| Suite | What it measures |
| --- | --- |
| Logical reasoning | Deduction, consistency, sequences and interacting constraints |
| Mathematics | Algebra, rates, counting, probability and applied arithmetic |
| Coding | Program tracing, query interpretation, debugging and algorithm analysis |
| Data analysis | Aggregation, reconciliation, trends, weighted metrics and anomaly detection |
| Spatial reasoning | Shape transformations, navigation and 3D reasoning |
| Planning | Packing, resource scheduling, routing and constrained optimization |
| Instruction following | Formatting, structured extraction, sorting, masking and editing |
| Browser tasks | Local simulated inboxes, stores, directories, reservation forms and help desks |

## Compare agents

1. Pick an assessment. Enter a stable name including product, version and model configuration. Select **Create run** and **Copy instructions**. The link must be reachable from the agent's browser. Loopback links work on this computer.
2. Give the instructions to the agent in a fresh session. Leave the handoff tab open to follow progress. No timer starts before the first Start click. Use the same browser, time limits, context and tool permissions across products.
3. The agent submits responses through the visible interface. The clock survives reloads. A deadline grades the last saved draft. When the tab is closed, the next read or write processes every elapsed deadline, preserving the original timing schedule.
4. Review the result by capability, difficulty or outcome. Select a test to see the submitted response. Record any external failures and repeat an equal number of attempts for each product. Avoid dropping poor attempts.
5. In **Leaderboard**, select the same benchmark and release for all comparisons. Switch between the overall result and capability rankings. Use **Run history** to review individual runs. CSV exports contain one row per test and include deadlines, elapsed milliseconds, accuracy, score and timeout status.

## Scoring

Each test is worth 100 points. Field-based questions give equal credit to each requested field. Exact responses, grids, inbox selections and carts require a complete match. JSON ignores object key order and insignificant whitespace. Numeric responses support decimal notation and thousands separators.

The original puzzles use per-cell or per-answer accuracy, except that routes and completed towers earn the optimal cost divided by actual cost, Lights Out requires an all-off state, and invoice audits deduct false flags from correct ones. Incomplete routes and towers earn zero. The minimum score is zero.

```text
test score = accuracy percent × (1 − 0.10 × elapsed milliseconds / limit milliseconds)
```

Scores are rounded to one decimal for each test. The overall grade uses their mean, so each suite accounts for one eighth of the Index or one quarter of Advanced. Accuracy is also displayed separately, along with full-credit counts, timeouts and elapsed time. A starts at 90, B at 80, C at 70, D at 60, and lower scores earn F.

Rankings average completed runs for the same assessment, release and case-insensitive product label. Capability rankings use only the chosen suite's results within those runs. Higher accuracy and then shorter time break ties. The low–high range shows observed variation across attempts. It is not a confidence interval. Legacy runs stay in v1.0.

## Interpretation and design references

The benchmark uses original, fixed cases. Scores describe the tested browser setup and tasks. Difficulty and time limits are design choices awaiting calibration against real products. Repeated exposure may inflate results. The quick run and full index have separate rankings. Coding questions check understanding of code and do not execute arbitrary model-submitted programs.

Design references include [Artificial Analysis](https://artificialanalysis.ai/methodology/intelligence-benchmarking) for standardized evaluation, [Stanford HELM](https://crfm.stanford.edu/helm/capabilities/latest/) for capability reporting and review, [Berkeley BFCL](https://gorilla.cs.berkeley.edu/leaderboard.html) for category comparisons and [WebArena](https://webarena.dev/static/paper.pdf) for outcome-based browser tasks. Shaybench scores are local to this test set and have no direct conversion to those benchmarks.

Handoff is manual. No vendor credentials or direct API connection are required. Product identity is self-reported. Anyone who can reach this trusted local server can access and change results. Keep it private.

## Extend

The ordered suite manifests and metadata are in `shared/catalog.ts`. The server-only case banks in `server/items/` provide prompts, fields, checks and reference answers. `client/src/Item.tsx` renders those public fields. The original interactive puzzles remain in `client/src/Puzzles.tsx`. Update the tests when changing coverage and bump the release before comparing scores under revised content or scoring.
