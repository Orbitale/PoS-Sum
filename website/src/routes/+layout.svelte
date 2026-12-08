<script>
	const { children } = $props();
</script>

{@render children?.()}

<style>
  :global {
    a {
        color: #1d4ed8;
    }
    a:hover {
        color: #3b82f6;
    }
  }
</style>