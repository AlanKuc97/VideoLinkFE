import { expect, test } from '@playwright/test';
import { findButton, logIn, newUser, PASSWORD } from './helpers';

test('registers and logs in', async ({ page }) => {
  const email = `${crypto.randomUUID()}@example.com`;
  await page.goto('/register');
  await page.getByLabel('Display Name').fill('Ann');
  await page.getByLabel('Email Address').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByLabel('Date of Birth').fill(new Date().toISOString().slice(0, 10));
  await page.getByRole('button', { name: 'Create Account' }).click();
  await expect(page.getByText('at least 18 years old')).toBeVisible();

  await page.getByLabel('Date of Birth').fill('1990-01-01');
  await page.getByRole('button', { name: 'Create Account' }).click();
  await expect(page).toHaveURL('/login');
  await logIn(page, email);
  await expect(findButton(page)).toBeVisible();
});

test('a wrong password is explained without reloading', async ({ page }) => {
  const { email } = await newUser('Ann');
  await logIn(page, email, 'wrong-password');
  await expect(page.getByText('Wrong email or password', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Email Address')).toHaveValue(email);
});

test('an expired access token is refreshed, an expired session returns to login', async ({
  page,
}) => {
  const { email } = await newUser('Ann');
  await logIn(page, email);
  await expect(findButton(page)).toBeVisible();

  await page.evaluate(() => localStorage.setItem('accessToken', 'expired'));
  await page.reload();
  await expect(page.getByRole('button', { name: 'Music' })).toBeVisible();

  await page.evaluate(() => {
    localStorage.setItem('accessToken', 'expired');
    localStorage.setItem('refreshToken', 'expired');
  });
  await page.reload();
  await expect(page).toHaveURL('/login');
});
