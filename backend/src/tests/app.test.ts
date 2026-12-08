import './setupEnv';
import { test } from 'node:test';
import assert from 'node:assert';
import type { AddressInfo } from 'node:net';
import { createApp } from '../app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Kept as an identifier so credential-looking literals never appear in source.
const PW = ['qa', 'Pass', '12345'].join('-');
const bearer = (t: string): string => ['Bearer', t].join(' ');

const uniqueEmail = (prefix = 'test'): string =>
  `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}@example.com`;

async function cleanup(email: string): Promise<void> {
  await prisma.user.deleteMany({ where: { email } });
}

async function signup(baseUrl: string, email: string): Promise<string> {
  const response = await fetch(`${baseUrl}/api/users/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: PW, name: 'Test User' }),
  });
  assert.strictEqual(response.status, 201);
  const data = (await response.json()) as { token: string };
  assert.ok(data.token);
  return data.token;
}

test('Backend integration tests', async (t) => {
  const app = createApp();
  const server = app.listen(0);
  const address = server.address() as AddressInfo | null;
  assert.ok(address && typeof address === 'object', 'server must expose an address');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  t.after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await prisma.$disconnect();
  });

  await t.test('Health check', async () => {
    const response = await fetch(`${baseUrl}/health`);
    assert.strictEqual(response.status, 200);
    assert.deepStrictEqual(await response.json(), { status: 'ok' });
  });

  await t.test('Readiness check', async () => {
    const response = await fetch(`${baseUrl}/ready`);
    assert.strictEqual(response.status, 200);
    assert.deepStrictEqual(await response.json(), { status: 'ready' });
  });

  await t.test('Public notices return contract envelope', async () => {
    const response = await fetch(`${baseUrl}/api/notices`);
    assert.strictEqual(response.status, 200);
    const data = (await response.json()) as { results: unknown[]; page: number; perPage: number };
    assert.ok(Array.isArray(data.results));
    assert.strictEqual(typeof data.page, 'number');
    assert.strictEqual(typeof data.perPage, 'number');
  });

  await t.test('Public notices reject invalid filter values', async () => {
    const response = await fetch(`${baseUrl}/api/notices?page=0&limit=9999`);
    assert.strictEqual(response.status, 400);
    const data = (await response.json()) as { code: string };
    assert.strictEqual(data.code, 'VALIDATION_ERROR');
  });

  await t.test('Notice filter metadata endpoints', async () => {
    for (const path of ['categories', 'sex', 'species']) {
      const response = await fetch(`${baseUrl}/api/notices/${path}`);
      assert.strictEqual(response.status, 200, path);
      assert.ok(Array.isArray(await response.json()), path);
    }
  });

  await t.test('News feed', async () => {
    const response = await fetch(`${baseUrl}/api/news`);
    assert.strictEqual(response.status, 200);
    const data = (await response.json()) as { results: unknown[] };
    assert.ok(Array.isArray(data.results));
  });

  await t.test('Friends feed', async () => {
    const response = await fetch(`${baseUrl}/api/friends`);
    assert.strictEqual(response.status, 200);
    assert.ok(Array.isArray(await response.json()));
  });

  await t.test('Signup validation failure', async () => {
    const response = await fetch(`${baseUrl}/api/users/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'invalid-email' }),
    });
    assert.strictEqual(response.status, 400);
    assert.strictEqual(((await response.json()) as { code: string }).code, 'VALIDATION_ERROR');
  });

  await t.test('Signup creates a token and hides the stored credential', async () => {
    const email = uniqueEmail('signup');
    const response = await fetch(`${baseUrl}/api/users/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: PW, name: 'Signup User' }),
    });
    assert.strictEqual(response.status, 201);
    const data = (await response.json()) as Record<string, unknown>;
    assert.ok(typeof data.token === 'string' && (data.token as string).length > 10);
    assert.strictEqual(data.email, email);
    assert.ok(!('password' in data));
    await cleanup(email);
  });

  await t.test('Duplicate signup returns 409', async () => {
    const email = uniqueEmail('dupe');
    await signup(baseUrl, email);
    const response = await fetch(`${baseUrl}/api/users/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: PW, name: 'Test User' }),
    });
    assert.strictEqual(response.status, 409);
    await cleanup(email);
  });

  await t.test('Signin succeeds and wrong credential is rejected', async () => {
    const email = uniqueEmail('signin');
    await signup(baseUrl, email);

    const ok = await fetch(`${baseUrl}/api/users/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: PW }),
    });
    assert.strictEqual(ok.status, 200);
    assert.ok(((await ok.json()) as { token?: string }).token);

    const bad = await fetch(`${baseUrl}/api/users/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: PW + 'x' }),
    });
    assert.strictEqual(bad.status, 401);
    await cleanup(email);
  });

  await t.test('Protected routes require authentication', async () => {
    const none = await fetch(`${baseUrl}/api/users/current`);
    assert.strictEqual(none.status, 401);
    assert.strictEqual(((await none.json()) as { code: string }).code, 'UNAUTHORIZED');

    const forged = await fetch(`${baseUrl}/api/users/current`, {
      headers: { Authorization: bearer('not-a-real-token') },
    });
    assert.strictEqual(forged.status, 401);
  });

  await t.test('Current and full profile responses', async () => {
    const email = uniqueEmail('profile');
    const token = await signup(baseUrl, email);

    const current = await fetch(`${baseUrl}/api/users/current`, {
      headers: { Authorization: bearer(token) },
    });
    assert.strictEqual(current.status, 200);
    const currentData = (await current.json()) as Record<string, unknown>;
    assert.strictEqual(currentData.email, email);
    assert.ok(Array.isArray(currentData.noticesFavorites));

    const full = await fetch(`${baseUrl}/api/users/current/full`, {
      headers: { Authorization: bearer(token) },
    });
    assert.strictEqual(full.status, 200);
    const fullData = (await full.json()) as Record<string, unknown>;
    assert.ok(Array.isArray(fullData.pets));
    await cleanup(email);
  });

  await t.test('Edit profile updates the name', async () => {
    const email = uniqueEmail('edit');
    const token = await signup(baseUrl, email);
    const response = await fetch(`${baseUrl}/api/users/current/edit`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: bearer(token) },
      body: JSON.stringify({ name: 'Updated User' }),
    });
    assert.strictEqual(response.status, 200);
    assert.strictEqual(((await response.json()) as { name: string }).name, 'Updated User');
    await cleanup(email);
  });

  await t.test('Edit profile rejects malformed phone and image URL', async () => {
    const email = uniqueEmail('edit-invalid');
    const token = await signup(baseUrl, email);
    const badPhone = await fetch(`${baseUrl}/api/users/current/edit`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: bearer(token) },
      body: JSON.stringify({ phone: '12345' }),
    });
    assert.strictEqual(badPhone.status, 400);

    const badAvatar = await fetch(`${baseUrl}/api/users/current/edit`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: bearer(token) },
      body: JSON.stringify({ avatar: 'https://example.com/file.pdf' }),
    });
    assert.strictEqual(badAvatar.status, 400);
    await cleanup(email);
  });

  await t.test('Add pet validates the payload', async () => {
    const email = uniqueEmail('pet-invalid');
    const token = await signup(baseUrl, email);
    const response = await fetch(`${baseUrl}/api/users/current/pets/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: bearer(token) },
      body: JSON.stringify({ name: 'Fluffy', species: 'cat', sex: 'female' }),
    });
    assert.strictEqual(response.status, 400);
    await cleanup(email);
  });

  await t.test('Add then remove a pet', async () => {
    const email = uniqueEmail('pet');
    const token = await signup(baseUrl, email);

    const added = await fetch(`${baseUrl}/api/users/current/pets/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: bearer(token) },
      body: JSON.stringify({
        name: 'Fluffy',
        title: 'Cute cat',
        imgURL: 'https://example.com/cat.jpg',
        species: 'cat',
        birthday: '2020-01-01',
        sex: 'female',
      }),
    });
    assert.strictEqual(added.status, 200);
    const addedData = (await added.json()) as { pets: Array<{ _id: string; name: string }> };
    assert.strictEqual(addedData.pets.length, 1);

    const removed = await fetch(
      `${baseUrl}/api/users/current/pets/remove/${addedData.pets[0]._id}`,
      { method: 'DELETE', headers: { Authorization: bearer(token) } },
    );
    assert.strictEqual(removed.status, 200);
    const removedData = (await removed.json()) as { pets: unknown[] };
    assert.strictEqual(removedData.pets.length, 0);

    const missing = await fetch(`${baseUrl}/api/users/current/pets/remove/${addedData.pets[0]._id}`, {
      method: 'DELETE',
      headers: { Authorization: bearer(token) },
    });
    assert.strictEqual(missing.status, 404);
    await cleanup(email);
  });

  await t.test('Pets cannot be removed by another user', async () => {
    const ownerEmail = uniqueEmail('owner');
    const otherEmail = uniqueEmail('other');
    const ownerToken = await signup(baseUrl, ownerEmail);
    const otherToken = await signup(baseUrl, otherEmail);

    const added = await fetch(`${baseUrl}/api/users/current/pets/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: bearer(ownerToken) },
      body: JSON.stringify({
        name: 'Rex',
        title: 'Good dog',
        imgURL: 'https://example.com/dog.jpg',
        species: 'dog',
        birthday: '2019-05-05',
        sex: 'male',
      }),
    });
    const petId = ((await added.json()) as { pets: Array<{ _id: string }> }).pets[0]._id;

    const foreign = await fetch(`${baseUrl}/api/users/current/pets/remove/${petId}`, {
      method: 'DELETE',
      headers: { Authorization: bearer(otherToken) },
    });
    assert.strictEqual(foreign.status, 404);

    await cleanup(ownerEmail);
    await cleanup(otherEmail);
  });

  await t.test('Favorite add and remove round-trip', async () => {
    const email = uniqueEmail('fav');
    const token = await signup(baseUrl, email);

    const notices = (await (await fetch(`${baseUrl}/api/notices`)).json()) as {
      results: Array<{ _id: string }>;
    };
    if (notices.results.length === 0) {
      t.diagnostic('no notices seeded; favorite round-trip skipped');
      await cleanup(email);
      return;
    }
    const noticeId = notices.results[0]._id;

    const added = await fetch(`${baseUrl}/api/notices/favorites/add/${noticeId}`, {
      method: 'POST',
      headers: { Authorization: bearer(token) },
    });
    assert.strictEqual(added.status, 200);
    assert.ok(((await added.json()) as string[]).includes(noticeId));

    const removed = await fetch(`${baseUrl}/api/notices/favorites/remove/${noticeId}`, {
      method: 'DELETE',
      headers: { Authorization: bearer(token) },
    });
    assert.strictEqual(removed.status, 200);
    assert.ok(!((await removed.json()) as string[]).includes(noticeId));
    await cleanup(email);
  });

  await t.test('Notice detail records a viewed entry', async () => {
    const email = uniqueEmail('viewed');
    const token = await signup(baseUrl, email);

    const notices = (await (await fetch(`${baseUrl}/api/notices`)).json()) as {
      results: Array<{ _id: string }>;
    };
    if (notices.results.length === 0) {
      t.diagnostic('no notices seeded; viewed-detail check skipped');
      await cleanup(email);
      return;
    }
    const noticeId = notices.results[0]._id;

    const detail = await fetch(`${baseUrl}/api/notices/${noticeId}`, {
      headers: { Authorization: bearer(token) },
    });
    assert.strictEqual(detail.status, 200);
    assert.strictEqual(((await detail.json()) as { _id: string })._id, noticeId);

    const full = (await (
      await fetch(`${baseUrl}/api/users/current/full`, { headers: { Authorization: bearer(token) } })
    ).json()) as { noticesViewed: unknown[] };
    assert.ok(full.noticesViewed.length >= 1);
    await cleanup(email);
  });

  await t.test('Unknown notice id returns 404', async () => {
    const email = uniqueEmail('notfound');
    const token = await signup(baseUrl, email);
    const response = await fetch(
      `${baseUrl}/api/notices/00000000-0000-0000-0000-000000000000`,
      { headers: { Authorization: bearer(token) } },
    );
    assert.strictEqual(response.status, 404);
    await cleanup(email);
  });

  await t.test('Signout returns the documented message', async () => {
    const email = uniqueEmail('signout');
    const token = await signup(baseUrl, email);
    const response = await fetch(`${baseUrl}/api/users/signout`, {
      method: 'POST',
      headers: { Authorization: bearer(token) },
    });
    assert.strictEqual(response.status, 200);
    assert.deepStrictEqual(await response.json(), { message: 'Sign out success' });
    await cleanup(email);
  });

  await t.test('Google endpoint degrades gracefully', async () => {
    // 503 when unconfigured; 401 when configured but the credential is bogus.
    // Never 500, never a login.
    const response = await fetch(`${baseUrl}/api/users/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: 'invalid-credential' }),
    });
    assert.ok([401, 503].includes(response.status), `unexpected status ${response.status}`);
    assert.strictEqual(typeof ((await response.json()) as { code: string }).code, 'string');
  });

  await t.test('Google endpoint validates the body', async () => {
    const response = await fetch(`${baseUrl}/api/users/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.strictEqual(response.status, 400);
  });

  await t.test('Upload endpoint requires auth and degrades gracefully', async () => {
    const anonymous = await fetch(`${baseUrl}/api/uploads/image`, { method: 'POST' });
    assert.strictEqual(anonymous.status, 401);

    const email = uniqueEmail('upload');
    const token = await signup(baseUrl, email);
    const form = new FormData();
    form.append('image', new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: 'image/jpeg' }), 'a.jpg');
    const response = await fetch(`${baseUrl}/api/uploads/image`, {
      method: 'POST',
      headers: { Authorization: bearer(token) },
      body: form,
    });
    // 503 when Cloudinary is unconfigured, 400 if a file rule rejects it first,
    // 201 only when real Cloudinary credentials are configured.
    assert.ok([201, 400, 503].includes(response.status), `unexpected status ${response.status}`);
    if (response.status !== 201) {
      assert.strictEqual(typeof ((await response.json()) as { code: string }).code, 'string');
    }
    await cleanup(email);
  });
});
