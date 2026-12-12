<!-- Bukit di bawah hero (Beranda, Pilih game). SVG ringan, warna dari token musim. -->
<script lang="ts">
  let { height = 58 }: { height?: number } = $props();
</script>

<svg class="hills" style:height="{height}px" viewBox="0 0 300 58" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 40 Q60 18 120 36 T240 30 T300 34 V58 H0Z" fill="var(--hill)" />
  <path d="M0 48 Q80 30 160 46 T300 42 V58 H0Z" fill="var(--bg)" />
  <g class="only-natal" fill="var(--tree)">
    <path d="M22 44 l8 -20 l8 20z" /><path d="M34 46 l6 -14 l6 14z" />
    <path d="M252 40 l9 -22 l9 22z" /><path d="M266 43 l6 -14 l6 14z" />
  </g>
  <g class="only-paskah">
    <circle cx="30" cy="40" r="5" fill="#fff" /><circle cx="44" cy="43" r="4" fill="#f6e7bf" />
    <circle cx="262" cy="38" r="5" fill="#fff" /><circle cx="276" cy="42" r="4" fill="#e9ddf7" />
  </g>
</svg>

<style>
  .hills {
    position: absolute;
    left: 0;
    right: 0;
    bottom: -1px;
    width: 100%;
    display: block;
  }
</style>
