export default function Sources({ back }: { back: string }) {
  return (
    <main id="main" className="wrap interior sources">
      <a className="back-link" href={back}>
        ← Back to the atlas
      </a>
      <h1>
        Sources <em>&amp; records.</em>
      </h1>
      <section>
        <h2>Member directory</h2>
        <div>
          <p>
            Member records come from Congress.gov. When Congress.gov lacks a large photo, Capitol
            Guide also checks Images of Congress using the member’s Bioguide ID. Each profile
            credits the displayed photo.
          </p>
          <a className="text-action" href="https://www.congress.gov/members">
            Congress.gov member directory ↗
          </a>
        </div>
      </section>
      <section>
        <h2>Sponsored legislation</h2>
        <div>
          <p>
            Profiles list the bills and resolutions a member introduced most recently, as recorded
            by Congress.gov. Amendments and cosponsored bills are not included. Sponsoring a bill
            does not mean that it became law.
          </p>
        </div>
      </section>
      <section>
        <h2>Record dates</h2>
        <div>
          <p>
            The bottom of each page shows when Capitol Guide last updated its whole directory. If an
            update fails, the previous records stay in place. Each profile also shows when
            Congress.gov last changed that member’s record.
          </p>
        </div>
      </section>
      <section>
        <h2>Map boundaries</h2>
        <div>
          <p>
            The atlas uses the U.S. Census Bureau’s 2017 cartographic state boundaries from U.S.
            Atlas. Alaska and Hawaii appear as insets. The state selector also includes the District
            of Columbia and the five inhabited territories.
          </p>
          <a className="text-action" href="https://github.com/topojson/us-atlas">
            U.S. Atlas map data ↗
          </a>
        </div>
      </section>
    </main>
  )
}
