import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	changelogEntriesBetween,
	checkForUpdate,
	androidInstaller,
	compareVersions,
	downloadSource,
	inlineMarkdownToHtml,
	parseChangelog,
	parseVersion
} from './index.ts';

const CHANGELOG = `# v1.2.0 (2026-12-20)

- New feature
- Other feature,
  written on two lines

# v1.1.0 (2026-12-08)

- Revamp the configuration page

# v1.0.7

- Database saves

# v1.0.0 (2026-03-18)

First release 🚀
`;

function jsonResponse(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), { status });
}

function fakeFetch(routes: Record<string, () => Response>) {
	return vi.fn(async (input: RequestInfo | URL) => {
		const url = String(input);
		const route = Object.keys(routes).find((key) => url.endsWith(key));
		return route ? routes[route]() : new Response('Not found', { status: 404 });
	}) as unknown as typeof fetch;
}

describe('parseVersion', () => {
	it('reads versions with or without prefix and suffix', () => {
		expect(parseVersion('1.2.3')).toEqual([1, 2, 3]);
		expect(parseVersion('v1.2.3')).toEqual([1, 2, 3]);
		expect(parseVersion('v1.10.0-dev')).toEqual([1, 10, 0]);
		expect(parseVersion('dev')).toBeNull();
	});

	it('compares versions numerically', () => {
		expect(compareVersions([1, 10, 0], [1, 9, 9])).toBeGreaterThan(0);
		expect(compareVersions([1, 0, 0], [1, 0, 0])).toBe(0);
		expect(compareVersions([0, 9, 0], [1, 0, 0])).toBeLessThan(0);
	});
});

describe('parseChangelog', () => {
	it('reads versions, optional dates and items', () => {
		expect(parseChangelog(CHANGELOG)).toEqual([
			{
				version: 'v1.2.0',
				date: '2026-12-20',
				items: ['New feature', 'Other feature, written on two lines']
			},
			{ version: 'v1.1.0', date: '2026-12-08', items: ['Revamp the configuration page'] },
			{ version: 'v1.0.7', date: null, items: ['Database saves'] },
			{ version: 'v1.0.0', date: '2026-03-18', items: ['First release 🚀'] }
		]);
	});

	it('keeps only the versions after the current one, up to the latest one', () => {
		const entries = changelogEntriesBetween(parseChangelog(CHANGELOG), [1, 0, 7], [1, 1, 0]);
		expect(entries.map((e) => e.version)).toEqual(['v1.1.0']);
	});
});

describe('inlineMarkdownToHtml', () => {
	it('escapes HTML and renders inline code', () => {
		expect(inlineMarkdownToHtml('Run `gh verify <file>` & <b>enjoy</b>')).toBe(
			'Run <code>gh verify &lt;file&gt;</code> &amp; &lt;b&gt;enjoy&lt;/b&gt;'
		);
	});
});

describe('checkForUpdate', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it('reports being offline when the browser knows it', async () => {
		vi.stubGlobal('navigator', { onLine: false });
		const fetchFn = vi.fn() as unknown as typeof fetch;
		expect(await checkForUpdate('v1.0.0', 'fr', fetchFn)).toEqual({ status: 'offline' });
		expect(fetchFn).not.toHaveBeenCalled();
	});

	it('reports being offline when GitHub cannot be reached', async () => {
		const fetchFn = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
		expect(await checkForUpdate('v1.0.0', 'fr', fetchFn as unknown as typeof fetch)).toEqual({
			status: 'offline'
		});
	});

	it('reports being up to date', async () => {
		const fetchFn = fakeFetch({ '/releases/latest': () => jsonResponse({ tag_name: 'v1.1.0' }) });
		expect(await checkForUpdate('v1.1.0-dev', 'fr', fetchFn)).toEqual({
			status: 'upToDate',
			latestVersion: 'v1.1.0'
		});
	});

	it('lists the changelog of the release, in the current language', async () => {
		const fetchFn = fakeFetch({
			'/releases/latest': () =>
				jsonResponse({ tag_name: 'v1.2.0', html_url: 'https://example.com/release' }),
			'/v1.2.0/CHANGELOG-fr.md': () => new Response(CHANGELOG)
		});
		const result = await checkForUpdate('v1.0.7', 'fr', fetchFn);
		expect(result.status).toBe('available');
		if (result.status !== 'available') return;
		expect(result.latestVersion).toBe('v1.2.0');
		expect(result.releaseUrl).toBe('https://example.com/release');
		expect(result.entries.map((e) => e.version)).toEqual(['v1.2.0', 'v1.1.0']);
	});

	it('falls back to the English changelog', async () => {
		const fetchFn = fakeFetch({
			'/releases/latest': () => jsonResponse({ tag_name: 'v1.2.0' }),
			'/v1.2.0/CHANGELOG.md': () => new Response(CHANGELOG)
		});
		const result = await checkForUpdate('v1.1.0', 'de', fetchFn);
		expect(result.status === 'available' && result.entries.map((e) => e.version)).toEqual([
			'v1.2.0'
		]);
	});

	it('reports GitHub errors', async () => {
		const fetchFn = fakeFetch({ '/releases/latest': () => jsonResponse({}, 403) });
		expect(await checkForUpdate('v1.0.0', 'fr', fetchFn)).toEqual({
			status: 'error',
			error: 'GitHub API: HTTP 403'
		});
	});
});

describe('downloadSource', () => {
	it('sends desktop users to the website', () => {
		expect(downloadSource('linux', null)).toBe('website');
		expect(downloadSource('windows', 'com.android.vending')).toBe('website');
		expect(downloadSource('browser', null)).toBe('website');
	});

	it('sends Android users who installed the APK manually to the website', () => {
		expect(downloadSource('android', null)).toBe('website');
		expect(downloadSource('android', 'com.google.android.packageinstaller')).toBe('website');
	});

	it('sends Android users who installed the app from Google Play to the Play Store', () => {
		expect(downloadSource('android', 'com.android.vending')).toBe('playStore');
	});
});

describe('androidInstaller', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('is null outside of the Android app', () => {
		expect(androidInstaller()).toBeNull();
		vi.stubGlobal('window', {});
		expect(androidInstaller()).toBeNull();
	});

	it('reads the installer given by the Android app', () => {
		vi.stubGlobal('window', { PosSumInstallSource: { installer: () => 'com.android.vending' } });
		expect(androidInstaller()).toBe('com.android.vending');
	});

	it('is null when the installer is unknown, or cannot be read', () => {
		vi.stubGlobal('window', { PosSumInstallSource: { installer: () => '' } });
		expect(androidInstaller()).toBeNull();
		vi.stubGlobal('window', {
			PosSumInstallSource: {
				installer: () => {
					throw new Error('nope');
				}
			}
		});
		expect(androidInstaller()).toBeNull();
	});
});
