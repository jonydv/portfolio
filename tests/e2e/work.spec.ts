import { expect, test } from '@playwright/test';

const EXPECTED_PROJECT_COUNT = 13;
const RETIRED_REDIRECTS = [{ from: 'jdvm-movie', to: 'cinescope' }] as const;
const STORE_SLUGS = ['crocs', 'belsport', 'bold', 'bamers', 'antihuman', 'aufbau', 'promesa'];
const OFFLINE_SLUGS = ['spartacus-demo', 'k-one', 'tupemesa'];

test('el indice lista todos los proyectos publicados en el HTML servido', async ({ page }) => {
  await page.goto('/es/work');
  await expect(page.locator('[data-project-card]')).toHaveCount(EXPECTED_PROJECT_COUNT);
});

test('los proyectos son rastreables sin JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  await page.goto('/es/work', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-project-card]')).toHaveCount(EXPECTED_PROJECT_COUNT);

  await context.close();
});

test('el filtro reduce la lista y se refleja en la URL', async ({ page }) => {
  await page.goto('/es/work');
  await page.getByRole('button', { name: 'nextjs' }).click();

  await expect(page).toHaveURL(/tag=nextjs/);
  const visible = page.locator('[data-project-card]:not([hidden])');
  await expect(visible).not.toHaveCount(EXPECTED_PROJECT_COUNT);
});

test('navega del indice al caso de estudio', async ({ page }) => {
  await page.goto('/es/work');
  await page.locator('[data-project-card] a').first().click();

  await expect(page).toHaveURL(/\/es\/work\/[a-z0-9-]+$/);
  await expect(page.locator('h1')).toBeVisible();
});

test('el caso de estudio muestra metadatos y navegacion', async ({ page }) => {
  await page.goto('/es/work/marchand');

  await expect(page.locator('h1')).toHaveText('Marchand');
  await expect(page.getByText('Rol', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /Volver a trabajos/ })).toBeVisible();
});

test('el proyecto sin captura renderiza la variante generativa', async ({ page }) => {
  await page.goto('/es/work/medusa-storefront');
  await expect(page.locator('h1')).toHaveText('Medusa.js Enterprise Storefront');
});

test('CineScope muestra sus capturas reales', async ({ page }) => {
  await page.goto('/es/work/cinescope');

  const screenshot = page.locator('img[src*="cinescope-desktop"]').first();
  await expect(screenshot).toBeVisible();
});

test('los casos retirados redirigen de forma permanente en ambos idiomas', async ({ request }) => {
  for (const locale of ['es', 'en']) {
    for (const { from, to } of RETIRED_REDIRECTS) {
      const response = await request.get(`/${locale}/work/${from}`, { maxRedirects: 0 });
      expect(response.status(), `${locale}/${from}`).toBe(308);
      expect(response.headers()['location'], `${locale}/${from}`).toBe(`/${locale}/work/${to}`);
    }
  }
});

test('cada tienda tiene su propio caso, publicado en ambos idiomas', async ({ page }) => {
  for (const locale of ['es', 'en']) {
    for (const slug of STORE_SLUGS) {
      const response = await page.goto(`/${locale}/work/${slug}`);
      expect(response?.status(), `${locale}/${slug}`).toBe(200);
      await expect(page.locator('h1')).toBeVisible();
    }
  }
});

test('el indice lista las siete tiendas', async ({ page }) => {
  await page.goto('/en/work');

  for (const slug of STORE_SLUGS) {
    await expect(page.locator(`[data-project-card] a[href="/en/work/${slug}"]`)).toHaveCount(1);
  }
});

test('el home muestra el bloque De un vistazo y las tres areas', async ({ page }) => {
  await page.goto('/en');

  await expect(page.getByText('C1 (EF SET 65/100, reading and listening)')).toBeVisible();
  for (const area of ['Applied AI', 'Full-stack product', 'Technical leadership', 'E-commerce at scale']) {
    await expect(page.getByRole('heading', { name: area })).toBeVisible();
  }
  await expect(page.getByText('Used at work')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Download resume' }).first()).toHaveAttribute(
    'href',
    '/cv-en-jonatan-villalba.pdf',
  );
});

test('el home muestra la seccion de IA con Safecore y QUBI, y TeamPulse como contexto', async ({ page }) => {
  await page.goto('/en');

  await expect(page.getByText('AI in production')).toBeVisible();
  await expect(page.locator('main a[href="/en/work/safecore"]').first()).toBeVisible();
  await expect(page.locator('main a[href="/en/work/qubi"]').first()).toBeVisible();
  await expect(page.getByText('TeamPulse', { exact: false }).first()).toBeVisible();
});

test('los casos de IA no repiten el nombre de la plataforma en minusculas y nombran el rol real', async ({ page }) => {
  await page.goto('/en/work/safecore');
  await expect(page.locator('h1')).toHaveText('Safecore');
  await expect(page.getByText('part of the cross-functional team that built it')).toBeVisible();

  await page.goto('/es/work/qubi');
  await expect(page.locator('h1')).toHaveText('QUBI');
  await expect(page.getByText('TeamPulse', { exact: false }).first()).toBeVisible();
});

test('el filtro AI lista exactamente los casos de IA publicados', async ({ page }) => {
  await page.goto('/en/work?tag=ai');
  await expect(page.locator('[data-project-card]:not([hidden])')).toHaveCount(2);
});

test('los proyectos con el sitio fuera de linea devuelven 404', async ({ page }) => {
  for (const slug of OFFLINE_SLUGS) {
    const response = await page.goto(`/es/work/${slug}`);
    expect(response?.status(), slug).toBe(404);
  }
});
