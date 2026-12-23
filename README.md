# CERIDIAN

CERIDIAN imports a public list of dog breeds and counts the sub-breeds of each breed. It has two parts:

- **An API** in Python to start an import and to list the counts.
- **A page** in the browser with a start button and a table.

It is a small example of an app on two frameworks: [KYCKR](https://github.com/d31ma/KYCKR) runs the server and [KWYCKR](https://github.com/d31ma/KWYCKR) builds the page. The page uses [DuVay](https://github.com/d31ma/DUVAY) components. The data is in one SQLite file. The list comes from the [Dog API](https://dog.ceo/dog-api/).

The first version of this project was a Python script (`python main.py`). It is in the git history, up to commit `79ae424`.

## Install

You need:

- [Bun](https://bun.sh/) 1.4 or newer, Node.js, and Python 3.11 or newer (`python3`)
- Three programs, built from the `develop` branch of their projects, because there is no release with these features yet:
  - `yckr`, the launcher, from [YCKR](https://github.com/d31ma/YCKR): `cargo build --release --locked -p yckr --bin yckr`
  - `kwyckr` from [KWYCKR](https://github.com/d31ma/KWYCKR): `cargo build --release --locked -p kwyckr-cli`
  - `kyckr` from [KYCKR](https://github.com/d31ma/KYCKR): `cargo build --release --locked -p kyckr-cli --bin kyckr --features shipped`

Put `yckr` on your `PATH`. Tell the scripts of this project where the other two files are:

```bash
export KWYCKR_PATH=/path/to/kwyckr KYCKR_PATH=/path/to/kyckr
```

```bash
bun install
```

## Run

```bash
bun run start
```

Open <http://127.0.0.1:8080> and choose **Start the import**. The server does not watch the files. Start it again after you change the code. The first start of the server makes the file `data/breeds.db`. The saved breeds stay there after a restart.

> **There is no sign-in.** Everyone who can reach the server can start an import. The server listens only on your own computer (`127.0.0.1`). Add a sign-in before you open it to a network.

## Use the API

| Route | What it does | Answer |
| --- | --- | --- |
| `POST /breed-imports` | reads the list and saves it | `201` and `{"imported": 2}` |
| `GET /breed-counts` | lists all saved breeds by name | `200` and `{"breeds": [{"breed": "hound", "count": 7}, ...], "total": 2}` |

```bash
curl -X POST http://127.0.0.1:8080/breed-imports
```

- Each breed is saved once. A new import changes its count.
- A breed that is no longer in the public list stays saved.
- An import saves all breeds or none.

### Errors

An error answer has a `code` and a `message`. A failed import changes nothing in the database.

| Status | Code | When |
| --- | --- | --- |
| `502` | `breed-source-failed` | the Dog API cannot be reached or answers with an error |
| `502` | `breed-answer-rejected` | the answer is not a list of breeds, or it is larger than 256 KiB |
| `504` | `breed-source-slow` | the Dog API needs more than 10 seconds |
| `500` | `unexpected-error` | the server failed, for example because the database file is damaged |

The address of the list and the time limit are in `server/application.json`. A new address needs its host in `outgoing.hosts` too.

## Test

```bash
bun run test
```

This runs the unit tests of the page and the server. Then it starts the app with an empty SQLite file and a small fake breed service, and calls every route. No test calls the real Dog API.

The browser test needs Chromium once:

```bash
bunx playwright install chromium
```

```bash
bun run test:browser
```

## Project layout

| Path | Content |
| --- | --- |
| `server/` | controllers, services, models, errors and tests of the API |
| `server/helpers/BreedDownload.py` | the program that reads the list, with a time limit and a size limit |
| `client/` | the page, its components and its service |
| `database/schema.sql` | the table for the breeds |
| `tests/` | tests of the running app, of the download program and of the project files |
| `vendor/duvay/`, `ui/` | the DuVay source and the copied `w-alert` component |
| `scripts/yckr.ts` | makes the SQLite file and calls `yckr` with your local builds |
| `scripts/duvay.mjs` | builds the DuVay files in `client/shared/assets/duvay` (`bun run duvay`) |

## State

A finished example, not a product.

- The app runs on your own computer. It has no sign-in and no deployment.
- The tests ran on macOS. They did not run on Linux or Windows.
- KYCKR and KWYCKR have no release with the features used here, so you build them yourself.
- GitHub runs only the tests of the download program and of the project files. The other tests need those programs, so run them on your computer.

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md).

## Licence

[MIT](LICENSE). DuVay has its own MIT licence in `vendor/duvay/LICENSE`.
