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
