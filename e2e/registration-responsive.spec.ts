import { expect, test } from '@playwright/test';

for (const width of [320, 768, 960, 1440]) {
  test(`registro responde correctamente a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1024 });
    await page.goto('/registro');

    await expect(page.getByRole('heading', { name: 'Crea tu cuenta' })).toBeVisible();
    const brandPanel = page.locator('header').filter({ hasText: 'KynWallet' });
    if (width < 960) {
      await expect(brandPanel).toBeHidden();
    } else {
      await expect(brandPanel).toBeVisible();
    }

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
}

test('el formulario puede recorrerse con teclado', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/registro');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Nombre completo')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Correo electrónico')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Contraseña', { exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Mostrar contraseña' }).first()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Confirmar contraseña')).toBeFocused();
});
