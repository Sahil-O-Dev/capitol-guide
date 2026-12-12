# Capitol Guide

A website to help people discover and learn about their congressional representatives.

Explore congressional delegations on an interactive U.S. map, switch between the House and Senate, and open individual profiles. Each selection has a shareable URL. Member records come from the Spring Boot API backed by PostgreSQL.

## Run the directory locally

Start PostgreSQL with the `capitol_guide` database. On this Mac, open Postgres.app. For a new installation, follow **Local database requirements** and **Import congressional members** below. Existing saved members are ready to browse.

With Java 21 and Node.js 22.12+ installed, run `npm ci` once from `frontend/`. Then run **`npm start`** from that directory on macOS or Linux. Open [Capitol Guide on localhost](http://127.0.0.1:8080/) after Spring reports that it has started. This builds the website and starts one local server for both the page and member requests. Set `DB_PASSWORD` if your database requires a password. Only a live Congress.gov fetch requires `CONGRESS_API_KEY`.

Choose House or Senate and select a state. Its member portraits replace the map. Use the chamber switch to keep browsing the same state, or select **Map** to choose another.

For frontend development with hot reload, start Spring Boot from `backend/` with `./mvnw spring-boot:run`, then run `npm run dev` in `frontend/`. Vite proxies `/api` to port 8080. If a lookup returns HTTP 502, check that PostgreSQL is running and the Spring API responds at [the health endpoint](http://127.0.0.1:8080/api/health).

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

From `backend/`, using Java 21, run `./mvnw test` with PostgreSQL running and database credentials set as needed. Tests use mocked Congress.gov responses. Leave `congress-import` and `congress-preview` profiles disabled during tests.

Tests cover detail mapping, stable-ID pairing, preparation failures, runner ordering, pagination, database persistence, history filtering/order, and rollback after a database constraint failure. MockMvc controller tests check profile JSON, HTTP 404, empty histories, and the existing list contract. API responses are mocked and test member records are fictional. Most database tests roll back their changes; the transaction-failure test commits a fictional seed record and removes it in cleanup. Prefer a dedicated test database by overriding `SPRING_DATASOURCE_URL` and, if needed, `SPRING_DATASOURCE_USERNAME` and `SPRING_DATASOURCE_PASSWORD`.

## Local database requirements

The backend requires Java 21 and a running PostgreSQL server.

The local configuration expects:

- PostgreSQL at `localhost:5432`
- A database named `capitol_guide`
- A login role named `capitol_guide` with permission to connect to the database and create tables in its schema
- A `DB_PASSWORD` environment variable containing that role's password when password authentication is configured

If a password is required, set `DB_PASSWORD` in the environment of whichever process runs the application or integration tests. In IntelliJ, application and test run configurations may need this setting separately. Keep the password out of source control.

Flyway applies versioned SQL migrations when the application starts. Hibernate validates that the resulting schema matches the Java entities.

Database integration tests use the configured PostgreSQL database; see the test section above for their data handling.

Create the role and database before the first backend startup.
