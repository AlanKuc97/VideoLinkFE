import { Browser, expect, Page } from '@playwright/test';

const API = `${process.env.E2E_BACKEND_URL ?? 'http://localhost:8080'}/api`;
export const PASSWORD = 'password1';

export interface TestUser {
  name: string;
  email: string;
  accessToken: string;
}

export interface Location {
  latitude: number;
  longitude: number;
}

/** Far from other tests, so they never match each other. */
export const randomLocation = (): Location => ({
  latitude: Math.random() * 120 - 60,
  longitude: Math.random() * 340 - 170,
});

export async function api(
  method: string,
  path: string,
  body?: unknown,
  token?: string
) {
  const response = await fetch(API + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

export async function newUser(name: string): Promise<TestUser> {
  const email = `${name}-${crypto.randomUUID()}@example.com`.toLowerCase();
  await api('POST', '/authorization/v1/register', {
    name,
    email,
    password: PASSWORD,
    date_of_birth: '1990-01-01',
  });
  const login = await api('POST', '/authorization/v1/login', {
    email,
    password: PASSWORD,
  });
  return { name, email, accessToken: login.body.access_token };
}

export async function logIn(page: Page, email: string, password = PASSWORD) {
  await page.goto('/login');
  await page.getByLabel('Email Address').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Continue to Match Setup' }).click();
}

/** Opens a logged-in browser session that records every camera stream it hands out. */
export async function openSession(
  browser: Browser,
  user: TestUser,
  geolocation: Location
): Promise<Page> {
  const context = await browser.newContext({
    geolocation,
    permissions: ['camera', 'microphone', 'geolocation'],
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    const streams: MediaStream[] = [];
    Object.assign(window, { testStreams: streams });
    const original = navigator.mediaDevices.getUserMedia.bind(
      navigator.mediaDevices
    );
    navigator.mediaDevices.getUserMedia = async (constraints) => {
      const stream = await original(constraints);
      streams.push(stream);
      return stream;
    };
  });
  await logIn(page, user.email);
  await expect(findButton(page)).toBeEnabled();
  return page;
}

export const findButton = (page: Page) =>
  page.getByRole('button', { name: 'Find a Match' });

/** Each page opens one camera stream, on the setup screen, and keeps it between calls. */
export async function expectCameraOpen(page: Page) {
  const all = await tracks(page);
  expect(all.filter((track) => track.readyState === 'live')).toHaveLength(2);
}

export const tracks = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { testStreams: MediaStream[] }).testStreams
      .flatMap((stream) => stream.getTracks())
      .map(({ kind, enabled, readyState }) => ({ kind, enabled, readyState }))
  );

/** Waits until the partner's video is really playing, not just attached. */
export async function expectRemoteVideo(page: Page) {
  const remote = page.locator('video').first();
  const time = () =>
    remote.evaluate((video: HTMLVideoElement) =>
      video.videoWidth > 0 ? video.currentTime : 0
    );
  await expect.poll(time).toBeGreaterThan(0);
  const before = await time();
  await expect.poll(time).toBeGreaterThan(before + 0.5);
}

/** A user without a browser, to control exactly what the other side does. */
export async function rawSearcher(user: TestUser, location: Location) {
  const search = await api(
    'POST',
    '/core/v1/searches',
    { ...location, radius_km: 10 },
    user.accessToken
  );
  const socket = new WebSocket(
    `${API.replace(/^http/, 'ws')}/core/v1/ws/signaling?signalId=${search.body.signal_id}&token=${user.accessToken}`
  );
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  return {
    socket,
    requestMatch: () =>
      api('POST', `/core/v1/searches/${search.body.id}/match`, undefined, user.accessToken),
  };
}

const MAILPIT = process.env.E2E_MAILPIT_URL ?? 'http://localhost:8025';

/** Waits for the newest email to `email` in Mailpit and returns the reset link's path and query. */
export async function resetLinkFor(email: string): Promise<string> {
  let link: string | undefined;
  await expect
    .poll(async () => {
      const search = await fetch(
        `${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`
      ).then((response) => response.json());
      const id = search.messages?.[0]?.ID;
      if (!id) return undefined;
      const message = await fetch(`${MAILPIT}/api/v1/message/${id}`).then(
        (response) => response.json()
      );
      link = message.Text.match(/https?:\/\/\S+\/reset-password\?token=\S+/)?.[0];
      return link;
    })
    .toBeDefined();
  const url = new URL(link!);
  return url.pathname + url.search;
}
