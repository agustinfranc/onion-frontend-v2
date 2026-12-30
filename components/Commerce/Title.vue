<template>
  <header class="onion-hero">
    <img
      v-if="commerce.cover_dirname && !coverError"
      :src="commerce.cover_dirname"
      :alt="commerce.fullname"
      class="onion-hero__cover"
      fetchpriority="high"
      @error="coverError = true"
    >
    <div class="onion-hero__scrim" aria-hidden="true" />

    <div class="onion-hero__inner onion-wrap">
      <div v-if="commerce.avatar_dirname && !avatarError" class="onion-hero__avatar-ring">
        <img
          :src="commerce.avatar_dirname"
          :alt="commerce.fullname"
          class="onion-hero__avatar"
          width="112"
          height="112"
          @error="avatarError = true"
        >
      </div>

      <h1 class="onion-hero__title">{{ commerce.fullname }}</h1>

      <p class="onion-hero__kicker">{{ $t("Digital menu") }}</p>

      <div class="onion-hero__links">
        <CommerceLinks variant="hero" />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import type { Commerce } from "~/interfaces/commerce";

const commerce = useState<Commerce>("commerce");
const coverError = ref(false);
const avatarError = ref(false);
</script>

<style scoped lang="scss">
.onion-hero {
  position: relative;
  overflow: hidden;
  background: radial-gradient(
    90% 65% at 50% 42%,
    var(--onion-azul-glow),
    var(--onion-azul) 76%
  );
  color: #ffffff;
  text-align: center;
  padding: clamp(36px, 7vw, 56px) 16px clamp(26px, 4.5vw, 36px);
}

.onion-hero__cover {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  opacity: 0.42;
  filter: saturate(0.95) contrast(1.04);
  transform: scale(1.02);
  pointer-events: none;
}

.onion-hero__scrim {
  position: absolute;
  inset: 0;
  background: radial-gradient(
      90% 65% at 50% 38%,
      rgba(20, 96, 122, 0.48),
      rgba(13, 74, 94, 0.82) 72%
    ),
    linear-gradient(
      180deg,
      rgba(13, 74, 94, 0.25) 0%,
      rgba(20, 22, 24, 0.72) 100%
    );
  pointer-events: none;
}

.onion-hero__inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.onion-hero__avatar-ring {
  width: 114px;
  height: 114px;
  border-radius: 50%;
  padding: 3px;
  background: linear-gradient(
    145deg,
    var(--onion-damasco),
    rgba(252, 187, 124, 0.35)
  );
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.38);
  margin-bottom: 18px;
}

.onion-hero__avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  background: var(--onion-carbon);
}

.onion-hero__title {
  font-family: var(--onion-font-display);
  font-weight: 800;
  font-size: clamp(48px, 14vw, 88px);
  line-height: 0.94;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #ffffff;
  margin: 0;
  text-shadow: 0 0 8px rgba(255, 214, 150, 0.45),
    0 0 24px rgba(255, 186, 110, 0.35), 0 4px 16px rgba(0, 0, 0, 0.35);
}

.onion-hero__kicker {
  font-family: var(--onion-font-kicker);
  font-weight: 600;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: 0.32em;
  text-indent: 0.32em;
  text-transform: uppercase;
  color: var(--onion-damasco);
  margin: 14px 0 0;
}

.onion-hero__links {
  margin-top: 22px;
}
</style>
