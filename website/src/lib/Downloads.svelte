<script lang="ts">
	import { onMount } from 'svelte';

	type Platform = 'windows' | 'linux' | 'macos' | 'android';
	type Arch = 'amd64' | 'arm64';
	type FileType = 'exe' | 'msi' | 'appimage' | 'binary' | 'dmg' | 'apk';

	interface DownloadFile {
		type: FileType;
		file: string;
		arch?: Arch;
	}

	let { lang = 'en' }: { lang?: 'en' | 'fr' } = $props();

	const REPO = 'Orbitale/PoS-Sum';
	const RELEASES_PAGE = `https://github.com/${REPO}/releases`;
	// The release workflow uploads files with fixed names, so these URLs always point to the latest release.
	const LATEST = `${RELEASES_PAGE}/latest/download`;

	const PLATFORMS: Platform[] = ['windows', 'linux', 'macos', 'android'];

	// The first file of each platform is the recommended one.
	const FILES: Record<Platform, DownloadFile[]> = {
		windows: [
			{ type: 'exe', file: 'PoS-Sum_windows_x64.exe' },
			{ type: 'msi', file: 'PoS-Sum_windows_x64.msi' }
		],
		linux: [
			{ type: 'appimage', arch: 'amd64', file: 'PoS-Sum_linux_amd64.AppImage' },
			{ type: 'binary', arch: 'amd64', file: 'PoS-Sum_linux_amd64' },
			{ type: 'appimage', arch: 'arm64', file: 'PoS-Sum_linux_arm64.AppImage' },
			{ type: 'binary', arch: 'arm64', file: 'PoS-Sum_linux_arm64' }
		],
		macos: [{ type: 'dmg', file: 'PoS-Sum_macos_universal.dmg' }],
		android: [{ type: 'apk', file: 'PoS-Sum_android.apk' }]
	};

	const translations = {
		en: {
			latest: 'Latest version:',
			detected: 'Detected system:',
			recommended: 'Download for',
			otherFiles: 'Other files for this system',
			allReleases: 'All releases and release notes on GitHub',
			names: { windows: 'Windows', linux: 'Linux', macos: 'macOS', android: 'Android' },
			types: {
				exe: 'Standalone executable (.exe)',
				msi: 'Installer (.msi)',
				appimage: 'AppImage',
				binary: 'Standalone executable',
				dmg: 'Disk image (.dmg), Apple Silicon and Intel',
				apk: 'Android app (.apk)'
			},
			arch: { amd64: 'x64 / amd64', arm64: 'ARM / arm64' },
			notes: {
				windows: 'Windows x64 only.',
				linux: 'AppImages and executables must be made executable (chmod +x) before running them.',
				android:
					'Android may ask you to allow installing apps from unknown sources before installing the APK.'
			} as Partial<Record<Platform, string>>
		},
		fr: {
			latest: 'Dernière version :',
			detected: 'Système détecté :',
			recommended: 'Télécharger pour',
			otherFiles: 'Autres fichiers pour ce système',
			allReleases: 'Toutes les versions et notes de version sur GitHub',
			names: { windows: 'Windows', linux: 'Linux', macos: 'macOS', android: 'Android' },
			types: {
				exe: 'Exécutable autonome (.exe)',
				msi: 'Installateur (.msi)',
				appimage: 'AppImage',
				binary: 'Exécutable autonome',
				dmg: 'Image disque (.dmg), Apple Silicon et Intel',
				apk: 'Application Android (.apk)'
			},
			arch: { amd64: 'x64 / amd64', arm64: 'ARM / arm64' },
			notes: {
				windows: 'Windows x64 uniquement.',
				linux:
					'Les AppImages et les exécutables doivent être rendus exécutables (chmod +x) avant de les lancer.',
				android:
					"Android peut vous demander d'autoriser l'installation d'applications de sources inconnues avant d'installer l'APK."
			} as Partial<Record<Platform, string>>
		}
	};

	const t = $derived(translations[lang] ?? translations.en);

	let detected = $state<Platform | null>(null);
	// null when the browser does not tell: x64 files are then recommended.
	let detectedArch = $state<Arch | null>(null);
	let selected = $state<Platform>('windows');
	let version = $state<string | null>(null);

	const ARCH_NAMES: Record<Arch, string> = { amd64: 'x64', arm64: 'ARM64' };

	// Recommended file first: files built for the visitor's CPU architecture come first.
	const files = $derived.by(() => {
		const arch = detectedArch ?? 'amd64';
		const rank = (f: DownloadFile) => (!f.arch || f.arch === arch ? 0 : 1);
		return [...FILES[selected]].sort((a, b) => rank(a) - rank(b));
	});

	function detectPlatform(ua: string): Platform | null {
		if (ua.includes('android')) return 'android';
		if (/iphone|ipad|ipod/.test(ua)) return null;
		if (ua.includes('windows')) return 'windows';
		if (ua.includes('mac os') || ua.includes('macintosh')) return 'macos';
		if (ua.includes('linux') || ua.includes('x11')) return 'linux';
		return null;
	}

	async function detectArch(ua: string, platform: Platform | null): Promise<Arch | null> {
		// Chromium-based browsers expose the real CPU architecture through client hints.
		const uaData = (navigator as any).userAgentData;
		if (uaData?.getHighEntropyValues) {
			try {
				const { architecture, bitness } = await uaData.getHighEntropyValues([
					'architecture',
					'bitness'
				]);
				if (architecture === 'arm' && bitness === '64') return 'arm64';
				if (architecture === 'x86' && bitness === '64') return 'amd64';
			} catch {
				// Not available: fall back to the user agent string.
			}
		}
		if (/aarch64|arm64/.test(ua)) return 'arm64';
		// Safari and Firefox report "Intel" on every Mac, including Apple Silicon ones: don't trust it.
		if (platform !== 'macos' && /x86_64|x64|amd64|win64|wow64/.test(ua)) return 'amd64';
		return null;
	}

	onMount(async () => {
		const ua = navigator.userAgent.toLowerCase();
		detected = detectPlatform(ua);
		if (detected) selected = detected;
		detectedArch = await detectArch(ua, detected);

		// Only used to display the version number: download links work without it.
		try {
			const response = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`);
			if (response.ok) version = (await response.json()).tag_name;
		} catch {
			// Ignore: the version number is optional.
		}
	});

	function label(f: DownloadFile): string {
		return f.arch ? `${t.types[f.type]} · ${t.arch[f.arch]}` : t.types[f.type];
	}
</script>

<div class="downloads">
	{#if version}
		<p class="version">
			{t.latest} <a href="{RELEASES_PAGE}/tag/{version}"><strong>{version}</strong></a>
		</p>
	{/if}
	{#if detected}
		<p class="detected">
			{t.detected}
			<strong>
				{t.names[detected]}{#if detectedArch}&nbsp;{ARCH_NAMES[detectedArch]}{/if}
			</strong>
		</p>
	{/if}

	<p><a href={RELEASES_PAGE}>🔗 {t.allReleases}</a></p>

	<div class="tabs" role="tablist">
		{#each PLATFORMS as p (p)}
			<button
				role="tab"
				aria-selected={selected === p}
				class:active={selected === p}
				onclick={() => (selected = p)}
			>
				{t.names[p]}
			</button>
		{/each}
	</div>

	<div class="panel">
		<a class="primary" href="{LATEST}/{files[0].file}">
			<span>{t.recommended} {t.names[selected]}</span>
			<small>{label(files[0])}</small>
		</a>

		{#if files.length > 1}
			<p class="other-title">{t.otherFiles}</p>
			<ul class="others">
				{#each files.slice(1) as f (f.file)}
					<li>
						<a href="{LATEST}/{f.file}">💾 {label(f)}</a>
						<code class="filename">{f.file}</code>
					</li>
				{/each}
			</ul>
		{/if}

		{#if t.notes[selected]}
			<p class="note">{t.notes[selected]}</p>
		{/if}
	</div>
</div>

<style>
	.downloads {
		margin: 24px 0;
	}
	.version,
	.detected {
		margin: 4px 0;
	}
	.tabs {
		margin-top: 16px;
	}
	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		border-bottom: 1px solid rgba(128, 128, 128, 0.3);
	}
	.tabs button {
		padding: 8px 16px;
		margin-bottom: -1px;
		border: none;
		border-bottom: 2px solid transparent;
		background: none;
		color: inherit;
		opacity: 0.7;
		font-weight: 500;
		font-size: 1rem;
		cursor: pointer;
	}
	.tabs button:hover {
		opacity: 1;
	}
	.tabs button.active {
		opacity: 1;
		color: var(--accent-color);
		border-bottom-color: var(--accent-color);
	}
	.panel {
		padding: 24px 0 8px;
	}
	.primary {
		display: inline-flex;
		flex-direction: column;
		padding: 12px 24px;
		border-radius: 12px;
		background: var(--accent-color);
		color: #fff !important;
		text-decoration: none !important;
		font-weight: 600;
		font-size: 18px;
	}
	.primary:hover {
		background: var(--accent-hover-color);
	}
	.primary small {
		font-weight: 400;
		font-size: 13px;
		opacity: 0.9;
	}
	.other-title {
		margin-top: 24px;
		font-weight: 600;
	}
	.filename {
		font-size: 12px;
		opacity: 0.6;
	}
	.note {
		margin-top: 16px;
		padding: 8px 16px;
		border-left: 3px solid var(--accent-color);
		background: hsl(from var(--accent-color) h s l / 0.08);
		border-radius: 4px;
		font-size: 14px;
	}
</style>
