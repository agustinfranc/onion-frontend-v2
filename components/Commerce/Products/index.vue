<template>
  <div class="onion-sections">
    <!-- Empty state when search returns no matches -->
    <div v-if="!filteredCategories.length && search" class="onion-empty onion-wrap">
      <v-icon icon="mdi-magnify-close" size="40" class="onion-empty__icon" />
      <p class="onion-empty__text">{{ $t("No results found") }}</p>
      <button type="button" class="onion-empty__btn" @click="search = ''">
        {{ $t("Clear search") }}
      </button>
    </div>

    <template v-for="(rubro, rIndex) in filteredCategories" :key="rubro.id">
      <!-- Case 1: Entire rubro is a full-bleed terracotta spotlight band -->
      <section
        v-if="isWholeRubroSpotlight(rubro)"
        :id="rubro.link_name"
        class="onion-category onion-spotlight-group"
      >
        <div class="onion-wrap">
          <h2 class="onion-spotlight-group__title">{{ rubro.name }}</h2>
        </div>

        <CommerceProductsSlide
          v-for="subrubro in rubro.subrubros"
          :key="subrubro.id"
          :products="subrubro.products"
          :heading="!subrubro.is_general ? subrubro.name : ''"
          heading-level="h3"
          :section-id="!subrubro.is_general ? getSubrubroAnchor(subrubro) : null"
          :shared-prices="getSharedSubrubroPrices(subrubro.products)"
          embedded
          @on-open-selected-item-dialog="navigateToProductPage"
          @on-show-image-dialog="showImageDialog"
        />
      </section>

      <!-- Case 2: Standard editorial section (may contain spotlight subrubros inside) -->
      <section
        v-else
        :id="rubro.link_name"
        class="onion-category onion-list-section"
        :class="{ 'onion-list-section--last': rIndex === filteredCategories.length - 1 }"
      >
        <div class="onion-wrap onion-list-section__head">
          <h2 class="onion-section-title">{{ rubro.name }}</h2>

          <!-- Quick sub-category jump pills when a rubro has multiple named subrubros -->
          <div
            v-if="getNamedSubrubros(rubro).length > 2 && !search"
            class="onion-subnav"
            role="navigation"
            :aria-label="rubro.name"
          >
            <a
              v-for="sub in getNamedSubrubros(rubro)"
              :key="sub.id"
              :href="`#${getSubrubroAnchor(sub)}`"
              class="onion-subnav__pill"
              @click.prevent="scrollTo(getSubrubroAnchor(sub))"
            >
              {{ sub.name }}
            </a>
          </div>
        </div>

        <template v-for="subrubro in rubro.subrubros" :key="subrubro.id">
          <!-- Featured terracotta band for spotlight subrubros (e.g. Platos Especiales) -->
          <CommerceProductsSlide
            v-if="spotlightSubrubroIds.has(subrubro.id)"
            :products="subrubro.products"
            :heading="!subrubro.is_general ? subrubro.name : ''"
            heading-level="h3"
            :section-id="getSubrubroAnchor(subrubro)"
            :shared-prices="getSharedSubrubroPrices(subrubro.products)"
            @on-open-selected-item-dialog="navigateToProductPage"
            @on-show-image-dialog="showImageDialog"
          />

          <!-- Editorial horizontal slider for slideable=1 photo subrubros -->
          <div
            v-else-if="isSlideableCarousel(subrubro)"
            :id="getSubrubroAnchor(subrubro)"
            class="onion-wrap onion-subblock"
          >
            <CommerceProductsCarousel
              :products="subrubro.products"
              :heading="!subrubro.is_general ? subrubro.name : ''"
              :shared-prices="getSharedSubrubroPrices(subrubro.products)"
              @on-open-selected-item-dialog="navigateToProductPage"
              @on-show-image-dialog="showImageDialog"
            />
          </div>

          <!-- Standard editorial block (photo rows or text-only ledger) -->
          <div
            v-else
            :id="getSubrubroAnchor(subrubro)"
            class="onion-wrap onion-subblock"
          >
            <h3 v-if="!subrubro.is_general" class="onion-subgroup-title">
              {{ subrubro.name }}
            </h3>

            <p
              v-if="getSharedSubrubroPrices(subrubro.products)"
              class="onion-shared-sizes"
            >
              <span
                v-for="priceItem in getSharedSubrubroPrices(subrubro.products)"
                :key="priceItem.id"
                class="onion-size-item"
              >
                <span v-if="priceItem.name">{{ priceItem.name }}</span>
                <b class="onion-size-price">
                  {{ formatMoney(priceItem.price, commerce.currency) }}
                </b>
              </span>
            </p>

            <CommerceProductsList
              :products="subrubro.products"
              :shared-prices="getSharedSubrubroPrices(subrubro.products)"
              @on-open-selected-item-dialog="navigateToProductPage"
              @on-show-image-dialog="showImageDialog"
            />
          </div>
        </template>
      </section>
    </template>

    <ImageDialog v-model="imageDialog.show" :dialog="imageDialog" />
  </div>
</template>

<script setup lang="ts">
import { useScroller } from "@/composables/useScroller";
import type { Commerce, Product, Rubro, Subrubro } from "~/interfaces/commerce";

const localeRoute = useLocaleRoute();
const route = useRoute();
const { scrollTo } = useScroller();

const commerce = useState<Commerce>("commerce");
const activeCategory = useState<string>("activeCategory", () => "");
const scrollLockUntil = useState<number>("scrollLockUntil", () => 0);
const search = useStore("search") as Ref<string>;
const filteredCategories = useStore("filteredCategories") as ComputedRef<
  Rubro[]
>;

const FEATURED_PATTERN =
  /especial|destacad|recomend|promo|featured|special|house|chef/i;

/**
 * Selects up to 2 photo-rich subrubros to highlight with the terracotta spotlight
 * band so the visual rhythm stays dramatic without drowning the entire menu.
 */
const spotlightSubrubroIds = computed<Set<number>>(() => {
  const selected = new Set<number>();

  // Keep search results in crisp scan-fast list rows
  if (search.value?.trim()) return selected;

  const rubros = filteredCategories.value;
  if (!rubros.length) return selected;

  const photoRubros = rubros.filter((r) =>
    r.subrubros.some((s) => hasRealProductImages(s.products))
  );
  const highlightedPhotoRubros = photoRubros.filter((r) =>
    Boolean(r.pivot?.highlighted)
  );

  // 1) Selective highlighted rubros (ignore commerces that highlight almost every rubro)
  if (
    highlightedPhotoRubros.length > 0 &&
    highlightedPhotoRubros.length <= Math.max(2, Math.floor(photoRubros.length / 2))
  ) {
    for (const rubro of highlightedPhotoRubros) {
      for (const sub of rubro.subrubros) {
        if (hasRealProductImages(sub.products) && selected.size < 2) {
          selected.add(sub.id);
        }
      }
    }
    return selected;
  }

  // 2) Otherwise spotlight featured/special/promo photo subrubros
  for (const rubro of rubros) {
    for (const sub of rubro.subrubros) {
      if (selected.size >= 2) break;
      if (!hasRealProductImages(sub.products) || sub.products.length > 10) continue;
      if (
        FEATURED_PATTERN.test(sub.name) ||
        (sub.is_general && FEATURED_PATTERN.test(rubro.name))
      ) {
        selected.add(sub.id);
      }
    }
  }

  return selected;
});

function isWholeRubroSpotlight(rubro: Rubro): boolean {
  return (
    rubro.subrubros.length > 0 &&
    rubro.subrubros.every((s) => spotlightSubrubroIds.value.has(s.id))
  );
}

function isSlideableCarousel(subrubro: Subrubro): boolean {
  if (search.value?.trim()) return false;
  const isSlideable = Boolean(subrubro.commerces?.[0]?.pivot?.slideable);
  return (
    isSlideable &&
    subrubro.products.length >= 2 &&
    hasRealProductImages(subrubro.products)
  );
}

function getNamedSubrubros(rubro: Rubro): Subrubro[] {
  return rubro.subrubros.filter((s) => !s.is_general);
}

function getSubrubroAnchor(subrubro: Subrubro): string {
  return subrubro.link_name || `sub-${subrubro.id}`;
}

const imageDialog = ref({
  show: false,
  imgSrc: "",
  imgLazySrc: "/img/lazy-img.jpg",
  title: "",
  description: "",
  price: "",
});

function showImageDialog(item: Product) {
  const src = getProductImageUrl(item);
  if (!src) return;

  imageDialog.value = {
    show: true,
    imgSrc: src,
    imgLazySrc: "/img/lazy-img.jpg",
    title: item.name,
    description: item.description ?? "",
    price:
      item.price && !item.product_prices?.length
        ? formatMoney(item.price, commerce.value?.currency)
        : "",
  };
}

function navigateToProductPage(id: number) {
  if (typeof id !== "number") return;

  const target = localeRoute({
    name: "commerce-product",
    params: { product: id, commerce: commerce.value.name },
  });

  if (target) {
    return navigateTo(target);
  }
}

// Scrollspy for sticky nav — pure scroll listener using bounding rects (never calls router.replace)
let rafId = 0;

function updateActiveFromScroll() {
  rafId = 0;
  if (!import.meta.client || Date.now() < scrollLockUntil.value) return;

  const sections = document.querySelectorAll<HTMLElement>(".onion-category");
  if (!sections.length) return;

  const navOffset = 88;
  let currentId = sections[0]?.id ?? "";

  for (const section of sections) {
    const rect = section.getBoundingClientRect();
    if (rect.top <= navOffset) {
      currentId = section.id;
    } else {
      break;
    }
  }

  if (currentId && activeCategory.value !== currentId) {
    activeCategory.value = currentId;
  }
}

function onWindowScroll() {
  if (!rafId) {
    rafId = window.requestAnimationFrame(updateActiveFromScroll);
  }
}

onMounted(() => {
  const initialCategory = route.query.category?.toString();
  if (initialCategory) {
    activeCategory.value = initialCategory;
    scrollLockUntil.value = Date.now() + 750;
    nextTick(() => scrollTo(initialCategory));
  } else if (filteredCategories.value[0]?.link_name) {
    activeCategory.value = filteredCategories.value[0].link_name;
  }

  window.addEventListener("scroll", onWindowScroll, { passive: true });
});

watch(
  () => filteredCategories.value.map((r) => r.id).join(","),
  () => {
    nextTick(() => updateActiveFromScroll());
  }
);

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener("scroll", onWindowScroll);
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }
});
</script>

<style scoped lang="scss">
.onion-sections {
  background: var(--onion-bg);
}

.onion-spotlight-group {
  background: var(--onion-ladrillo);
  color: #ffffff;
  padding: 46px 16px 52px;
  margin-top: 24px;
}

.onion-spotlight-group__title {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: clamp(38px, 12.2vw, 88px);
  line-height: 0.96;
  letter-spacing: 0.035em;
  text-transform: uppercase;
  color: #ffffff;
  margin: 0 0 22px;
}

.onion-list-section {
  padding: 44px 0 12px;
}

.onion-list-section--last {
  padding-bottom: 64px;
}

.onion-list-section__head {
  padding: 0 16px;
}

.onion-subnav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.onion-subnav__pill {
  display: inline-flex;
  align-items: center;
  padding: 6px 13px;
  border-radius: 999px;
  background: var(--onion-chip-bg);
  border: 1px solid var(--onion-chip-border);
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 16px;
  line-height: 1.1;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  text-decoration: none;
  color: var(--onion-ink) !important;
  transition: border-color 0.15s ease, color 0.15s ease,
    background-color 0.15s ease;

  &:hover {
    border-color: var(--onion-price);
    color: var(--onion-price) !important;
  }
}

.onion-subblock {
  padding: 0 16px;
  margin-top: 18px;
}

.onion-empty {
  padding: 72px 16px 88px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.onion-empty__icon {
  color: var(--onion-soft);
  opacity: 0.7;
}

.onion-empty__text {
  margin: 0;
  font-size: 17px;
  color: var(--onion-soft);
}

.onion-empty__btn {
  margin-top: 4px;
  padding: 11px 20px;
  border-radius: 999px;
  border: 0;
  background: var(--onion-damasco);
  color: var(--onion-carbon);
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 18px;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  cursor: pointer;

  &:hover {
    filter: brightness(1.06);
  }
}
</style>
