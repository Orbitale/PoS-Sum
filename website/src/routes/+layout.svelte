<script>
	import '../app.css';
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';

	const { children } = $props();

	// Root of the website, with its base path when it is not served at the root of its domain (e.g. "/PoS-Sum/").
	const root = resolve('/');

	/** @param {URL} url */
	const languageOf = (url) =>
		url.pathname.startsWith(`${root}fr/`) || url.pathname === `${root}fr` ? 'fr' : 'en';

	// When the visitor goes from a page in one language to a page in the other one (with the language selector),
	// that language becomes their choice: the home page will no longer redirect them according to their browser's
	// language (see the script in src/app.html, which uses the same localStorage key).
	afterNavigate(({ from, to }) => {
		if (!from?.url || !to?.url) return;
		const language = languageOf(to.url);
		if (language === languageOf(from.url)) return;
		try {
			localStorage.setItem('POS_SUM_LANG', language);
		} catch {
			// localStorage unavailable: nothing to remember.
		}
	});
</script>

{@render children?.()}
