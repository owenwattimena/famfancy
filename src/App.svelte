<script lang="ts">
  import { router } from './app/router.svelte';
  import Home from './screens/Home.svelte';
  import Placeholder from './screens/Placeholder.svelte';
</script>

{#if router.route.name === 'beranda'}
  <Home />
{:else}
  <Placeholder route={router.route} />
{/if}
