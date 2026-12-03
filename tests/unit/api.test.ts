import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiService } from '../../src/services/api';

const jsonResponse = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('ApiService.signupToBeta', () => {
    const fetchMock = vi.fn<typeof fetch>();

    beforeEach(() => {
        vi.stubGlobal('fetch', fetchMock);
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        fetchMock.mockReset();
        vi.useRealTimers();
    });

    it('posts the email and locale once and reports success', async () => {
        fetchMock.mockResolvedValueOnce(new Response(null, { status: 200 }));

        const result = await ApiService.signupToBeta('qa@example.com', 'en');

        expect(result).toEqual({ success: true });
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, init] = fetchMock.mock.calls[0];
        expect(String(url)).toMatch(/\/api\/Service\/signup-to-beta-test$/);
        expect(init).toMatchObject({ method: 'POST', credentials: 'omit' });
        expect(JSON.parse(String(init?.body))).toEqual({ email: 'qa@example.com', locale: 'en' });
    });

    it('returns the server error code without retrying', async () => {
        fetchMock.mockResolvedValueOnce(jsonResponse(409, { errorCode: 'already_registered' }));

        const result = await ApiService.signupToBeta('qa@example.com', 'uk');

        expect(result).toEqual({ success: false, errorCode: 'already_registered' });
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('retries network failures after 500 ms and 1000 ms, then reports network_error', async () => {
        vi.useFakeTimers();
        fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

        const pending = ApiService.signupToBeta('qa@example.com', 'uk');

        await vi.advanceTimersByTimeAsync(0);
        expect(fetchMock).toHaveBeenCalledTimes(1);
        await vi.advanceTimersByTimeAsync(499);
        expect(fetchMock).toHaveBeenCalledTimes(1);
        await vi.advanceTimersByTimeAsync(1);
        expect(fetchMock).toHaveBeenCalledTimes(2);
        await vi.advanceTimersByTimeAsync(999);
        expect(fetchMock).toHaveBeenCalledTimes(2);
        await vi.advanceTimersByTimeAsync(1);
        expect(fetchMock).toHaveBeenCalledTimes(3);

        await expect(pending).resolves.toEqual({ success: false, errorCode: 'network_error' });
        expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it('succeeds when a retry gets through', async () => {
        vi.useFakeTimers();
        fetchMock
            .mockRejectedValueOnce(new TypeError('Failed to fetch'))
            .mockResolvedValueOnce(new Response(null, { status: 200 }));

        const pending = ApiService.signupToBeta('qa@example.com', 'uk');
        await vi.advanceTimersByTimeAsync(500);

        await expect(pending).resolves.toEqual({ success: true });
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });
});
