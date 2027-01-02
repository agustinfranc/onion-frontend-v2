<template>
  <nav id="nav" class="onion-nav" :aria-label="$t('Categories')">
    <div class="onion-nav__bar">
      <div ref="scrollerRef" class="onion-nav__links">
        <a
          v-for="rubro in filteredCategories"
          :key="getRubroAnchor(rubro)"
          :href="`#${getRubroAnchor(rubro)}`"
          :data-category="getRubroAnchor(rubro)"
          class="onion-nav__link"
          :class="{ 'is-active': activeCategory === getRubroAnchor(rubro) }"
          @click.prevent="onSelectCategory(getRubroAnchor(rubro))"
        >
          {{ rubro.name }}
        </a>
      </div>

      <div class="onion-nav__actions">
        <button
          type="button"
          class="onion-nav__search-btn"
          :class="{ 'is-open': searchOpen || Boolean(search) }"
          :aria-expanded="searchOpen"
          :aria-label="$t('Search')"
          @click="toggleSearch"
        >
          <v-icon :icon="searchOpen ? 'mdi-close' : 'mdi-magnify'" size="20" />
          <span
            v-if="search && !searchOpen"
            class="onion-nav__search-dot"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>

    <div v-if="searchOpen" class="onion-nav__search-drawer">
      <div class="onion-wrap onion-nav__search-inner">
        <v-icon icon="mdi-magnify" size="19" class="onion-nav__search-icon" />
        <input
          ref="searchInputRef"
          v-model="search"
          type="search"
          class="onion-nav__search-input"
          :placeholder="$t('Search menu')"
          :aria-label="$t('Search')"
          @keydown.esc="closeSearch"
        >
        <span v-if="search" class="onion-nav__search-count">
          {{ matchingCount }}
        </span>
        <button
          v-if="search"
          type="button"
          class="onion-nav__search-clear"
          :aria-label="$t('Clear search')"
          @click="clearSearch"
        >
          <v-icon icon="mdi-close-circle" size="18" />
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import type { Rubro } from "~/interfaces/commerce";

const search = useStore("search") as Ref<string>;
const filteredCategories = useStore("filteredCategories") as ComputedRef<
  Rubro[]
>;

const route = useRoute();
const { scrollTo } = useScroller();

const scrollerRef = ref<HTMLElement | null>(null);
const searchInputRef = ref<HTMLInputElement | null>(null);
const searchOpen = ref(false);

const activeCategoryState = useState<string>("activeCategory", () => "");
const scrollLockUntil = useState<number>("scrollLockUntil", () => 0);

const activeCategory = computed<string>(() => {
  if (activeCategoryState.value) return activeCategoryState.value;
  const fromQuery = route.query.category?.toString();
  if (fromQuery) return fromQuery;
  const first = filteredCategories.value[0];
  return first ? getRubroAnchor(first) : "";
});

const matchingCount = computed(() =>
  filteredCategories.value.reduce(
    (total, rubro) =>
      total +
      rubro.subrubros.reduce((subTotal, sub) => subTotal + sub.products.length, 0),
    0
  )
);

function onSelectCategory(linkName: string) {
  if (!linkName) return;
  activeCategoryState.value = linkName;
  scrollLockUntil.value = Date.now() + 1200;

  if (import.meta.client) {
    const url = new URL(window.location.href);
    url.searchParams.set("category", linkName);
    window.history.replaceState(window.history.state, "", url.toString());
  }

  scrollTo(linkName, 48);
}

function toggleSearch() {
  searchOpen.value = !searchOpen.value;
  if (searchOpen.value) {
    nextTick(() => {
      searchInputRef.value?.focus();
    });
  }
}

function clearSearch() {
  search.value = "";
  nextTick(() => {
    searchInputRef.value?.focus();
  });
}

function closeSearch() {
  if (search.value) {
    search.value = "";
  } else {
    searchOpen.value = false;
  }
}

watch(activeCategory, (category) => {
  if (!import.meta.client || !category || !scrollerRef.value) return;
  const scroller = scrollerRef.value;
  const activeEl = scroller.querySelector<HTMLElement>(
    `[data-category="${CSS.escape(category)}"]`
  );
  if (!activeEl) return;

  // Scroll ONLY the horizontal nav container — avoid smooth scroll during active
  // vertical smooth navigation so Chromium does not cancel window.scrollTo()
  const targetLeft =
    activeEl.offsetLeft - scroller.clientWidth / 2 + activeEl.clientWidth / 2;
  const isVerticalScrollLocked = Date.now() < scrollLockUntil.value;
  scroller.scrollTo({
    left: Math.max(0, targetLeft),
    behavior: isVerticalScrollLocked ? "auto" : "smooth",
  });
});
</script>

<style scoped lang="scss">
.onion-nav {
  position: sticky;
  top: 0;
  z-index: 30;
  background: var(--onion-nav-bg);
  border-top: 1px solid var(--onion-nav-border);
  border-bottom: 1px solid var(--onion-nav-border);
  box-shadow: var(--onion-nav-shadow);
}

.onion-nav__bar {
  position: relative;
  display: flex;
  align-items: stretch;
  max-width: 1280px;
  margin: 0 auto;
}

.onion-nav__links {
  flex: 1 1 auto;
  display: flex;
  align-items: stretch;
  gap: 4px;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 0 28px 0 12px;
  -webkit-overflow-scrolling: touch;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (min-width: 1180px) {
    .onion-nav__link:first-child {
      margin-inline-start: auto;
    }

    .onion-nav__link:last-child {
      margin-inline-end: auto;
    }
  }
}

.onion-nav__link {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  padding: 0 12px;
  height: 46px;
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 18px;
  line-height: 1;
  letter-spacing: 0.035em;
  text-transform: uppercase;
  text-decoration: none;
  white-space: nowrap;
  color: var(--onion-nav-ink);
  border-bottom: 3px solid transparent;
  transition: color 0.15s ease, border-color 0.15s ease;

  &:hover {
    color: var(--onion-nav-ink-hover);
  }

  &.is-active {
    color: var(--onion-nav-accent);
    border-bottom-color: var(--onion-nav-accent);
  }

  &:focus-visible {
    outline: 2px solid var(--onion-nav-accent);
    outline-offset: -3px;
  }
}

.onion-nav__actions {
  position: relative;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  padding: 0 8px 0 10px;
  background: var(--onion-nav-bg);

  &::before {
    content: "";
    position: absolute;
    left: -24px;
    top: 0;
    bottom: 0;
    width: 24px;
    background: linear-gradient(
      90deg,
      rgba(var(--onion-nav-bg-rgb), 0),
      var(--onion-nav-bg)
    );
    pointer-events: none;
  }
}

.onion-nav__search-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1px solid var(--onion-nav-btn-border);
  background: var(--onion-nav-btn-bg);
  color: var(--onion-nav-ink-hover);
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease,
    color 0.15s ease;

  &:hover,
  &.is-open {
    border-color: var(--onion-nav-accent);
    color: var(--onion-nav-accent);
    background: var(--onion-nav-btn-active-bg);
  }

  &:focus-visible {
    outline: 2px solid var(--onion-nav-accent);
    outline-offset: 2px;
  }
}

.onion-nav__search-dot {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--onion-nav-accent);
}

.onion-nav__search-drawer {
  border-top: 1px solid var(--onion-nav-border);
  padding: 10px 16px 12px;
  background: var(--onion-nav-drawer-bg);
}

.onion-nav__search-inner {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--onion-nav-input-bg);
  border: 1px solid var(--onion-nav-btn-border);
  border-radius: 12px;
  padding: 0 12px;
  height: 42px;
  transition: border-color 0.15s ease;

  &:focus-within {
    border-color: var(--onion-nav-accent);
  }
}

.onion-nav__search-icon {
  color: var(--onion-nav-accent);
  flex-shrink: 0;
}

.onion-nav__search-input {
  flex: 1 1 auto;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--onion-nav-ink-hover);
  font-family: var(--onion-font-body);
  font-size: 15px;

  &::placeholder {
    color: var(--onion-nav-input-placeholder);
  }

  &::-webkit-search-cancel-button {
    display: none;
  }
}

.onion-nav__search-count {
  font-family: var(--onion-font-display);
  font-size: 16px;
  font-weight: 700;
  color: var(--onion-nav-accent);
  padding: 0 4px;
}

.onion-nav__search-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: var(--onion-nav-ink);
  cursor: pointer;
  padding: 2px;

  &:hover {
    color: var(--onion-nav-ink-hover);
  }
}
</style>
