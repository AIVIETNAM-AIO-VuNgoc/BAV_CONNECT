import { expect, test } from '@playwright/test';

test('legacy links, favorites, back navigation and reload preserve demo state', async ({
  page,
}) => {
  await page.goto('/#marketplace');
  await expect(page).toHaveURL(/\/marketplace$/);
  const first = page.locator('.product-card').first();
  const name = (await first.locator('.product-name').textContent())?.trim() ?? '';
  await first.getByRole('button', { name: 'Lưu vật phẩm' }).click();
  await first.getByRole('button', { name, exact: true }).click();
  await expect(page).toHaveURL(/\/marketplace\/[^/]+$/);
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Marketplace', exact: true })).toBeVisible();
  await page.goto('/favorites');
  await expect(page.locator('.product-card')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.product-card')).toHaveCount(1);
});

test('mobile navigation, light theme and the interactive CSS 3D fallback', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const scene = page.getByRole('img', { name: /Không gian vật phẩm 3D/ });
  await expect(scene).toBeVisible();
  await scene.focus();
  await scene.press('ArrowRight');
  await expect(scene).toHaveAttribute('style', /--scene-ry: -2deg/);
  await page.getByRole('button', { name: 'Đổi giao diện sáng tối' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page
    .getByRole('navigation', { name: 'Điều hướng chính' })
    .getByRole('button', { name: 'Cộng đồng' })
    .click();
  await expect(page).toHaveURL(/\/community$/);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('demo sign-in, messages, admin and notifications remain accessible', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Trải nghiệm nhanh' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto('/messages');
  const message = page.getByRole('textbox', { name: 'Tin nhắn' });
  await message.fill('Tin nhắn kiểm thử BAV Connect');
  await page.getByRole('button', { name: 'Gửi', exact: true }).click();
  await expect(page.locator('.bubble').getByText('Tin nhắn kiểm thử BAV Connect')).toBeVisible();
  await page.goto('/admin');
  await expect(page.locator('.admin-layout')).toBeVisible();
  await page.goto('/notifications');
  await expect(page.getByRole('heading', { name: 'Thông báo', exact: true })).toBeVisible();
});

test('public demo screens resolve directly by URL', async ({ page }) => {
  for (const [path, heading] of [
    ['/exchange', 'Trao đổi vật phẩm'],
    ['/matches', 'Smart Matching'],
    ['/register', 'Tạo tài khoản'],
  ]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: heading, exact: true }).first()).toBeVisible();
  }
});

test('demo barter can be accepted and confirmed by both participants', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByRole('button', { name: 'Đề nghị', exact: true }).click();
  await page.getByRole('button', { name: 'Chấp nhận', exact: true }).click();
  const transaction = page.locator('.transaction-row');
  await expect(transaction.getByText('Đang giao dịch', { exact: true })).toBeVisible();
  await transaction.getByRole('button', { name: 'Xác nhận bàn giao', exact: true }).click();
  await expect(
    transaction.getByRole('button', { name: 'Xác nhận bàn giao', exact: true }),
  ).toBeDisabled();
  await transaction.getByRole('button', { name: 'Mô phỏng đối tác xác nhận' }).click();
  await expect(transaction.getByText('Hoàn thành', { exact: true })).toBeVisible();
  await expect(transaction.getByRole('button', { name: 'Đánh giá đối tác' })).toBeVisible();
  await page.getByRole('button', { name: 'Thông báo', exact: true }).click();
  await expect(page.getByText('Giao dịch đã hoàn thành!')).toBeVisible();
});

test('uses the CSS fallback on browsers without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, contextId: string, ...args: unknown[]) {
        if (contextId.startsWith('webgl')) return null;
        return Reflect.apply(getContext, this, [contextId, ...args]);
      },
    });
  });
  await page.goto('/');
  await expect(page.getByRole('img', { name: /Không gian vật phẩm 3D/ })).toBeVisible();
  await expect(page.locator('.hero canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tạm dừng chuyển động 3D' }).click();
  await expect(page.getByRole('button', { name: 'Bật chuyển động 3D' })).toBeVisible();
});
