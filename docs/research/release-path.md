# From an empty repo to a release live in production

Research for [#6](https://github.com/LordOfTheMeeples/FerryFrenzy/issues/6), checked 2026-12-30.

**In short:** the site, the Games' storage, the registry and the SDK are all live, and two Games already use them. Ferry Frenzy's repo has none of its own wiring yet. Three owner steps unblock it: let its CI read the SDK, give it Azure deploy access, and choose whose workflows it runs.

Each source is marked **[live]** (checked against GitHub, storage or the API), **[code]** (read in the source, not run) or **[read]** (a doc or issue says so). `P` is `LordOfTheMeeples/Platform` at `c3c1161`; `game-repo.md` and `your-first-game.md` are in its `docs/authoring/`.

"Owner" means the owner's decision or account. The local `gh` login has admin on the repos, so an agent could technically do some of these; that isn't permission to.

## The steps

| # | Step | Who | In place? | Source |
|---|---|---|---|---|
| 1 | **Build on SDK 0.6.x** (`"^0.6.0"`), the site's minor. Check again just before the first deploy. | Agent | **Yes.** 0.6.0 is published and is the newest `sdk-v` tag. Both live Games were built on it. | [live] [publish run](https://github.com/LordOfTheMeeples/Platform/actions/runs/44054472912), P's tags, both `game.json` files in prd storage |
| 2 | **Give the local `gh` login `read:packages`**: `gh auth refresh -s read:packages`, approved in a browser. Needed for `npx … meeples new` and every local `npm install`. | Owner | **No.** The scopes are `gist, read:org, repo, workflow`. | [live] `gh auth status`; [read] `game-repo.md`, Installing it |
| 3 | **Make the starter Game** in a new empty folder with `meeples new`, then copy it into this repo. The command refuses any folder that isn't empty. Only `README.md` collides; `AGENTS.md` and `docs/` stay. Remember the dotfiles (`.npmrc`, `.gitignore`, `.gitattributes`, `.github/`). Rename Twenty-One and commit `package-lock.json`. | Agent, after 2 | Template: yes. Here: not started. | [code] P `packages/kit/src/new.ts`, `packages/kit/template/` |
| 4 | **Let this repo's CI install the SDK:** organization → Packages → `sdk` → Package settings → Manage Actions access → Add repository → `FerryFrenzy`, role Read. Once per repo. Without it, `npm ci` fails with 403 `read_package`. | Owner | **Unconfirmed**; assume no. It can't be read without `read:packages`. It works for both existing Games. | [live] Liar's Dice CI [refused](https://github.com/LordOfTheMeeples/LiarsDice/actions/runs/43607448540), later [passing](https://github.com/LordOfTheMeeples/LiarsDice/actions/runs/44055697418); [read] `game-repo.md`, CI |
| 5 | **Choose the workflows.** (a) Open P's shared `game-ci.yml` and `game-deploy.yml` to the organization, through Terraform in the Infrastructure repo; or (b) keep workflows of our own, as both existing Games do. | Owner decides; agent writes the files | **Shared ones closed** (`access_level: none`), and neither has ever run. The template's CI calls `game-ci.yml`, so it fails as generated until (a) is done. | [live] P's Actions access setting and run lists; [read] `game-repo.md`, CI |
| 6 | **Write `ci.yml` and `deploy.yml`.** The template has no `deploy.yml`. For (b), Liar's Dice is the one-package model. | Agent, after 5 | No | [code] template; LiarsDice `.github/workflows/` |
| 7 | **Give this repo deploy access**, by Terraform in the owner's Infrastructure repo: a line for the repo in `lordofthemeeples_game_repositories`. That makes, for `dev` and `prd`, a federated credential on the existing Games deploy identity, and a GitHub environment limited to `main` with six variables: `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `AZURE_CLIENT_ID_GAMES`, `GAMES_STORAGE_ACCOUNT`, `GAMES_CONTAINER`, `API_ORIGIN`. No secrets. The ids it needs: owner `356675204`, repository `1518232905`. | Owner | **No:** this repo has no environments. The storage and identities exist, and both existing Games have all six variables in both environments. | [live] environments and variable names of the three repos, this repo's OIDC subject; [read] the Terraform, from [P#143](https://github.com/LordOfTheMeeples/Platform/issues/143) |
| 8 | **Build the Game, with its shelf:** tagline, blurb, Seats and play time in words, plus a `box` and a `contents` image (SVG, PNG or WebP, with sizes) in `art/`. Tokens are optional. A release with no shelf, or with an image missing, is refused. The template has placeholder SVGs. | Agent; owner approves words and art | No | [read] `game-client.md`, The shelf; [live] both Games' shelves in prd |
| 9 | **Try it on a local site:** `npm run site -- --preview` runs the real API and PWA with a sign-in link per Player. It needs no Azure, database or platform checkout. | Agent; owner plays | Tool: yes, in the SDK | [read] `game-repo.md`, Trying it on a local site; not run here |
| 10 | **Deploy to `dev` in preview.** Run the Deploy workflow by hand from `main`. It tests, builds, uploads to `<game id>/<sha>/`, points the Game's line in `games.json` at it, and waits for the API. No platform deploy. **The first deploy adds the registry line**; nobody edits the file by hand. | Agent, once 4 to 7 are done | Path proven by both Games | [live] Liar's Dice [dev run](https://github.com/LordOfTheMeeples/LiarsDice/actions/runs/44055877521), dev registry; [read] `game-repo.md`, Deploying |
| 11 | **Deploy to `prd` in preview**, same commit. Only the site's owner can set up a Match; others can join by link. | Owner's word; agent may run it | Path proven: Liar's Dice is there now, in preview | [live] [prd run](https://github.com/LordOfTheMeeples/LiarsDice/actions/runs/44163465037), prd registry and `GET /games`; [code] P `packages/protocol/src/games.ts` |
| 12 | **Release to everyone:** deploy to `prd` again with `preview` off. The same commit uploads nothing; only the line changes. | Owner's word; agent may run it | GoA2 is public this way | [live] prd registry; [read] `game-repo.md`, Deploying |

**Rolling back** (agent, on the owner's word): run Deploy with `version` set to an earlier SHA. It skips tests and build and only rewrites the line. GoA2 did it on dev in about a minute ([run](https://github.com/LordOfTheMeeples/GuardsOfAtlantisII/actions/runs/43643466679) [live]; timing [read] in [P#139](https://github.com/LordOfTheMeeples/Platform/issues/139)). Two cautions:

- **Preview is reset by every run, rollbacks included.** The documented caller and Liar's Dice default `preview` to on, so rolling back a public Game without unticking it hides the Game from everyone but the owner. [code] P `packages/game-release/src/deploy.ts`
- **It doesn't undo data.** Open Matches are rebuilt on whichever version is live, and one whose Record no longer fits can't be opened. [read] P ADR 0008

**If the site moves to SDK 0.7 first,** it will refuse a 0.6 release. Move the SDK range, test and build again. [read] `game-repo.md`, SDK versions

## Owner steps to start early

None has a long technical wait. Liar's Dice had its CI access the day its repo was made, and its environments within 18 hours [live]. The wait is for the owner's attention, so do these before building starts:

1. **SDK access for this repo's CI** (step 4). Blocks the first green CI run. ModernArt also has no environments, so do both repos in one sitting if it is to be built too.
2. **`read:packages` on the local login** (step 2). Blocks step 3.
3. **The workflow choice** (step 5). Blocks `ci.yml`.
4. **The Terraform change** (step 7). The largest owner step, but it blocks only the first dev deploy.

## Question for the owner

**Shared workflows, or our own?** Recommendation: start with our own, copied from Liar's Dice, since those are proven in both environments and need no platform change. The shared ones mean less to maintain, but have never run. Also, `game-deploy.yml` runs only the typecheck and `meeples test` before deploying: it has no `checks` input, so golden Records, fuzzing and smoke tests would not gate a deploy. [code] P `.github/workflows/game-deploy.yml`

## Where the docs disagree with the live state

| Doc | Says | Live |
|---|---|---|
| P `README.md`, Status | Azure resources "aren't made yet" | Both environments are up and serving Games; [P#28](https://github.com/LordOfTheMeeples/Platform/issues/28) is closed |
| P `README.md`, The SDK | Current release is 0.3.2 | 0.6.0 |
| P `README.md`, Cutting a release | Stay on `0.x` "until a second Game has been built outside this repo" | Two are built and deployed; the SDK is still 0.x |
| GoA2 `README.md`, Deploying | "Waiting on the owner" for Azure | Deployed to dev and prd on 2026-11-20 |
| LiarsDice `README.md`, CI and Deploying | Written as if SDK access and the environments may still be missing | Both work |
| P ADR 0008 | A release's default exports are `GameServerManifest` and `WebRules` | `game-repo.md` says `ServerGame` and the Game itself; follow `game-repo.md` |
| P#143, original body | Credential subject `repo:TylerSiegrist/<game repo>:environment:<env>` | The subject carries the organization's name and numeric ids: `repo:LordOfTheMeeples@356675204/FerryFrenzy@1518232905:environment:<env>` |

`game-repo.md` was right on every point checked, including that the shared workflows are still closed.

## Not verified

- Whether `sdk` already admits this repo, and the package's own settings: they need `read:packages`. 0.6.0's publication is confirmed from run logs instead.
- The Infrastructure repo's Terraform: known only from P#143's comments, not opened.
- The Azure roles and credentials themselves: known from P#143 and from successful sign-ins in deploy runs.
- `meeples new`, `meeples site` and the shared workflows: read, not run.
