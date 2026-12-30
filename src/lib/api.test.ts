import { afterEach, describe, expect, test, vi } from 'vitest';
import { fetchJson } from './api';

const okResponse = () =>
  new Response('{"ok":true}', { headers: { 'content-type': 'application/json' } });

describe('fetchJson', () => {
  afterEach(() => vi.unstubAllGlobals());

  test('tetap mengambil data di server, saat navigator.onLine tidak tersedia', async () => {
    vi.stubGlobal('navigator', {});
    vi.stubGlobal('fetch', vi.fn(async () => okResponse()));
    await expect(fetchJson('https://example.com')).resolves.toEqual({ ok: true });
  });

  test('menolak saat browser offline', async () => {
    const fetchMock = vi.fn(async () => okResponse());
    vi.stubGlobal('navigator', { onLine: false });
    vi.stubGlobal('fetch', fetchMock);
    await expect(fetchJson('https://example.com')).rejects.toThrow('offline');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
