<!-- H-10 Cara main: maksimal 4 poin untuk dibacakan, pengaturan terlipat. -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { icon, title, points, summary, error = '', config, onstart }: {
    icon: string; title: string; points: string[]; summary: string; error?: string;
    /** Form pengaturan game (terlipat). */
    config?: Snippet; onstart: () => void;
  } = $props();

  let open = $state(false);
</script>

<div class="body">
  <div class="big" aria-hidden="true">{icon}</div>
  <h1 class="h-display center">Cara main</h1>
  <p class="tiny muted center">Bacakan keras-keras 📣</p>
  <ol class="list">
    {#each points.slice(0, 4) as p, i}
      <li class="card row"><b class="n">{i + 1}</b><span>{p}</span></li>
    {/each}
  </ol>
  {#if config}
    <button class="link" onclick={() => (open = !open)} aria-expanded={open}>⚙️ Atur game ({summary}) {open ? '▴' : '▾'}</button>
    {#if open}<div class="card">{@render config()}</div>{/if}
  {/if}
  {#if error}<p class="err" role="alert">{error}</p>{/if}
</div>
<div class="bottom"><button class="btn lg" onclick={onstart}>Mulai {title}</button></div>

<style>
  .big {
    font-size: 3.4rem;
    text-align: center;
  }
  .center {
    text-align: center;
    margin: 0;
  }
  .list {
    list-style: none;
    margin: 6px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .list li {
    line-height: 1.35;
  }
  .n {
    font-size: 1.4rem;
    min-width: 22px;
  }
  .link {
    border: 0;
    background: none;
    color: var(--primary);
    font-weight: 800;
    text-align: left;
    padding: 6px 0;
  }
  .err {
    color: var(--bad);
    font-weight: 700;
    margin: 0;
  }
</style>
