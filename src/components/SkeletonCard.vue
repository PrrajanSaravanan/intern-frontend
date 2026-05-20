<script setup></script>

<template>
  <div class="skeleton-card">
    <div class="row">
      <div class="circle pulse" />
      <div class="lines">
        <div class="line short pulse" />
        <div class="line xshort pulse" />
      </div>
    </div>
    <div class="title-line pulse" />
    <div class="pills-row">
      <div class="pill pulse" />
      <div class="pill pulse" />
    </div>
    <div class="desc-line pulse" />
    <div class="desc-line short pulse" />
    <div class="bottom pulse" />
  </div>
</template>

<style scoped>
.skeleton-card {
  background: var(--color-bg-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: 20px;
  height: 200px;
}

.pulse {
  background: #E5E7EB;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.row { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }

.circle { width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0; }

.lines { flex: 1; display: flex; flex-direction: column; gap: 6px; }

.line { height: 12px; border-radius: 6px; }
.line.short { width: 60%; }
.line.xshort { width: 40%; }

.title-line { height: 18px; border-radius: 6px; width: 70%; margin-bottom: 10px; }

.pills-row { display: flex; gap: 8px; margin-bottom: 10px; }
.pill { height: 24px; width: 80px; border-radius: var(--radius-pill); }

.desc-line { height: 12px; border-radius: 6px; margin-bottom: 6px; }
.desc-line.short { width: 80%; }

.bottom { height: 12px; border-radius: 6px; width: 40%; margin-top: 8px; }
</style>
