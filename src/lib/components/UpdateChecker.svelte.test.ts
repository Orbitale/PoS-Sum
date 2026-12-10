import { render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('#lib/updates/index.ts', async (importOriginal) => ({
	...(await importOriginal<typeof import('#lib/updates/index.ts')>()),
	checkForUpdate: vi.fn()
}));

import { checkForUpdate } from '#lib/updates/index.ts';
import { locale } from '#lib/i18n/index.ts';
import UpdateChecker from './UpdateChecker.svelte';

describe('UpdateChecker', () => {
	beforeEach(() => {
		locale.set('fr');
		vi.mocked(checkForUpdate).mockReset();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('shows the result after at least 500ms, even when the check is faster', async () => {
		vi.useFakeTimers();
		vi.mocked(checkForUpdate).mockResolvedValue({ status: 'upToDate', latestVersion: 'v1.0.0' });
		render(UpdateChecker, { props: { currentVersion: 'v1.0.0' } });

		await vi.advanceTimersByTimeAsync(499);
		expect(checkForUpdate).toHaveBeenCalledOnce();
		expect(screen.getByText("Recherche d'une nouvelle version...")).toBeInTheDocument();

		await vi.advanceTimersByTimeAsync(1);
		expect(screen.getByText("L'application est à jour.")).toBeInTheDocument();
	});

	it('waits for the check to end when it takes more than 500ms', async () => {
		vi.useFakeTimers();
		vi.mocked(checkForUpdate).mockImplementation(
			() =>
				new Promise((resolve) =>
					setTimeout(() => resolve({ status: 'upToDate', latestVersion: 'v1.0.0' }), 1000)
				)
		);
		render(UpdateChecker, { props: { currentVersion: 'v1.0.0' } });

		await vi.advanceTimersByTimeAsync(999);
		expect(screen.getByText("Recherche d'une nouvelle version...")).toBeInTheDocument();

		await vi.advanceTimersByTimeAsync(1);
		expect(screen.getByText("L'application est à jour.")).toBeInTheDocument();
	});

	it('only shows a message when offline', async () => {
		vi.mocked(checkForUpdate).mockResolvedValue({ status: 'offline' });
		render(UpdateChecker, { props: { currentVersion: 'v1.0.0' } });

		expect(
			await screen.findByText(
				'Pas connecté à internet, impossible de vérifier si une nouvelle version existe'
			)
		).toBeInTheDocument();
		expect(screen.queryByRole('button')).not.toBeInTheDocument();
		expect(checkForUpdate).toHaveBeenCalledWith('v1.0.0', 'fr');
	});

	it('lists the changes of the new versions', async () => {
		vi.mocked(checkForUpdate).mockResolvedValue({
			status: 'available',
			latestVersion: 'v1.2.0',
			releaseUrl: 'https://example.com',
			entries: [
				{ version: 'v1.2.0', date: '2026-12-20', items: ['Nouveauté'] },
				{ version: 'v1.1.0', date: null, items: ['Refonte', 'Correction'] }
			]
		});
		render(UpdateChecker, { props: { currentVersion: 'v1.0.7' } });

		expect(
			await screen.findByText('Une nouvelle version est disponible : v1.2.0')
		).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: 'v1.2.0 (2026-12-20)' })).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: 'v1.1.0' })).toBeInTheDocument();
		expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
			'Nouveauté',
			'Refonte',
			'Correction'
		]);
	});

	it('says when the application is up to date', async () => {
		vi.mocked(checkForUpdate).mockResolvedValue({ status: 'upToDate', latestVersion: 'v1.0.0' });
		render(UpdateChecker, { props: { currentVersion: 'v1.0.0' } });

		expect(await screen.findByText("L'application est à jour.")).toBeInTheDocument();
	});
	it('opens the website to download a new version on desktop', async () => {
		vi.mocked(checkForUpdate).mockResolvedValue({
			status: 'available',
			latestVersion: 'v1.2.0',
			releaseUrl: 'https://example.com',
			entries: []
		});
		const open = vi.spyOn(window, 'open').mockReturnValue(null);
		render(UpdateChecker, { props: { currentVersion: 'v1.0.0', os: 'linux' } });

		(
			await screen.findByRole('button', {
				name: 'Ouvrir le site pour télécharger la nouvelle version'
			})
		).click();
		await vi.waitFor(() =>
			expect(open).toHaveBeenCalledWith('https://pos-sum.app/fr/', '_blank', 'noopener')
		);
		open.mockRestore();
	});

	it('opens the website on Android when the APK was installed manually', async () => {
		vi.mocked(checkForUpdate).mockResolvedValue({
			status: 'available',
			latestVersion: 'v1.2.0',
			releaseUrl: 'https://example.com',
			entries: []
		});
		window.PosSumInstallSource = { installer: () => '' };
		const open = vi.spyOn(window, 'open').mockReturnValue(null);
		render(UpdateChecker, { props: { currentVersion: 'v1.0.0', os: 'android' } });

		(
			await screen.findByRole('button', {
				name: 'Ouvrir le site pour télécharger la nouvelle version'
			})
		).click();
		await vi.waitFor(() =>
			expect(open).toHaveBeenCalledWith('https://pos-sum.app/fr/', '_blank', 'noopener')
		);
		open.mockRestore();
		delete window.PosSumInstallSource;
	});

	it('opens the Play Store on Android when installed from it, the only update source it allows', async () => {
		vi.mocked(checkForUpdate).mockResolvedValue({
			status: 'available',
			latestVersion: 'v1.2.0',
			releaseUrl: 'https://example.com',
			entries: []
		});
		window.PosSumInstallSource = { installer: () => 'com.android.vending' };
		const open = vi.spyOn(window, 'open').mockReturnValue(null);
		render(UpdateChecker, { props: { currentVersion: 'v1.0.0', os: 'android' } });

		(
			await screen.findByRole('button', { name: 'Ouvrir le Google Play Store pour mettre à jour' })
		).click();
		await vi.waitFor(() =>
			expect(open).toHaveBeenCalledWith(
				'https://play.google.com/store/apps/details?id=com.orbitale.pos_sum',
				'_blank',
				'noopener'
			)
		);
		open.mockRestore();
		delete window.PosSumInstallSource;
	});
});
