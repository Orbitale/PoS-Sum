<script lang="ts">
	import { onMount } from 'svelte';
	import { isTauri } from '@tauri-apps/api/core';
	import { t, locale } from '#lib/i18n/index.ts';
	import {
		androidInstaller,
		checkForUpdate,
		downloadSource,
		inlineMarkdownToHtml,
		PLAY_STORE_URL,
		WEBSITE_URL,
		type UpdateCheckResult
	} from '#lib/updates/index.ts';

	let { currentVersion, os = '' }: { currentVersion: string; os?: string } = $props();

	const source = $derived(downloadSource(os, androidInstaller()));

	const downloadLabels = {
		website: 'updates.download',
		playStore: 'updates.downloadPlayStore'
	} as const;

	let result = $state<UpdateCheckResult | null>(null);
	let isChecking = $state(false);

	async function check() {
		isChecking = true;
		try {
			// The check starts right away, but the result is shown after at least 500ms,
			// so the "checking" message doesn't just flash when GitHub answers quickly.
			const [checkResult] = await Promise.all([
				checkForUpdate(currentVersion, $locale),
				new Promise((resolve) => setTimeout(resolve, 500))
			]);
			result = checkResult;
		} finally {
			isChecking = false;
		}
	}

	async function openDownloadPage() {
		const url =
			source === 'playStore'
				? PLAY_STORE_URL
				: $locale === 'en'
					? `${WEBSITE_URL}/`
					: `${WEBSITE_URL}/${$locale}/`;
		if (isTauri()) {
			const { openUrl } = await import('@tauri-apps/plugin-opener');
			await openUrl(url);
		} else {
			window.open(url, '_blank', 'noopener');
		}
	}

	onMount(check);
</script>

<div class="mt-3" data-testid="update-checker">
	<h2 class="h6 fw-semibold">{$t('updates.title')}</h2>

	{#if isChecking || result === null}
		<p class="m-0 small text-body-secondary">
			<span class="rotating">🔾</span> {$t('updates.checking')}
		</p>
	{:else if result.status === 'offline'}
		<p class="m-0 small text-body-secondary">{$t('updates.offline')}</p>
	{:else}
		{#if result.status === 'upToDate'}
			<p class="m-0 small text-success">{$t('updates.upToDate')}</p>
		{:else if result.status === 'error'}
			<p class="m-0 small text-danger">{$t('updates.error', { error: result.error })}</p>
		{:else}
			<p class="mb-2 small fw-semibold text-primary">
				{$t('updates.available', { version: result.latestVersion })}
			</p>
			{#each result.entries as entry (entry.version)}
				<h3 class="h6 small fw-semibold mb-1">
					{entry.date ? `${entry.version} (${entry.date})` : entry.version}
				</h3>
				<ul class="small mb-2 ps-3">
					{#each entry.items as item, i (i)}
						<li>{@html inlineMarkdownToHtml(item)}</li>
					{/each}
				</ul>
			{/each}
			<button class="btn btn-primary btn-sm fw-semibold me-1" onclick={openDownloadPage}>
				{$t(downloadLabels[source])}
			</button>
		{/if}
		<button class="btn btn-outline-primary btn-sm py-0 mt-1 fw-semibold" onclick={check}>
			{$t('updates.checkAgain')}
		</button>
	{/if}
</div>

<style>
	.rotating {
		animation: spin 1s linear infinite;
		display: inline-block;
		font-size: 18px;
		line-height: 16px;
		height: 20px;
	}
	@keyframes spin {
		0% {
			transform: rotate(0);
		}
		100% {
			transform: rotate(360deg);
		}
	}
</style>
