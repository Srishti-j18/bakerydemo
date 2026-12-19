import { expect, test } from '@playwright/test';

test.describe('Wagtail feature showcase', () => {
  test('homepage navigation and featured bread content work', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'Welcome to the Wagtail Bakery!' }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Breads' })).toBeVisible();
    await expect(
      page.getByRole('link', { name: /Anadama/ }).first(),
    ).toBeVisible();

    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Breads', exact: true })
      .click();

    await expect(page).toHaveURL(/\/breads\/$/);
    await page.getByRole('link', { name: 'Anadama' }).click();
    await expect(page).toHaveURL(/\/breads\/anadama-bread\/$/);
    await expect(page.getByRole('heading', { name: 'Anadama' })).toBeVisible();
    await expect(page.getByText('Origin', { exact: true })).toBeVisible();
    await expect(page.getByText('Type', { exact: true })).toBeVisible();
    await expect(page.getByText('Ingredients', { exact: true })).toBeVisible();
  });

  test('blog posts show authors and link to tag-filtered archives', async ({
    page,
  }) => {
    await page.goto('/blog/');
    await expect(page.getByRole('heading', { name: 'Blog' })).toBeVisible();

    await page.goto('/blog/wild-yeast/');
    await expect(page.locator('.blog__author').first()).toBeVisible();

    const tagLink = page.locator('.blog-tags--condensed a').first();
    await expect(tagLink).toBeVisible();
    await tagLink.click();

    await expect(page).toHaveURL(/\/blog\/tags\/[\w-]+\/$/);
    await expect(
      page.getByRole('navigation', { name: 'Blog tag filters' }),
    ).toBeVisible();
  });

  test('recipe pages render structured recipe content', async ({ page }) => {
    await page.goto('/recipes/');
    await expect(page.getByRole('heading', { name: 'Recipes' })).toBeVisible();

    await page.getByRole('link', { name: 'Hot Cross Bun' }).click();
    await expect(page).toHaveURL(/\/recipes\/hot-cross-bun\/$/);
    await expect(
      page.getByRole('heading', { name: 'Hot Cross Bun' }),
    ).toBeVisible();
    await expect(
      page.locator('section[aria-labelledby="recipe-headline"]'),
    ).toBeVisible();
  });

  test('location pages expose opening hours and load live status from the API', async ({
    page,
  }) => {
    await page.goto('/locations/');
    await expect(
      page.getByRole('heading', { name: 'Locations' }),
    ).toBeVisible();

    await page.goto('/locations/hof/');
    await expect(
      page.getByRole('heading', { name: 'Operating Status' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Opening hours' }),
    ).toBeVisible();
    await expect(page.locator('location-status')).toContainText(
      /currently (open|closed)/,
    );
  });

  test('gallery collections and standard content pages render', async ({
    page,
  }) => {
    await page.goto('/gallery/');
    await expect(page.getByRole('heading', { name: 'Gallery' })).toBeVisible();
    await expect(page.locator('.gallery__grid img').first()).toBeVisible();

    await page.goto('/about/');
    await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/about\/$/,
    );
  });

  test('contact form validates and accepts a submission', async ({ page }) => {
    await page.goto('/contact-us/');

    await page.locator('form input[type="submit"]').click();
    await expect(page.getByLabel('Subject')).toBeFocused();

    await page.getByLabel('Subject').fill('Playwright contact test');
    await page.getByLabel('Your Name').fill('Bakery Demo Tester');
    await page.getByLabel('Your Email').fill('tester@example.com');
    await page.getByLabel('Purpose').selectOption({ label: 'Question' });
    await page.getByLabel('Body').fill('Checking the Wagtail form workflow.');
    await page.locator('form input[type="submit"]').click();

    await expect(page.locator('.form-page-thanks')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Contact Us' }),
    ).toBeVisible();
  });

  test('v2 and v3 APIs expose the demo pages and v3 documentation', async ({
    request,
  }) => {
    const v2Response = await request.get('/api/v2/pages/60/');
    expect(v2Response.ok()).toBeTruthy();
    expect((await v2Response.json()).title).toBe(
      'Welcome to the Wagtail Bakery!',
    );

    const v3Response = await request.get('/api/v3-preview/pages/60/');
    expect(v3Response.ok()).toBeTruthy();
    expect((await v3Response.json()).title).toBe(
      'Welcome to the Wagtail Bakery!',
    );

    const docsResponse = await request.get('/api/v3-preview/docs/');
    expect(docsResponse.ok()).toBeTruthy();
  });

  test('admin exposes the custom bakery snippet menu', async ({ page }) => {
    await page.goto('/admin/login/');
    await page.getByLabel('Username').fill('admin');
    await page.getByLabel('Password').fill('changeme');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/admin\/$/);
    await expect(page.getByRole('button', { name: 'Breads' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Bakery Misc' }),
    ).toBeVisible();
  });

  test('mobile navigation and theme controls update accessibly', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const menuToggle = page.getByRole('button', {
      name: 'Toggle mobile menu',
    });
    const themeToggle = page.locator('[data-theme-toggle]');

    await expect(
      page.getByRole('button', { name: 'Switch to dark theme' }),
    ).toBeVisible();
    await themeToggle.click();
    await expect(themeToggle).toHaveAttribute('aria-pressed', 'true');
    await expect(
      page.getByRole('button', { name: 'Switch to light theme' }),
    ).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await menuToggle.click();
    await expect(menuToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('[data-mobile-navigation]')).toBeVisible();
  });
});
