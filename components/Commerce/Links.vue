<template>
  <div v-if="links.length" class="onion-links" :class="`onion-links--${variant}`">
    <a
      v-for="link in links"
      :key="link.key"
      :href="link.href"
      :target="link.external ? '_blank' : undefined"
      :rel="link.external ? 'noopener noreferrer' : undefined"
      class="onion-link-pill"
    >
      <v-icon :icon="link.icon" :size="variant === 'footer' ? 18 : 16" />
      <span>{{ link.label }}</span>
    </a>
  </div>
</template>

<script setup lang="ts">
import type { Commerce } from "~/interfaces/commerce";

const props = withDefaults(
  defineProps<{
    variant?: "hero" | "surface" | "footer";
  }>(),
  {
    variant: "hero",
  }
);

const { t } = useI18n();
const commerce = useState<Commerce>("commerce");

interface SocialLink {
  key: string;
  label: string;
  href: string;
  icon: string;
  external: boolean;
}

const links = computed<SocialLink[]>(() => {
  const c = commerce.value;
  if (!c) return [];

  const result: SocialLink[] = [];

  if (c.whatsapp_number) {
    result.push({
      key: "whatsapp",
      label: "WhatsApp",
      href: `https://wa.me/${c.whatsapp_number}/`,
      icon: "mdi-whatsapp",
      external: true,
    });
  }

  if (c.instagram_account) {
    result.push({
      key: "instagram",
      label: "Instagram",
      href: `https://www.instagram.com/${c.instagram_account}/`,
      icon: "mdi-instagram",
      external: true,
    });
  }

  if (c.maps_account) {
    result.push({
      key: "maps",
      label: t("Directions"),
      href: c.maps_account,
      icon: "mdi-map-marker-outline",
      external: true,
    });
  }

  if (c.phone_number) {
    result.push({
      key: "phone",
      label: t("Call"),
      href: `tel:${c.phone_number}`,
      icon: "mdi-phone-outline",
      external: false,
    });
  }

  if (c.facebook_account) {
    result.push({
      key: "facebook",
      label: "Facebook",
      href: `https://www.facebook.com/${c.facebook_account}/`,
      icon: "mdi-facebook",
      external: true,
    });
  }

  if (c.tiktok_account) {
    result.push({
      key: "tiktok",
      label: "TikTok",
      href: `https://tiktok.com/${c.tiktok_account}/`,
      icon: "mdi-music-note",
      external: true,
    });
  }

  if (c.youtube_account) {
    result.push({
      key: "youtube",
      label: "YouTube",
      href: `https://www.youtube.com/c/${c.youtube_account}/`,
      icon: "mdi-youtube",
      external: true,
    });
  }

  return result;
});

// Keep props referenced cleanly
void props;
</script>

<style scoped lang="scss">
.onion-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.onion-link-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: 999px;
  text-decoration: none;
  transition: transform 0.16s ease, background-color 0.16s ease,
    border-color 0.16s ease, opacity 0.16s ease;

  &:active {
    transform: scale(0.97);
  }
}

.onion-links--hero {
  .onion-link-pill {
    padding: 8px 14px;
    background: rgba(20, 20, 22, 0.56);
    border: 1px solid rgba(252, 187, 124, 0.36);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    color: #ffffff;
    font-family: var(--onion-font-body);
    font-size: 13.5px;
    font-weight: 500;
    line-height: 1;

    :deep(.v-icon) {
      color: var(--onion-damasco);
    }

    &:hover {
      background: rgba(20, 20, 22, 0.78);
      border-color: var(--onion-damasco);
    }

    &:focus-visible {
      outline: 2px solid var(--onion-damasco);
      outline-offset: 2px;
    }
  }
}

.onion-links--surface {
  .onion-link-pill {
    padding: 8px 14px;
    background: var(--onion-chip-bg);
    border: 1px solid var(--onion-chip-border);
    color: var(--onion-ink);
    font-family: var(--onion-font-body);
    font-size: 13.5px;
    font-weight: 600;
    line-height: 1;

    :deep(.v-icon) {
      color: var(--onion-price);
    }

    @media (hover: hover) {
      &:hover {
        border-color: var(--onion-price);
        color: var(--onion-price);
      }
    }

    &:focus-visible {
      outline: 2px solid var(--onion-price);
      outline-offset: 2px;
    }
  }
}

.onion-links--footer {
  gap: 10px 12px;

  .onion-link-pill {
    padding: 13px 20px;
    background: var(--onion-damasco);
    color: var(--onion-carbon);
    font-family: var(--onion-font-display);
    font-size: 19px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: 0.035em;
    text-transform: uppercase;

    :deep(.v-icon) {
      color: var(--onion-carbon);
    }

    &:hover {
      filter: brightness(1.06);
      transform: translateY(-1px);
    }

    &:focus-visible {
      outline: 3px solid #ffffff;
      outline-offset: 2px;
    }
  }
}
</style>
