import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defaultTheme } from '@sveltepress/theme-default';
import { sveltepress } from '@sveltepress/vite';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

const repo = 'https://github.com/Orbitale/PoS-Sum';

// The site is served at the root of its custom domain (https://pos-sum.app).
// Set SITE_BASE=/PoS-Sum to serve it from https://orbitale.github.io/PoS-Sum/ instead.
const base = (process.env.SITE_BASE ?? '') as '' | `/${string}`;

/**
 * Replaces `<!-- include: path/to/file.md -->` in Markdown pages with the content of that file,
 * before Sveltepress compiles the page (it only compiles `+page.md` files, not imported ones).
 * Headings of the included file are demoted by one level, so the page title stays the only <h1>.
 */
function includeMarkdown(): Plugin {
	return {
		name: 'pos-sum:include-markdown',
		enforce: 'pre',
		transform(src, id) {
			if (!id.endsWith('.md') || !src.includes('<!-- include:')) return;
			return src.replace(/<!--\s*include:\s*(.+?)\s*-->/g, (_, file: string) => {
				const path = resolve(dirname(id), file);
				this.addWatchFile(path);
				let inCode = false;
				return readFileSync(path, 'utf-8')
					.split('\n')
					.map((line) => {
						if (line.startsWith('```')) inCode = !inCode;
						return !inCode && /^#{1,5} /.test(line) ? `#${line}` : line;
					})
					.join('\n');
			});
		}
	};
}

const common = {
	github: repo,
	logo: '/logo.png',
	themeColor: { light: '#ffffff', dark: '#1b1b1f', primary: '#3b82f6', hover: '#2563eb' }
};

const en = {
	...common,
	navbar: [
		{ title: 'Download', to: '/download/' },
		{ title: 'Changelog', to: '/changelog/' }
	]
};

const fr = {
	...common,
	navbar: [
		{ title: 'Télécharger', to: '/download/' },
		{ title: 'Journal des modifications', to: '/changelog/' }
	],
	i18n: {
		navbarMenu: 'Menu',
		onThisPage: 'Sur cette page',
		previousPage: 'Page précédente',
		nextPage: 'Page suivante',
		localeSwitcher: 'Langue',
		localePageUnavailable: "Cette page n'existe pas en français : retour à l'accueil.",
		searchPlaceholder: 'Rechercher',
		searchNoResults: 'Aucun résultat',
		searchClose: 'Fermer',
		searchClear: 'Effacer'
	}
};

export default defineConfig({
	plugins: [
		includeMarkdown(),
		sveltepress({
			theme: defaultTheme(en),
			siteConfig: {
				title: 'PoS-Sum',
				description: 'A lightweight, offline point of sale for Windows, Linux, macOS and Android.'
			},
			locales: {
				'/': { lang: 'en', label: 'English', theme: en },
				'/fr/': { lang: 'fr', label: 'Français', theme: fr }
			},
			svelteKitOptions: {
				preprocess: [vitePreprocess()],
				adapter: adapter({ pages: 'dist' }),
				// Absolute paths: Sveltepress needs them to detect the locale of prerendered pages.
				paths: { base, relative: false }
			}
		})
	],
	server: {
		// Screenshots are imported from the repository's docs/ directory.
		fs: { allow: [fileURLToPath(new URL('..', import.meta.url))] }
	}
});
