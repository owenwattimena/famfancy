<script lang="ts">
  import type { Snippet } from 'svelte';

  let { title, onback, right }: { title: string; onback?: () => void; right?: Snippet } = $props();
</script>

<div class="ornament"></div>
<div class="topbar">
  {#if onback}<button class="icon-btn" onclick={onback} aria-label="Kembali">←</button>{/if}
  <span class="title">{title}</span>
  <span class="spacer"></span>
  {@render right?.()}
</div>
