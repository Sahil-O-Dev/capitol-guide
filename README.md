# Capitol Guide

A website to help people discover and learn about their congressional representatives.

Explore congressional delegations on an interactive U.S. map, switch between the House and Senate, and open individual profiles. Each selection has a shareable URL. Member records come from the Spring Boot API backed by PostgreSQL.

## Run the directory locally

1. Set up PostgreSQL as described under **Local database requirements** and import members once using **Import congressional members** below.
2. For ordinary browsing, start the backend from `backend/` with Java 21, `DB_PASSWORD` and `CONGRESS_API_KEY` set. Run `./mvnw spring-boot:run` with the import profile disabled. The API listens on port 8080.
3. In a second terminal, open `frontend/`. With Node.js 22.12+ from the 22.x line or a newer supported LTS release, run `npm ci` followed by `npm run dev`. Open the local URL Vite prints. Vite forwards requests under `/api` to Spring Boot.
4. Choose a chamber, then select a state on the map or in the state selector. Open a portrait to see the member’s profile. Switching chambers keeps the selected state.

From `frontend/`, run `npm run lint` and `npm run build` to check the frontend and generate the production files in `dist/`. A deployment must route `/api` on the same origin to the backend. The frontend requires no API key.

Run browser regression tests from `frontend/` with `npx playwright install chromium` followed by `npm run test:e2e`. If Google Chrome is already installed, `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` works on macOS and Linux. These tests start a separate Vite server and intercept member requests with fictional records.

The map uses [U.S. Atlas state boundaries](https://github.com/topojson/us-atlas) derived from 2017 Census cartographic data. The profile links to the member’s legislation on Congress.gov. Individual bill lists and the last successful local import timestamp are not exposed by the current API.

## Member list API

With the backend running on port 8080 and member summaries already imported, request:

```text
http://localhost:8080/api/members?state=Virginia&chamber=Senate
http://localhost:8080/api/members?state=Virginia&chamber=House%20of%20Representatives
```

Both `state` and `chamber` are required; omitting either returns HTTP 400. Use the state name and chamber exactly as stored, such as `Virginia`, `Senate`, or `House of Representatives`. `%20` encodes a space in the URL.

The endpoint returns a JSON array of matching members from our database. No matches returns `[]`. Each member includes `bioguideId`, `name`, `partyName`, `state`, `chamber`, `district`, `imageUrl`, and `imageAttribution`; unavailable values can be null. Visitor requests do not trigger a Congress.gov import.

The importer stores `officialWebsiteUrl`, `currentMember`, and `sourceUpdateDate` from each member's detail response. These fields are included in the profile response below; the list response keeps its existing fields.

## Member profile API

With the backend running, request a saved member by Bioguide ID:

```text
http://localhost:8080/api/members/{bioguideId}
```

Replace `{bioguideId}` with an ID from the member list. A saved ID returns HTTP 200 with one profile object; an unknown ID returns HTTP 404.

The profile contains the list fields plus `chamberStartYear`, `officialWebsiteUrl`, `currentMember`, `sourceUpdateDate`, `terms`, and `partyHistory`. Histories are read from the database and ordered by start year, then row ID. Missing histories return empty arrays. Optional values, including a missing end year, can be null. `sourceUpdateDate` is Congress.gov's record update time, not our import time.

The importer saves terms and party history with each member. Profile requests read these saved records from PostgreSQL.

## Import congressional members

Set `DB_PASSWORD` and `CONGRESS_API_KEY` in the backend process environment. Obtain a Congress.gov API key from the [official signup page](https://api.congress.gov/sign-up/). Keep both values out of source control, frontend code, and logs.

From `backend/`, using Java 21, run:

```sh
./mvnw spring-boot:run -Dspring-boot.run.profiles=congress-import
```

This starts the application, applies pending migrations, and runs the importer against the real Congress.gov API. It writes to the configured PostgreSQL database. Normal startup without this profile does not import members.

The import has two stages:

1. Fetch summaries with `currentMember=true`, then fetch details for each summary's Bioguide ID. Check that the IDs match and combine the fields into `Member` objects in memory.
2. After all members are prepared, save them together in one database transaction. Existing members are updated using their Bioguide IDs.

A failed request (including HTTP 429 rate limiting), mismatched/missing ID, or mapping error stops preparation before any member writes. Database runtime failures roll back the save transaction. Errors propagate; automatic retries are not implemented. A missing or blank source date is stored as null; a malformed date aborts preparation. `sourceUpdateDate` is Congress.gov's record update time, not the time of our last successful import.

The client requests up to 250 summaries per page and advances the offset by 250 while the response reports another page. This is the [documented maximum page size](https://github.com/LibraryOfCongress/api.congress.gov#limit-and-offset). Member detail requests are separate requests. A complete refresh removes members missing from the incoming snapshot and replaces saved histories transactionally. The importer rejects empty snapshots and duplicate IDs.

## Backend tests

From `backend/`, using Java 21, run `./mvnw test` with PostgreSQL running and `DB_PASSWORD` and `CONGRESS_API_KEY` set. Tests do not call Congress.gov; the API key may be a dummy value. Leave `congress-import` and `congress-preview` profiles disabled during tests.

Tests cover detail mapping, stable-ID pairing, preparation failures, runner ordering, pagination, database persistence, history filtering/order, and rollback after a database constraint failure. MockMvc controller tests check profile JSON, HTTP 404, empty histories, and the existing list contract. API responses are mocked and test member records are fictional. Most database tests roll back their changes; the transaction-failure test commits a fictional seed record and removes it in cleanup. Prefer a dedicated test database by overriding `SPRING_DATASOURCE_URL` and, if needed, `SPRING_DATASOURCE_USERNAME` and `SPRING_DATASOURCE_PASSWORD`.

## Local database requirements

The backend requires Java 21 and a running PostgreSQL server.

The local configuration expects:

- PostgreSQL at `localhost:5432`
- A database named `capitol_guide`
- A login role named `capitol_guide` with permission to connect to the database and create tables in its schema
- A `DB_PASSWORD` environment variable containing that role's password

Set `DB_PASSWORD` in the environment of whichever process runs the application or integration tests. In IntelliJ, application and test run configurations may need this setting separately. Keep the password out of source control.

Flyway applies versioned SQL migrations when the application starts. Hibernate validates that the resulting schema matches the Java entities.

Database integration tests use the configured PostgreSQL database; see the test section above for their data handling.

Create the role and database before the first backend startup.
