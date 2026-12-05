import { expect, test } from '@playwright/test';
import { findButton, logIn, newUser, resetLinkFor } from './helpers';

const NEW_PASSWORD = 'new-password1';

test('resets a forgotten password through the emailed link', async ({
  page,
}) => {
  const { email } = await newUser('Ann');
  await page.goto('/login');
  await page.getByRole('link', { name: 'Forgot?' }).click();
  await expect(page).toHaveURL('/forgot-password');

  await page.getByLabel('Email Address').fill(email);
  await page.getByRole('button', { name: 'Send Reset Link' }).click();
  await expect(page.getByRole('status')).toContainText(email);

  const link = await resetLinkFor(email);
  await page.goto(link);
  await page.getByLabel('New password', { exact: true }).fill(NEW_PASSWORD);
  await page.getByLabel('Confirm new password').fill('something-else');
  await page.getByRole('button', { name: 'Set New Password' }).click();
  await expect(page.getByText('Passwords do not match.')).toBeVisible();

  await page.getByLabel('Confirm new password').fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'Set New Password' }).click();
  await expect(page).toHaveURL('/login');
  await expect(
    page.getByText('Password updated', { exact: true }),
  ).toBeVisible();

  await logIn(page, email, NEW_PASSWORD);
  await expect(findButton(page)).toBeVisible();

  // The same link works only once
  await page.context().clearCookies();
  await page.goto(link);
  await page.getByLabel('New password', { exact: true }).fill('third-password');
  await page.getByLabel('Confirm new password').fill('third-password');
  await page.getByRole('button', { name: 'Set New Password' }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'invalid or has expired' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Request a new link' }).click();
  await expect(page).toHaveURL('/forgot-password');
});

test('an unknown email gets the same answer', async ({ page }) => {
  await page.goto('/forgot-password');
  await page.getByLabel('Email Address').fill('nobody@example.com');
  await page.getByRole('button', { name: 'Send Reset Link' }).click();
  await expect(page.getByRole('status')).toContainText('If an account exists');
});

test('a link without a token is explained', async ({ page }) => {
  await page.goto('/reset-password');
  await expect(
    page.getByRole('alert').filter({ hasText: 'invalid or has expired' }),
  ).toBeVisible();
});
