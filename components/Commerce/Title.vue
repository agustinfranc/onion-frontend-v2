<template>
  <!-- Artwork / Banner Hero mode: when commerce has a cover banner and no title text -->
  <header v-if="isBannerMode" class="onion-banner">
    <h1 class="onion-sr-only">{{ commerce.name }}</h1>

    <div class="onion-banner__stage">
      <img
        :src="commerce.cover_dirname!"
        alt=""
        aria-hidden="true"
        class="onion-banner__backdrop"
      >
      <img
        :src="commerce.cover_dirname!"
        :alt="commerce.name"
        class="onion-banner__img"
        fetchpriority="high"
        @error="coverError = true"
      >
    </div>

    <div v-if="hasAvatar || hasSocialLinks" class="onion-banner__bar">
      <div class="onion-wrap onion-banner__bar-inner">
        <div v-if="hasAvatar" class="onion-banner__avatar-ring">
          <img
            :src="commerce.avatar_dirname!"
            :alt="commerce.name"
            class="onion-banner__avatar"
            width="86"
            height="86"
            @error="avatarError = true"
          >
        </div>

        <CommerceLinks variant="surface" />
      </div>
    </div>
  </header>

  <!-- Standard Editorial Hero mode (e.g. Marlon: avatar + display title + ambient cover) -->
  <header v-else class="onion-hero">
    <img
      v-if="hasCover"
      :src="commerce.cover_dirname!"
      :alt="displayTitle || commerce.name"
      class="onion-hero__cover"
      fetchpriority="high"
      @error="coverError = true"
    >
    <div class="onion-hero__scrim" aria-hidden="true" />

    <div class="onion-hero__inner onion-wrap">
      <div v-if="hasAvatar" class="onion-hero__avatar-ring">
        <img
          :src="commerce.avatar_dirname!"
          :alt="displayTitle || commerce.name"
          class="onion-hero__avatar"
          width="112"
          height="112"
          @error="avatarError = true"
        >
      </div>

      <h1 v-if="displayTitle" class="onion-hero__title">{{ displayTitle }}</h1>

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

const displayTitle = computed(() => commerce.value?.fullname?.trim() ?? "");
const hasCover = computed(() =>
  Boolean(commerce.value?.cover_dirname && !coverError.value)
);
const hasAvatar = computed(() =>
  Boolean(commerce.value?.avatar_dirname && !avatarError.value)
);
const isBannerMode = computed(() => hasCover.value && !displayTitle.value);
const hasSocialLinks = computed(() => {
  const c = commerce.value;
  if (!c) return false;
  return Boolean(
    c.whatsapp_number ||
      c.instagram_account ||
      c.maps_account ||
      c.phone_number ||
      c.facebook_account ||
      c.tiktok_account ||
      c.youtube_account
  );
});
</script>

<style scoped lang="scss">
.onion-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* --- Clean Banner Hero (artwork / storefront cover with no overlay text) --- */
.onion-banner {
  background: var(--onion-bg);
}

.onion-banner__stage {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--onion-surface);
  max-height: 360px;
}

.onion-banner__backdrop {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(26px) saturate(1.08);
  transform: scale(1.16);
  opacity: 0.55;
  pointer-events: none;
}

.onion-banner__img {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: auto;
  max-height: 360px;
  object-fit: contain;
}

.onion-banner__bar {
  background: var(--onion-bg);
  padding: 14px 16px 16px;
}

.onion-banner__bar-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.onion-banner__avatar-ring {
  position: relative;
  z-index: 2;
  width: 90px;
  height: 90px;
  margin-top: -58px;
  border-radius: 50%;
  padding: 3px;
  background: var(--onion-bg);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
}

.onion-banner__avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  background: var(--onion-carbon);
}

/* --- Standard Editorial Hero (avatar + bold title + ambient cover) --- */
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

.onion-hero__links {
  margin-top: 22px;
}
</style>
