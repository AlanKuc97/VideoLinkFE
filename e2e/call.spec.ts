import { expect, test } from '@playwright/test';
import {
  expectRemoteVideo,
  findButton,
  newUser,
  openSession,
  randomLocation,
  rawSearcher,
  tracks,
} from './helpers';

test('two users with shared interests call, mute, hang up and find each other again', async ({
  browser,
}) => {
  const location = randomLocation();
  const ann = await openSession(browser, await newUser('Ann'), location);
  const bob = await openSession(browser, await newUser('Bob'), location);

  for (const page of [ann, bob]) {
    await page.getByRole('button', { name: 'User Menu' }).click();
    await page.getByRole('menuitem', { name: 'Interests' }).click();
    await page.getByRole('button', { name: 'Music' }).click();
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Interests saved', { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('button', { name: 'Music' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await page.getByRole('link', { name: 'ConnectNow' }).click();
  }

  await findButton(ann).click();
  await expect(ann.getByText('Searching for a partner')).toBeVisible();
  await findButton(bob).click();
  await expectRemoteVideo(ann);
  await expectRemoteVideo(bob);
  await expect(ann.getByText('Bob')).toBeVisible();
  await expect(ann.getByText('shared interests: 1')).toBeVisible();

  const enabled = async (kind: string) =>
    (await tracks(ann)).find((track) => track.kind === kind)?.enabled;
  await ann.getByRole('button', { name: 'Mute', exact: true }).click();
  expect(await enabled('audio')).toBe(false);
  await ann.getByRole('button', { name: 'Unmute' }).click();
  expect(await enabled('audio')).toBe(true);
  await ann.getByRole('button', { name: 'Turn Video Off' }).click();
  expect(await enabled('video')).toBe(false);

  await bob.getByRole('button', { name: 'Disconnect' }).click();
  await expect(findButton(bob)).toBeVisible();
  await expect(ann.getByText('Bob left')).toBeVisible();
  for (const page of [ann, bob]) {
    expect((await tracks(page)).every((track) => track.readyState === 'ended')).toBe(true);
  }

  await ann.getByRole('button', { name: 'Find next' }).click();
  await expect(ann.getByText('Searching for a partner')).toBeVisible();
  await findButton(bob).click();
  await expectRemoteVideo(ann);
  await expectRemoteVideo(bob);
  // The new camera stream starts switched on, and the controls have to say so
  await expect(ann.getByRole('button', { name: 'Turn Video Off' })).toBeVisible();
});

test('search continues when the partner leaves before the call starts', async ({
  browser,
}) => {
  const location = randomLocation();
  const ann = await openSession(browser, await newUser('Ann'), location);
  const ghost = await rawSearcher(await newUser('Ghost'), location);

  await findButton(ann).click();
  await expect(ann.getByText('Ghost')).toBeVisible();
  ghost.socket.close();
  await expect(ann.getByText('Searching for a partner')).toBeVisible();

  const bob = await openSession(browser, await newUser('Bob'), location);
  await findButton(bob).click();
  await expectRemoteVideo(ann);
  await expectRemoteVideo(bob);
});

test('cancelling leaves the pool and releases the camera', async ({ browser }) => {
  const location = randomLocation();
  const ann = await openSession(browser, await newUser('Ann'), location);
  await findButton(ann).click();
  await expect(ann.getByText('Searching for a partner')).toBeVisible();

  await ann.getByRole('button', { name: 'Cancel' }).click();
  await expect(findButton(ann)).toBeVisible();
  expect((await tracks(ann)).every((track) => track.readyState === 'ended')).toBe(true);

  const other = await rawSearcher(await newUser('Other'), location);
  await expect.poll(async () => (await other.requestMatch()).status).toBe(404);
  other.socket.close();
});
