<template>
  <div class="onion-skeleton">
    <div class="onion-skel-hero">
      <div class="onion-skel-pulse onion-skel-avatar" />
      <div class="onion-skel-pulse onion-skel-title" />
      <div class="onion-skel-pulse onion-skel-kicker" />
    </div>

    <div class="onion-skel-nav">
      <div v-for="n in 5" :key="n" class="onion-skel-pulse onion-skel-tab" />
    </div>

    <div class="onion-wrap onion-skel-body">
      <div class="onion-skel-pulse onion-skel-heading" />

      <div class="onion-skel-grid">
        <div v-for="i in 6" :key="i" class="onion-skel-row">
          <div class="onion-skel-pulse onion-skel-thumb" />
          <div class="onion-skel-lines">
            <div class="onion-skel-pulse onion-skel-line onion-skel-line--lg" />
            <div class="onion-skel-pulse onion-skel-line onion-skel-line--price" />
            <div class="onion-skel-pulse onion-skel-line" />
            <div class="onion-skel-pulse onion-skel-line onion-skel-line--sm" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.onion-skeleton {
  min-height: 100dvh;
  background: var(--onion-bg);
}

.onion-skel-hero {
  background: radial-gradient(
    90% 65% at 50% 42%,
    var(--onion-azul-glow),
    var(--onion-azul) 76%
  );
  padding: 44px 16px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.onion-skel-avatar {
  width: 112px;
  height: 112px;
  border-radius: 50%;
}

.onion-skel-title {
  width: min(70vw, 280px);
  height: 44px;
  border-radius: 10px;
}

.onion-skel-kicker {
  width: 140px;
  height: 16px;
  border-radius: 999px;
}

.onion-skel-nav {
  background: var(--onion-carbon);
  height: 48px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  overflow: hidden;
}

.onion-skel-tab {
  width: 72px;
  height: 16px;
  border-radius: 6px;
  flex-shrink: 0;
}

.onion-skel-body {
  padding: 40px 16px 64px;
}

.onion-skel-heading {
  width: 210px;
  height: 42px;
  border-radius: 10px;
  margin-bottom: 28px;
}

.onion-skel-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr));
  gap: 22px 44px;
}

.onion-skel-row {
  display: grid;
  grid-template-columns: 124px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.onion-skel-thumb {
  width: 124px;
  height: 124px;
  border-radius: 20px;
}

.onion-skel-lines {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 4px;
}

.onion-skel-line {
  height: 13px;
  width: 92%;
  border-radius: 6px;
}

.onion-skel-line--lg {
  height: 22px;
  width: 72%;
}

.onion-skel-line--price {
  height: 18px;
  width: 34%;
}

.onion-skel-line--sm {
  width: 58%;
}

.onion-skel-pulse {
  background: linear-gradient(
    90deg,
    rgba(160, 150, 146, 0.16) 25%,
    rgba(160, 150, 146, 0.28) 50%,
    rgba(160, 150, 146, 0.16) 75%
  );
  background-size: 200% 100%;
  animation: onion-shimmer 1.5s ease-in-out infinite;
}

@keyframes onion-shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
