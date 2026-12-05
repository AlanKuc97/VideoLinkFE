import { expect, test } from '@playwright/test';
import {
  expectCameraOpen,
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

  // Interests are picked on the setup screen and saved when the search starts
  for (const page of [ann, bob]) {
    await page.getByRole('button', { name: 'Music' }).click();
    await expect(page.getByRole('button', { name: 'Music' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  }

  await findButton(ann).click();
  await expect(ann.getByText('Finding your match')).toBeVisible();
  await expect(ann.getByText('Music')).toBeVisible();
  await findButton(bob).click();
  await expectRemoteVideo(ann);
  await expectRemoteVideo(bob);
  await expect(ann.getByRole('heading', { name: 'Bob' })).toBeVisible();
  await expect(ann.getByText('1 shared interest')).toBeVisible();

  const enabled = async (kind: string) =>
    (await tracks(ann)).find(
      (track) => track.kind === kind && track.readyState === 'live'
    )?.enabled;
  await ann.getByRole('button', { name: 'Mute', exact: true }).click();
  expect(await enabled('audio')).toBe(false);
  await ann.getByRole('button', { name: 'Unmute' }).click();
  expect(await enabled('audio')).toBe(true);
  await ann.getByRole('button', { name: 'Turn camera off' }).click();
  expect(await enabled('video')).toBe(false);

  await bob.getByRole('button', { name: 'End call' }).click();
  await expect(findButton(bob)).toBeEnabled();
  await expect(ann.getByText('Bob left')).toBeVisible();
  // The camera stays open for the preview, and the saved interests come back
  for (const page of [ann, bob]) await expectCameraOpen(page);
  await expect(bob.getByRole('button', { name: 'Music' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );

  await ann.getByRole('button', { name: 'Find next' }).click();
  await expect(ann.getByText('Finding your match')).toBeVisible();
  await findButton(bob).click();
  await expectRemoteVideo(ann);
  await expectRemoteVideo(bob);
  // The camera stays as Ann left it, and the controls have to say so
  await expect(ann.getByRole('button', { name: 'Turn camera on' })).toBeVisible();
  expect(await enabled('video')).toBe(false);
});

test('search continues when the partner leaves before the call starts', async ({
  browser,
}) => {
  const location = randomLocation();
  const ann = await openSession(browser, await newUser('Ann'), location);
  const ghost = await rawSearcher(await newUser('Ghost'), location);

  await findButton(ann).click();
  await expect(ann.getByRole('heading', { name: 'Ghost' })).toBeVisible();
  ghost.socket.close();
  await expect(ann.getByText('Finding your match')).toBeVisible();

  const bob = await openSession(browser, await newUser('Bob'), location);
  await findButton(bob).click();
  await expectRemoteVideo(ann);
  await expectRemoteVideo(bob);
});

test('cancelling leaves the pool and keeps the camera for the preview', async ({ browser }) => {
  const location = randomLocation();
  const ann = await openSession(browser, await newUser('Ann'), location);
  await findButton(ann).click();
  await expect(ann.getByText('Finding your match')).toBeVisible();

  await ann.getByRole('button', { name: 'Cancel Search' }).click();
  await expect(findButton(ann)).toBeEnabled();
  await expectCameraOpen(ann);

  const other = await rawSearcher(await newUser('Other'), location);
  await expect.poll(async () => (await other.requestMatch()).status).toBe(404);
  other.socket.close();
});

test('logging out releases the camera', async ({ browser }) => {
  const ann = await openSession(browser, await newUser('Ann'), randomLocation());
  await expectCameraOpen(ann);

  await ann.getByRole('button', { name: 'Account menu' }).click();
  await ann.getByRole('menuitem', { name: 'Log out' }).click();
  await expect(ann).toHaveURL('/login');
  expect((await tracks(ann)).every((track) => track.readyState === 'ended')).toBe(true);
});
