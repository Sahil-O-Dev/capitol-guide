import { expect, test } from '@playwright/test'

const representative = {
  bioguideId: 'DEV001',
  name: 'Example, Riley',
  state: 'Virginia',
  chamber: 'House of Representatives',
  district: 1,
  partyName: 'Test party',
  imageUrl: null,
  imageAttribution: null,
}
const senator = {
  ...representative,
  bioguideId: 'DEV002',
  name: 'Example, Morgan',
  chamber: 'Senate',
  district: null,
}

test.beforeEach(async ({ page }) => {
  await page.route('**/api/refreshes/latest', (route) => route.fulfill({ status: 404 }))
})

test('map selection and chamber switch preserve the state through profile navigation', async ({
  page,
}) => {
  await page.route('**/api/members?*', (route) => {
    const params = new URL(route.request().url()).searchParams
    expect(params.get('state')).toBe('Virginia')
    const chamber = params.get('chamber')
    expect(['Senate', 'House of Representatives']).toContain(chamber)
    return route.fulfill({ json: [chamber === 'Senate' ? senator : representative] })
  })
  await page.route('**/api/members/DEV002', (route) =>
    route.fulfill({
      json: {
        ...senator,
        chamberStartYear: 2021,
        currentMember: true,
        sourceUpdateDate: '2025-04-12T12:00:00Z',
        officialWebsiteUrl: 'https://example.org',
        partyHistory: [],
        sponsoredBills: [],
        terms: [
          {
            memberType: 'Senator',
            congress: 117,
            stateName: 'Virginia',
            startYear: 2021,
            endYear: 2023,
          },
        ],
      },
    }),
  )
  await page.goto('/')
  await page
    .locator('path.state')
    .filter({ has: page.locator('title', { hasText: /^Virginia$/ }) })
    .click()
  await expect(page.getByRole('heading', { name: 'Riley Example' })).toBeVisible()
  await page.getByRole('radio', { name: 'Senate' }).check()
  await expect(page.getByLabel('State or territory')).toHaveValue('Virginia')
  await expect(page.getByText('Riley Example')).toHaveCount(0)
  await page.getByRole('link', { name: /Morgan Example/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Morgan Example')
  await expect(page.getByText('April 12, 2025')).toBeVisible()
  await expect(page.getByText('2021–2023')).toBeVisible()
  await expect(page.getByRole('link', { name: /Congress.gov record/ })).toHaveAttribute(
    'href',
    'https://www.congress.gov/member/_/DEV002',
  )
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Morgan Example' })).toBeVisible()
  await page.getByRole('link', { name: /Back to the directory/ }).click()
  await expect(page.getByRole('radio', { name: 'Senate' })).toBeChecked()
  await expect(page.getByRole('heading', { name: 'Virginia delegation' })).toBeVisible()
})

test('distinguishes an unavailable list from a successful empty result and retries', async ({
  page,
}) => {
  let available = false
  await page.route('**/api/members?*', (route) => {
    expect(new URL(route.request().url()).searchParams.get('state')).toBe('Guam')
    return available ? route.fulfill({ json: [] }) : route.fulfill({ status: 503 })
  })
  await page.goto('/')
  await page.getByLabel('State or territory').selectOption('Guam')
  await expect(page.getByRole('alert')).toContainText('couldn’t load')
  available = true
  await page.getByRole('button', { name: /Try again/ }).click()
  await expect(page.getByRole('status')).toContainText('No members')
})

test('switches between the map and results on mobile without overflowing the viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.route('**/api/members?*', (route) => route.fulfill({ json: [] }))
  await page.goto('/')
  await page.getByLabel('State or territory').selectOption('Alaska')
  await expect(page.locator('svg.us-map')).toHaveCount(0)
  await page.getByRole('button', { name: '← Map' }).click()
  await expect(page.locator('svg.us-map')).toBeVisible()
  await page.getByLabel('State or territory').selectOption('Alaska')
  await expect(page.getByLabel('State or territory')).toHaveValue('Alaska')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  await page.getByRole('navigation').getByRole('link', { name: 'Sources' }).click()
  await page.getByRole('link', { name: /Back to the atlas/ }).click()
  await expect(page.getByLabel('State or territory')).toHaveValue('Alaska')
})

test('renders a missing member and recovers from a failed portrait', async ({ page }) => {
  await page.route('**/api/members/missing', (route) => route.fulfill({ status: 404 }))
  await page.goto('/?member=missing')
  await expect(page.getByRole('alert')).toContainText('could not be found')
  await page.route('**/broken-portrait', (route) => route.fulfill({ status: 404 }))
  await page.route('**/api/members?*', (route) =>
    route.fulfill({
      json: [
        {
          ...representative,
          imageUrl: 'http://127.0.0.1:4183/broken-portrait',
        },
      ],
    }),
  )
  await page.goto('/?state=Virginia')
  await expect(page.getByRole('img', { name: 'Portrait unavailable' })).toBeVisible()
})

test('uses a full profile portrait and preserves size and credit on fallback', async ({
  browser,
}) => {
  const page = await browser.newPage({
    deviceScaleFactor: 2,
    viewport: { width: 1440, height: 900 },
  })
  const member = {
    ...representative,
    bioguideId: 'Z999999',
    terms: [],
    partyHistory: [],
    sponsoredBills: [],
    imageUrl: 'https://www.congress.gov/img/member/test_200.jpg',
    imageAttribution: '<a href="https://example.org">Test photographer</a>',
  }
  const original = 'https://unitedstates.github.io/images/congress/original/Z999999.jpg'
  const image = (width: number) => ({
    contentType: 'image/svg+xml',
    body: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${width * 1.25}"></svg>`,
  })
  let hasCongressOriginal = true
  let hasOriginal = true
  let hasThumbnail = true
  try {
    await page.route('**/api/refreshes/latest', (route) => route.fulfill({ status: 404 }))
    await page.route('**/api/members/Z999999', (route) => route.fulfill({ json: member }))
    await page.route('https://www.congress.gov/img/member/test.jpg', (route) =>
      route.fulfill(image(hasCongressOriginal ? 700 : 180)),
    )
    await page.route(original, (route) => route.fulfill(hasOriginal ? image(800) : { status: 404 }))
    await page.route(member.imageUrl, (route) =>
      route.fulfill(hasThumbnail ? image(180) : { status: 404 }),
    )
    await page.goto('http://127.0.0.1:4183/?member=Z999999')
    const portrait = page.locator('.profile-hero img')
    await expect(portrait).toHaveAttribute('src', 'https://www.congress.gov/img/member/test.jpg')
    await expect(page.locator('figcaption')).toHaveText('Test photographer')
    hasCongressOriginal = false
    await page.reload()
    await expect(portrait).toHaveAttribute('src', original)
    await expect(page.locator('figcaption')).toHaveText('Photo via Images of Congress')
    hasOriginal = false
    await page.reload()
    await expect(portrait).toHaveAttribute('src', member.imageUrl)
    await expect(portrait).toHaveCSS('width', '90px')
    await expect(page.locator('figcaption')).toHaveText('Test photographer')
    hasThumbnail = false
    await page.reload()
    await expect(page.getByRole('img', { name: 'Portrait unavailable' })).toBeVisible()
    await expect(page.locator('figcaption')).toHaveCount(0)
  } finally {
    await page.close()
  }
})

for (const source of ['congress', 'archive', 'thumbnail'] as const) {
  test(`keeps the ${source} photo from card to profile and back`, async ({ page }) => {
    const urls = {
      congress: 'https://www.congress.gov/img/member/sample.jpg',
      archive: 'https://unitedstates.github.io/images/congress/original/Z999998.jpg',
      thumbnail: 'https://www.congress.gov/img/member/sample_200.jpg',
    }
    const member = {
      ...representative,
      bioguideId: 'Z999998',
      imageUrl: urls.thumbnail,
      imageAttribution: 'Example photographer',
    }
    await page.route('**/api/members?*', (route) => route.fulfill({ json: [member] }))
    await page.route('**/api/members/Z999998', (route) =>
      route.fulfill({ json: { ...member, terms: [], partyHistory: [], sponsoredBills: [] } }),
    )
    let originalRequests = 0
    const image = {
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750"></svg>',
    }
    await page.route(urls.congress, (route) => {
      originalRequests++
      return route.fulfill(source === 'congress' ? image : { status: 404 })
    })
    await page.route(urls.archive, (route) =>
      route.fulfill(source === 'archive' ? image : { status: 404 }),
    )
    await page.route(urls.thumbnail, (route) => route.fulfill(image))

    await page.goto('/?state=Virginia')
    const card = page.locator('.member-card img')
    await expect(card).toHaveAttribute('loading', 'lazy')
    await expect(card).toHaveCSS('opacity', '1')
    await expect(card).toHaveAttribute('src', urls[source])
    await card.click()
    await expect(page.getByText('Service history')).toBeVisible()
    await expect(page.locator('figcaption')).toHaveText(
      source === 'archive' ? 'Photo via Images of Congress' : 'Example photographer',
    )
    await expect(page.locator('.profile-hero img')).toHaveAttribute('src', urls[source])
    await page.getByRole('link', { name: /Back to the directory/ }).click()
    await expect(card).toHaveCSS('opacity', '1')
    await expect(card).toHaveAttribute('src', urls[source])
    if (source !== 'congress') expect(originalRequests).toBe(1)
  })
}

test('lists recently sponsored bills with links to Congress.gov', async ({ page }) => {
  const bill = {
    congress: 119,
    billType: 'S',
    billNumber: '42',
    title: 'Fictional Test Act',
    introducedDate: '2026-02-03',
    policyArea: 'Education',
    latestAction: 'Referred to a fictional committee.',
    latestActionDate: '2026-02-04',
  }
  await page.route('**/api/members/DEV002', (route) =>
    route.fulfill({
      json: {
        ...senator,
        terms: [],
        partyHistory: [],
        sponsoredBills: [
          bill,
          {
            ...bill,
            congress: 101,
            billType: 'HJRES',
            billNumber: '7',
            title: 'Fictional Resolution',
            policyArea: null,
            latestAction: null,
            latestActionDate: null,
          },
        ],
      },
    }),
  )
  await page.goto('/?member=DEV002')

  await expect(page.getByRole('link', { name: 'Fictional Test Act' })).toHaveAttribute(
    'href',
    'https://www.congress.gov/bill/119th-congress/senate-bill/42',
  )
  await expect(page.getByText('Introduced February 3, 2026 · Education')).toBeVisible()
  await expect(
    page.getByText('Latest action (February 4, 2026): Referred to a fictional committee.'),
  ).toBeVisible()
  await expect(page.getByText('H.J.Res. 7')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Fictional Resolution' })).toHaveAttribute(
    'href',
    'https://www.congress.gov/bill/101st-congress/house-joint-resolution/7',
  )
})

test('shows when the directory was last updated, or that no update is recorded', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('contentinfo')).toContainText('has not been recorded')

  await page.route('**/api/refreshes/latest', (route) =>
    route.fulfill({ json: { completedAt: '2026-12-22T17:00:00Z', memberCount: 538 } }),
  )
  await page.reload()
  await expect(page.getByRole('contentinfo')).toContainText(
    'Directory last updated December 22, 2026.',
  )
})
