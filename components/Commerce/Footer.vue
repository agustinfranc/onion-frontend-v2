<template>
  <footer class="onion-footer">
    <div class="onion-wrap onion-footer__inner">
      <div
        v-if="commerce.avatar_dirname && !avatarError"
        class="onion-footer__avatar-ring"
      >
        <img
          :src="commerce.avatar_dirname"
          :alt="commerce.fullname"
          class="onion-footer__avatar"
          width="74"
          height="74"
          loading="lazy"
          @error="avatarError = true"
        >
      </div>

      <p v-if="commerce.fullname?.trim()" class="onion-footer__brand">
        {{ commerce.fullname }}
      </p>

      <div class="onion-footer__links">
        <CommerceLinks variant="footer" />
      </div>

      <p v-if="currencyNote" class="onion-footer__note">
        {{ currencyNote }}
      </p>

      <div class="onion-footer__controls">
        <button
          type="button"
          class="onion-footer__chip"
          @click="toggleTheme"
        >
          <v-icon
            :icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
            size="16"
          />
          <span>{{ isDark ? $t("Light mode") : $t("Dark mode") }}</span>
        </button>

        <button
          type="button"
          class="onion-footer__chip"
          @click="toggleLocale"
        >
          <v-icon icon="mdi-translate" size="16" />
          <span>{{ locale === "es" ? "EN" : "ES" }}</span>
        </button>
      </div>

      <div v-if="commerce.has_footer" class="onion-footer__credit">
        <span>&copy; 2020 – {{ currentYear }}</span>
        <span aria-hidden="true">·</span>
        <a
          href="https://www.instagram.com/onion.com.ar/"
          target="_blank"
          rel="noopener noreferrer"
          class="onion-footer__credit-link"
        >
          Onion
        </a>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { useTheme } from "vuetify";
import type { Commerce } from "~/interfaces/commerce";

const commerce = useState<Commerce>("commerce");
const theme = useTheme();
const { t, locale, setLocale } = useI18n();

const avatarError = ref(false);
const currentYear = new Date().getFullYear();

const isDark = computed(() => theme.global.current.value.dark);

function toggleTheme() {
  theme.change(isDark.value ? "light" : "dark");
}

function toggleLocale() {
  setLocale(locale.value === "es" ? "en" : "es");
}

const currencyNote = computed(() => {
  const currency = commerce.value?.currency;
  if (!currency) return "";
  if (currency.code === "ARS") {
    return locale.value === "es"
      ? "Precios en pesos argentinos"
      : "Prices in Argentine pesos";
  }
  return `${t("Prices in")} ${currency.name} (${currency.code})`;
});
</script>

<style scoped lang="scss">
.onion-footer {
  background: var(--onion-azul);
  color: #ffffff;
  text-align: center;
  padding: 52px 16px 44px;
}

.onion-footer__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.onion-footer__avatar-ring {
  width: 78px;
  height: 78px;
  border-radius: 50%;
  padding: 2px;
  background: var(--onion-damasco);
  margin-bottom: 14px;
}

.onion-footer__avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  background: var(--onion-carbon);
}

.onion-footer__brand {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 38px;
  line-height: 1;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  margin: 0;
  color: #ffffff;
}

.onion-footer__links {
  margin-top: 24px;
}

.onion-footer__note {
  margin: 22px 0 0;
  font-size: 15px;
  color: #dbe6ea;
}

.onion-footer__controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
}

.onion-footer__chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  background: rgba(255, 255, 255, 0.08);
  color: #edf4f6;
  font-family: var(--onion-font-body);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.16);
    border-color: var(--onion-damasco);
  }

  &:focus-visible {
    outline: 2px solid var(--onion-damasco);
    outline-offset: 2px;
  }
}

.onion-footer__credit {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 22px;
  font-size: 13px;
  color: rgba(219, 230, 234, 0.72);
}

.onion-footer__credit-link {
  color: var(--onion-damasco) !important;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}
</style>
