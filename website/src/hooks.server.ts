import type { Handle } from '@sveltejs/kit/hooks';

// Sets <html lang> from the URL, since French pages live under /fr/.
export const handle: Handle = ({ event, resolve }) => {
	const lang = /\/fr(\/|$)/.test(event.url.pathname) ? 'fr' : 'en';
	return resolve(event, { transformPageChunk: ({ html }) => html.replace('%lang%', lang) });
};
