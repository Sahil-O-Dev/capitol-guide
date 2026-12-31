# Capitol Guide

Find your members of Congress on a map, then see who they are, how long they have served and what they have recently sponsored.

- Choose the House or Senate, then click a state or use the dropdown. The state stays selected when you switch chambers.
- Open a member for their party, district, service history, official website and newest sponsored bills.
- Every selection has its own URL, so any page can be shared.
- Each page shows when the directory was last updated.

**Built with** Java 21, Spring Boot, Spring Data JPA, PostgreSQL, Flyway, React and TypeScript.

## How it works

```text
Import (on demand or scheduled)
  Congress.gov API → CongressApiClient → MemberPreparationService → MemberImportService → PostgreSQL

Visitor request
  React → MemberController → repositories → PostgreSQL → MemberResponseMapper → JSON
```

Visitors are always served from our database, so the site keeps working when Congress.gov is slow or unavailable.

An import replaces the whole directory in two steps:

1. **Prepare.** `MemberPreparationService` fetches every current member, their details and their sponsored legislation. It checks the records and converts them in memory. Nothing is saved yet.
2. **Save.** `MemberImportService` replaces the saved records in one transaction and records the completion time. Members are matched by Bioguide ID, and members who have left Congress are removed.

A failure in either step leaves the previous directory and its date unchanged. Rate limiting (HTTP 429), server errors and dropped connections are retried three times with increasing delays. The import also stops if Congress.gov returns fewer members than it reports, because a partial list would remove real members.

## Run it locally

You need Java 21, Node.js 22.12 or newer, and PostgreSQL.

1. Create the database once:

   ```sh
   createuser capitol_guide
   createdb --owner=capitol_guide capitol_guide
   ```

2. Import the members. This takes several minutes and needs a free [Congress.gov API key](https://api.congress.gov/sign-up/):

   ```sh
   cd backend
   CONGRESS_API_KEY=your-key ./mvnw spring-boot:run -Dspring-boot.run.profiles=congress-import
   ```

   The program exits when the import finishes. Run it again whenever you want newer records.

3. Build and start the site (macOS or Linux):

   ```sh
   cd frontend
   npm ci
   npm start
   ```

   Open <http://127.0.0.1:8080>. Browsing does not need the API key.

If another program uses port 8080, choose a different one: `PORT=8081 npm start`.

**Frontend development.** For hot reload, run `./mvnw spring-boot:run` in `backend/` and `npm run dev` in `frontend/`. Vite forwards `/api` to the backend. If you set `PORT`, set it for both commands.

### Settings

All settings are environment variables. Keep passwords and keys out of source control.

| Variable | Default | Purpose |
| --- | --- | --- |
| `CONGRESS_API_KEY` | none | Required only for imports |
| `DB_HOST`, `DB_PORT`, `DB_NAME` | `localhost`, `5432`, `capitol_guide` | Database location |
| `DB_USER`, `DB_PASSWORD` | `capitol_guide`, none | Database login |
| `PORT` | `8080` | Web server port |

Flyway creates and updates the tables at startup from the SQL files in `backend/src/main/resources/db/migration`.

## Test it

```sh
cd backend && ./mvnw test
```

Docker must be running. Database tests start their own temporary PostgreSQL container and never touch your saved members. Congress.gov responses are mocked.

```sh
cd frontend
npm run lint
npx playwright install chromium
npm run test:e2e
```

Browser tests use fictional members and do not need the backend. To use an installed Google Chrome instead of downloading Chromium, run `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`.

GitHub Actions runs all of these checks on every push to `main` and every pull request.

## API

| Request | Result |
| --- | --- |
| `GET /api/members?state=Virginia&chamber=Senate` | Members for one state and chamber (`Senate` or `House of Representatives`). No matches returns `[]`; a missing filter returns 400. |
| `GET /api/members/{bioguideId}` | One profile with `terms`, `partyHistory` and `sponsoredBills`. An unknown ID returns 404. |
| `GET /api/refreshes/latest` | When the last successful import finished and how many members it saved. Returns 404 if none is recorded. |
| `GET /api/health` | `{"status":"ready"}` |

Values that Congress.gov does not provide are `null`. A profile's `sourceUpdateDate` is when Congress.gov changed the record, not when we imported it.

## Deploy

The `Dockerfile` builds one image that serves both the website and the API. To run it anywhere, build it and pass the database settings:

```sh
docker build -t capitol-guide .
docker run -p 8080:8080 -e DB_HOST=... -e DB_NAME=... -e DB_USER=... -e DB_PASSWORD=... capitol-guide
```

`render.yaml` sets up the same image on [Render](https://render.com):

1. Create a hosted PostgreSQL database that accepts outside connections. Render's free databases [expire after 30 days](https://render.com/docs/free), so use a paid one or another provider for a lasting site.
2. In Render, create a Blueprint from this repository and enter the database settings when asked.
3. In the GitHub repository settings, add the Actions secrets `CONGRESS_API_KEY`, `DB_HOST`, `DB_NAME`, `DB_USER` and `DB_PASSWORD`.
4. Run the **Refresh data** workflow from the Actions tab to load the members.
5. Set the Actions variable `DATA_REFRESH_ENABLED` to `true` to repeat that import daily.

Render's free web services sleep when idle, so the first visit after a quiet period takes about a minute.

## Limits

- Profiles show up to 10 of the newest bills and resolutions a member sponsored. Amendments, cosponsored bills and votes are not included; each profile links to the full record on Congress.gov.
- The list of bills comes from the newest 250 sponsored items, so a member with a long run of amendments may show fewer than 10.
- Records are only as current as the last import.

## Sources

- Member records, legislation and photos: [Congress.gov API](https://github.com/LibraryOfCongress/api.congress.gov)
- Larger photos when Congress.gov has none: [Images of Congress](https://github.com/unitedstates/images)
- Map boundaries: [U.S. Atlas](https://github.com/topojson/us-atlas), from 2017 Census data
