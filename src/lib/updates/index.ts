export const GITHUB_REPOSITORY = 'Orbitale/PoS-Sum';
export const WEBSITE_URL = 'https://pos-sum.app';
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.orbitale.pos_sum';
/** Package name of the Google Play Store app, as reported by Android for the apps it installs. */
export const PLAY_STORE_INSTALLER = 'com.android.vending';

export type DownloadSource = 'website' | 'playStore';

declare global {
	interface Window {
		/** Only exists in the Android app, see src-tauri/gen/android/.../MainActivity.kt */
		PosSumInstallSource?: { installer(): string };
	}
}

/** Package name of the app that installed PoS-Sum on Android, or null when unknown or installed manually. */
export function androidInstaller(): string | null {
	try {
		return globalThis.window?.PosSumInstallSource?.installer() || null;
	} catch {
		return null;
	}
}

/**
 * Where to send the user to download a new version.
 * Google Play forbids an app it installed to be updated from anywhere else, so that case goes to the Play Store.
 * Everything else (desktop, or an APK installed manually on Android) goes to the website.
 */
export function downloadSource(os: string, installer: string | null): DownloadSource {
	return os === 'android' && installer === PLAY_STORE_INSTALLER ? 'playStore' : 'website';
}

const LATEST_RELEASE_URL = `https://api.github.com/repos/${GITHUB_REPOSITORY}/releases/latest`;

export type Version = [number, number, number];

export interface ChangelogEntry {
	version: string;
	date: string | null;
	items: string[];
}

export type UpdateCheckResult =
	| { status: 'offline' }
	| { status: 'upToDate'; latestVersion: string }
	| { status: 'available'; latestVersion: string; releaseUrl: string; entries: ChangelogEntry[] }
	| { status: 'error'; error: string };

/** Reads "1.2.3", "v1.2.3" or "v1.2.3-dev" as [1, 2, 3]: suffixes such as "-dev" are ignored. */
export function parseVersion(value: string): Version | null {
	const match = value.trim().match(/^v?(\d+)\.(\d+)\.(\d+)/);
	if (!match) {
		return null;
	}
	return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function compareVersions(a: Version, b: Version): number {
	for (let i = 0; i < 3; i++) {
		if (a[i] !== b[i]) {
			return a[i] - b[i];
		}
	}
	return 0;
}

/**
 * Parses the changelog files of the repository: each version starts with a "# v1.2.3 (2026-12-08)" heading
 * (the date being optional), followed by "- " list items, or by plain text lines.
 */
export function parseChangelog(markdown: string): ChangelogEntry[] {
	const entries: ChangelogEntry[] = [];
	let current: ChangelogEntry | null = null;

	for (const rawLine of markdown.split(/\r?\n/)) {
		const line = rawLine.trim();
		const heading = line.match(/^#\s+(v?\d+\.\d+\.\d+\S*)(?:\s+\((\d{4}-\d{2}-\d{2})\))?\s*$/);
		if (heading) {
			current = { version: heading[1], date: heading[2] ?? null, items: [] };
			entries.push(current);
			continue;
		}
		if (!current || line === '') {
			continue;
		}
		const item = line.replace(/^[-*]\s+/, '');
		if (item !== line || current.items.length === 0) {
			current.items.push(item);
		} else {
			// Continuation of the previous item, written on several lines.
			current.items[current.items.length - 1] += ` ${item}`;
		}
	}

	return entries;
}

/** Escapes the text of a changelog item, and renders its `inline code` parts as <code> elements. */
export function inlineMarkdownToHtml(text: string): string {
	const escaped = text
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
	return escaped.replace(/`([^`]+)`/g, '<code>$1</code>');
}

/** Entries released after `currentVersion`, up to `latestVersion` included, newest first. */
export function changelogEntriesBetween(
	entries: ChangelogEntry[],
	currentVersion: Version,
	latestVersion: Version
): ChangelogEntry[] {
	return entries.filter((entry) => {
		const version = parseVersion(entry.version);
		return (
			version !== null &&
			compareVersions(version, currentVersion) > 0 &&
			compareVersions(version, latestVersion) <= 0
		);
	});
}

function changelogUrl(tag: string, locale: string): string {
	const file = locale === 'en' ? 'CHANGELOG.md' : `CHANGELOG-${locale}.md`;
	return `https://raw.githubusercontent.com/${GITHUB_REPOSITORY}/${encodeURIComponent(tag)}/${file}`;
}

function isOffline(): boolean {
	return typeof navigator !== 'undefined' && navigator.onLine === false;
}

/**
 * Asks GitHub for the latest release, and when it is newer than `currentVersion`,
 * fetches the changelog of that release in the given locale (falling back to English).
 */
export async function checkForUpdate(
	currentVersion: string,
	locale: string,
	fetchFn: typeof fetch = fetch
): Promise<UpdateCheckResult> {
	const current = parseVersion(currentVersion);
	if (!current) {
		return { status: 'error', error: `Unknown current version "${currentVersion}"` };
	}
	if (isOffline()) {
		return { status: 'offline' };
	}

	let response: Response;
	try {
		response = await fetchFn(LATEST_RELEASE_URL, {
			headers: { Accept: 'application/vnd.github+json' }
		});
	} catch {
		// fetch() only rejects when no response could be received at all: no network, DNS failure, etc.
		return { status: 'offline' };
	}

	try {
		if (!response.ok) {
			return { status: 'error', error: `GitHub API: HTTP ${response.status}` };
		}
		const release = (await response.json()) as { tag_name?: string; html_url?: string };
		const tag = release.tag_name ?? '';
		const latest = parseVersion(tag);
		if (!latest) {
			return { status: 'error', error: `Unknown latest version "${tag}"` };
		}
		if (compareVersions(latest, current) <= 0) {
			return { status: 'upToDate', latestVersion: tag };
		}

		let changelog = await fetchFn(changelogUrl(tag, locale));
		if (!changelog.ok && locale !== 'en') {
			changelog = await fetchFn(changelogUrl(tag, 'en'));
		}
		const entries = changelog.ok
			? changelogEntriesBetween(parseChangelog(await changelog.text()), current, latest)
			: [];

		return {
			status: 'available',
			latestVersion: tag,
			releaseUrl: release.html_url ?? `https://github.com/${GITHUB_REPOSITORY}/releases/latest`,
			entries
		};
	} catch (e) {
		if (isOffline()) {
			return { status: 'offline' };
		}
		return { status: 'error', error: String(e) };
	}
}
