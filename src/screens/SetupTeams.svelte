<!-- H-04 Pemain & tim (mode Satu HP). Draf diedit di layar ini, baru disimpan ke sesi saat Lanjut. -->
<script lang="ts">
  import { go } from '../app/router.svelte';
  import { newId } from '../app/storage';
  import { app, dispatch } from '../app/store.svelte';
  import TopBar from '../components/TopBar.svelte';
  import { newSeed } from '../core/random';
  import { autoSplit, headcount, makeTeams, MAX_TEAMS, teamColor, teamSymbol } from '../core/teams';
  import type { ColorIndex, Player, Team } from '../core/types';
  import { seasonInfo } from '../content/seasons';

  const session = app.session;
  const names = session ? seasonInfo(session.season).pack.teamNames : [];

  type Style = 'nama' | 'jumlah' | 'sendiri';
  let style = $state<Style>(session && session.teams.length && session.players.length === 0 ? 'jumlah' : 'nama');
  let teams = $state<Team[]>(session?.teams.length ? session.teams : makeTeams(3, names, newId));
  let players = $state<Player[]>(session?.players ?? []);
  let input = $state('');
  let selected = $state<string | null>(null);
  let editingTeam = $state<string | null>(null);

  $effect(() => {
    if (!app.session) go({ name: 'beranda' });
  });

  function setCount(n: number) {
    n = Math.max(1, Math.min(MAX_TEAMS, n));
    if (n === teams.length) return;
    if (n > teams.length) {
      const extra = makeTeams(n, names, newId).slice(teams.length);
      teams = [...teams, ...extra];
    } else {
      const keep = teams.slice(0, n);
      const ids = new Set(keep.map((t) => t.id));
      // Pemain dari tim yang dihapus pindah ke tim yang anggotanya paling sedikit.
      players = players.map((p) => (ids.has(p.teamId) ? p : { ...p, teamId: smallest(keep).id }));
      teams = keep;
    }
  }

  function smallest(list: Team[] = teams) {
    return list.reduce((best, t) => (headcount(t, players) < headcount(best, players) ? t : best));
  }

  function addPlayer() {
    const name = input.trim().replace(/\s+/g, ' ').slice(0, 30);
    if (!name) return;
    players = [...players, { id: newId(), name, teamId: smallest().id, hasPhone: false }];
    input = '';
  }

  function shuffleTeams() {
    players = autoSplit(players, teams, newSeed());
  }

  function moveTo(teamId: string) {
    players = players.map((p) => (p.id === selected ? { ...p, teamId } : p));
    selected = null;
  }
  function removeSelected() {
    players = players.filter((p) => p.id !== selected);
    selected = null;
  }
  function renameTeam(id: string, name: string) {
    const clean = name.trim().replace(/\s+/g, ' ').slice(0, 30);
    if (clean) teams = teams.map((t) => (t.id === id ? { ...t, name: clean } : t));
    editingTeam = null;
  }
  function setUnnamed(id: string, n: number) {
    teams = teams.map((t) => (t.id === id ? { ...t, unnamed: Math.max(0, Math.min(30, n)) } : t));
  }

  /** "Main sendiri-sendiri": setiap pemain menjadi tim 1 orang (maks. 6). */
  const soloTeams = $derived(
    players.slice(0, MAX_TEAMS).map((p, i) => ({ id: p.id, name: p.name, colorIndex: i as ColorIndex, unnamed: 0 })),
  );

  const finalTeams = $derived<Team[]>(
    style === 'sendiri'
      ? soloTeams
      : style === 'jumlah'
        ? teams
        : teams.map((t) => ({ ...t, unnamed: 0 })),
  );
  const finalPlayers = $derived<Player[]>(
    style === 'sendiri'
      ? players.slice(0, MAX_TEAMS).map((p) => ({ ...p, teamId: p.id }))
      : style === 'jumlah'
        ? []
        : players,
  );
  const total = $derived(finalTeams.reduce((sum, t) => sum + headcount(t, finalPlayers), 0));
  const valid = $derived(
    style === 'sendiri'
      ? players.length >= 2 && players.length <= MAX_TEAMS
      : finalTeams.every((t) => headcount(t, finalPlayers) > 0),
  );
  const hint = $derived(
    style === 'sendiri'
      ? players.length < 2
        ? 'Tambahkan minimal 2 pemain'
        : players.length > MAX_TEAMS
          ? `Maksimal ${MAX_TEAMS} pemain untuk main sendiri-sendiri`
          : ''
      : valid
        ? ''
        : 'Setiap tim butuh minimal 1 orang',
  );

  function next() {
    if (!valid) return;
    dispatch({ type: 'setTeams', teams: finalTeams, players: finalPlayers });
    if (finalTeams.length === 1) {
      dispatch({ type: 'setMode', mode: 'bersama' });
      dispatch({ type: 'beginPlay' });
      go({ name: 'main' });
    } else go({ name: 'baru', step: 'mode' });
  }
</script>

<main class="screen">
  <TopBar title="Pemain & tim" onback={() => go({ name: 'baru', step: 'perangkat' })}>
    {#snippet right()}<span class="chip">{total} orang</span>{/snippet}
  </TopBar>

  <div class="body">
    <div class="seg" role="tablist" aria-label="Cara mengisi">
      <button role="tab" aria-selected={style === 'nama'} onclick={() => (style = 'nama')}>Nama</button>
      <button role="tab" aria-selected={style === 'jumlah'} onclick={() => (style = 'jumlah')}>Hanya jumlah</button>
      <button role="tab" aria-selected={style === 'sendiri'} onclick={() => (style = 'sendiri')}>Sendiri-sendiri</button>
    </div>

    {#if style !== 'sendiri'}
      <div class="row">
        <span class="tiny muted strong">Jumlah tim</span>
        <span class="spacer"></span>
        <button class="step" onclick={() => setCount(teams.length - 1)} disabled={teams.length <= 1} aria-label="Kurangi tim">−</button>
        <b class="count">{teams.length}</b>
        <button class="step" onclick={() => setCount(teams.length + 1)} disabled={teams.length >= MAX_TEAMS} aria-label="Tambah tim">+</button>
      </div>
    {/if}

    {#if style !== 'jumlah'}
      <form class="add" onsubmit={(e) => (e.preventDefault(), addPlayer())}>
        <input bind:value={input} placeholder="Ketik nama, lalu Enter" maxlength="30" enterkeyhint="next" aria-label="Nama pemain" />
        <button class="btn sm" type="submit" disabled={!input.trim()}>+ Tambah</button>
      </form>
    {/if}

    {#if style === 'sendiri'}
      <p class="tiny muted">Setiap pemain menjadi tim sendiri (2–{MAX_TEAMS} orang).</p>
      <div class="pills">
        {#each soloTeams as t (t.id)}
          <button class="pill" style:--c={teamColor(t.colorIndex)} onclick={() => (players = players.filter((p) => p.id !== t.id))}>
            <span style:color="var(--c)">{teamSymbol(t.colorIndex)}</span> {t.name} ✕
          </button>
        {/each}
      </div>
    {:else}
      {#each teams as t (t.id)}
        <section class="team" style:--c={teamColor(t.colorIndex)}>
          <div class="row">
            <span class="sym" aria-hidden="true">{teamSymbol(t.colorIndex)}</span>
            {#if editingTeam === t.id}
              <!-- svelte-ignore a11y_autofocus -->
              <input class="rename" value={t.name} autofocus maxlength="30"
                onblur={(e) => renameTeam(t.id, e.currentTarget.value)}
                onkeydown={(e) => e.key === 'Enter' && e.currentTarget.blur()} aria-label="Nama tim" />
            {:else}
              <button class="tname" onclick={() => (editingTeam = t.id)} aria-label="Ganti nama {t.name}">{t.name} ✎</button>
            {/if}
            <span class="spacer"></span>
            {#if style === 'jumlah'}
              <button class="step" onclick={() => setUnnamed(t.id, t.unnamed - 1)} aria-label="Kurangi orang">−</button>
              <b class="count">{t.unnamed}</b>
              <button class="step" onclick={() => setUnnamed(t.id, t.unnamed + 1)} aria-label="Tambah orang">+</button>
            {:else}
              <span class="tiny muted">{players.filter((p) => p.teamId === t.id).length}</span>
            {/if}
          </div>
          {#if style === 'nama'}
            <div class="pills">
              {#each players.filter((p) => p.teamId === t.id) as p (p.id)}
                <button class="pill" class:sel={selected === p.id} onclick={() => (selected = selected === p.id ? null : p.id)}>{p.name}</button>
              {:else}
                <span class="tiny muted">Belum ada pemain</span>
              {/each}
            </div>
            {#if selected && players.find((p) => p.id === selected)?.teamId === t.id}
              <div class="move">
                <span class="tiny muted">Pindah ke:</span>
                {#each teams.filter((o) => o.id !== t.id) as o (o.id)}
                  <button class="pill" style:color={teamColor(o.colorIndex)} onclick={() => moveTo(o.id)}>{teamSymbol(o.colorIndex)} {o.name}</button>
                {/each}
                <button class="pill danger" onclick={removeSelected}>Hapus</button>
              </div>
            {/if}
          {/if}
        </section>
      {/each}
    {/if}

    {#if hint}<p class="tiny hint">{hint}</p>{/if}
  </div>

  <div class="bottom">
    {#if style === 'nama'}
      <button class="btn ghost sm" onclick={shuffleTeams} disabled={players.length < 2}>🔀 Kocok</button>
    {/if}
    <button class="btn" onclick={next} disabled={!valid}>Lanjut</button>
  </div>
</main>

<style>
  .seg {
    display: flex;
    background: var(--surface-2);
    border-radius: 14px;
    padding: 4px;
  }
  .seg button {
    flex: 1;
    border: 0;
    background: none;
    border-radius: 10px;
    padding: 10px 4px;
    font-weight: 800;
    font-size: 0.85rem;
    color: var(--ink-2);
  }
  .seg button[aria-selected='true'] {
    background: var(--surface);
    color: var(--ink);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  }
  .strong {
    font-weight: 800;
  }
  .step {
    width: 38px;
    height: 38px;
    border: 0;
    border-radius: 10px;
    background: var(--surface-2);
    font-weight: 800;
    font-size: 1.1rem;
  }
  .step:disabled {
    opacity: 0.4;
  }
  .count {
    min-width: 24px;
    text-align: center;
    font-size: 1.1rem;
  }
  .add {
    display: flex;
    gap: 8px;
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: 16px;
    padding: 6px 6px 6px 14px;
  }
  .add input {
    flex: 1;
    min-width: 0;
    border: 0;
    background: none;
    font: inherit;
    font-size: 1rem;
    color: var(--ink);
    outline: none;
  }
  .team {
    background: var(--surface);
    border: 1px solid var(--line);
    border-left: 6px solid var(--c);
    border-radius: 14px;
    padding: 10px 12px;
  }
  .sym {
    color: var(--c);
    font-weight: 800;
  }
  .tname {
    border: 0;
    background: none;
    padding: 4px 0;
    font-weight: 800;
    font-size: 1rem;
  }
  .rename {
    font: inherit;
    font-weight: 800;
    border: 2px solid var(--c);
    border-radius: 8px;
    padding: 4px 8px;
    min-width: 0;
    flex: 1;
  }
  .pills,
  .move {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 8px;
    align-items: center;
  }
  .pill {
    border: 0;
    border-radius: 99px;
    background: var(--surface-2);
    padding: 7px 12px;
    font-weight: 700;
    font-size: 0.88rem;
  }
  .pill.sel {
    background: var(--ink);
    color: var(--bg);
  }
  .pill.danger {
    color: var(--bad);
  }
  .hint {
    color: var(--bad);
    font-weight: 700;
    margin: 0;
  }
</style>
