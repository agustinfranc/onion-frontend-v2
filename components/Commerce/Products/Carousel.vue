<template>
  <div class="onion-carousel">
    <div class="onion-carousel__header">
      <h3 v-if="heading" class="onion-subgroup-title onion-carousel__title">
        {{ heading }}
      </h3>
      <div v-else class="onion-carousel__spacer" />

      <div class="onion-carousel__controls" aria-hidden="false">
        <button
          type="button"
          class="onion-carousel__arrow"
          :disabled="!canScrollPrev"
          aria-label="Previous"
          @click="scrollTrack(-1)"
        >
          <v-icon icon="mdi-chevron-left" size="20" />
        </button>
        <button
          type="button"
          class="onion-carousel__arrow"
          :disabled="!canScrollNext"
          aria-label="Next"
          @click="scrollTrack(1)"
        >
          <v-icon icon="mdi-chevron-right" size="20" />
        </button>
      </div>
    </div>

    <p v-if="sharedPrices" class="onion-shared-sizes">
      <span
        v-for="priceItem in sharedPrices"
        :key="priceItem.id"
        class="onion-size-item"
      >
        <span v-if="priceItem.name">{{ priceItem.name }}</span>
        <b class="onion-size-price">
          {{ formatMoney(priceItem.price, commerce.currency) }}
        </b>
      </span>
    </p>

    <div
      ref="trackRef"
      class="onion-carousel__track"
      @scroll.passive="updateScrollButtons"
    >
      <article
        v-for="item in products"
        :id="`${item.code ?? item.id}`"
        :key="item.id"
        class="onion-slide-card"
        :class="{
          'onion-slide-card--plain': !hasValidImage(item),
          'onion-slide-card--clickable': commerce.can_order || hasValidImage(item),
          'onion-slide-card--disabled': item.disabled,
        }"
        @click="handleCardClick(item)"
      >
        <img
          v-if="hasValidImage(item)"
          :src="getProductImageUrl(item)!"
          :alt="item.name"
          class="onion-slide-card__img"
          loading="lazy"
          @error="markImageFailed(item.id)"
        >

        <div
          v-if="item.disabled || item.product_hashtags?.length"
          class="onion-slide-card__badges"
        >
          <span
            v-if="item.disabled"
            class="onion-pill-badge onion-pill-badge--disabled"
          >
            {{ $t("Disabled") }}
          </span>
          <span
            v-for="tag in item.product_hashtags"
            :key="tag.id"
            class="onion-pill-badge"
          >
            {{ tag.name }}
          </span>
        </div>

        <div class="onion-slide-card__body">
          <h4 class="onion-slide-card__name">{{ item.name }}</h4>

          <p v-if="item.description" class="onion-slide-card__desc">
            {{ item.description }}
          </p>

          <div v-if="!sharedPrices" class="onion-slide-card__prices">
            <b
              v-if="item.price && !item.product_prices?.length"
              class="onion-slide-card__price"
            >
              {{ formatMoney(item.price, commerce.currency) }}
            </b>

            <div
              v-else-if="item.product_prices?.length"
              class="onion-slide-card__multi"
            >
              <span
                v-for="(priceItem, idx) in item.product_prices"
                :key="priceItem.id"
                class="onion-slide-card__multi-entry"
              >
                <span v-if="idx > 0" class="onion-slide-card__sep" aria-hidden="true">·</span>
                <span v-if="priceItem.name" class="onion-slide-card__multi-label">
                  {{ priceItem.name }}
                </span>
                <b v-if="priceItem.price" class="onion-slide-card__multi-price">
                  {{ formatMoney(priceItem.price, commerce.currency) }}
                </b>
              </span>
            </div>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Commerce, Product, ProductHashtagElement } from "~/interfaces/commerce";

const props = withDefaults(
  defineProps<{
    products: Product[];
    heading?: string;
    sharedPrices?: ProductHashtagElement[] | null;
  }>(),
  {
    heading: "",
    sharedPrices: null,
  }
);

const commerce = useState<Commerce>("commerce");
const trackRef = ref<HTMLElement | null>(null);
const canScrollPrev = ref(false);
const canScrollNext = ref(true);
const failedImageIds = ref<number[]>([]);

const emit = defineEmits<{
  (e: "onOpenSelectedItemDialog", id: number): void;
  (e: "onShowImageDialog", item: Product): void;
}>();

function hasValidImage(item: Product): boolean {
  return Boolean(getProductImageUrl(item)) && !failedImageIds.value.includes(item.id);
}

function markImageFailed(id: number) {
  if (!failedImageIds.value.includes(id)) {
    failedImageIds.value = [...failedImageIds.value, id];
  }
}

function handleCardClick(item: Product) {
  if (commerce.value?.can_order) {
    if (!item.disabled) {
      emit("onOpenSelectedItemDialog", item.id);
    }
    return;
  }

  if (hasValidImage(item)) {
    emit("onShowImageDialog", item);
  }
}

function updateScrollButtons() {
  const el = trackRef.value;
  if (!el) return;
  canScrollPrev.value = el.scrollLeft > 4;
  canScrollNext.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
}

function scrollTrack(direction: -1 | 1) {
  const el = trackRef.value;
  if (!el) return;
  const step = Math.max(260, Math.round(el.clientWidth * 0.78));
  el.scrollBy({ left: direction * step, behavior: "smooth" });
}

onMounted(() => {
  updateScrollButtons();
  window.addEventListener("resize", updateScrollButtons, { passive: true });
});

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener("resize", updateScrollButtons);
  }
});

watch(
  () => props.products.length,
  () => nextTick(() => updateScrollButtons())
);
</script>

<style scoped lang="scss">
.onion-carousel {
  margin-top: 26px;
}

.onion-carousel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.onion-carousel__title {
  margin: 0;
}

.onion-carousel__spacer {
  flex: 1 1 auto;
}

.onion-carousel__controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.onion-carousel__arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--onion-chip-border);
  background: var(--onion-chip-bg);
  color: var(--onion-ink);
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease,
    color 0.15s ease, opacity 0.15s ease;

  &:hover:not(:disabled) {
    border-color: var(--onion-price);
    color: var(--onion-price);
  }

  &:disabled {
    opacity: 0.32;
    cursor: default;
  }

  &:focus-visible {
    outline: 2px solid var(--onion-price);
    outline-offset: 2px;
  }
}

.onion-carousel__track {
  display: flex;
  gap: 14px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  padding-bottom: 6px;
  -webkit-overflow-scrolling: touch;

  &::-webkit-scrollbar {
    display: none;
  }
}

.onion-slide-card {
  position: relative;
  flex: 0 0 264px;
  min-height: 296px;
  display: grid;
  border-radius: 20px;
  overflow: hidden;
  background: #171415;
  scroll-snap-align: start;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);

  @media (min-width: 768px) {
    flex: 0 0 292px;
    min-height: 318px;
  }
}

.onion-slide-card--clickable {
  cursor: pointer;

  &:hover .onion-slide-card__img {
    transform: scale(1.04);
  }
}

.onion-slide-card--disabled {
  .onion-slide-card__img {
    filter: grayscale(100%) brightness(0.65);
  }
}

.onion-slide-card__img {
  grid-area: 1 / 1;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.32s ease;
}

.onion-slide-card__badges {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.onion-slide-card__body {
  grid-area: 1 / 1;
  align-self: end;
  z-index: 1;
  padding: 96px 16px 18px;
  background: linear-gradient(
    transparent,
    rgba(18, 14, 14, 0.76) 38%,
    rgba(18, 14, 14, 0.96)
  );
}

.onion-slide-card--plain {
  min-height: 180px;

  .onion-slide-card__body {
    background: none;
    padding: 24px 16px 18px;
  }
}

.onion-slide-card__name {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 27px;
  line-height: 1.06;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: #ffffff;
  margin: 0;
}

.onion-slide-card__desc {
  margin: 6px 0 0;
  font-size: 14px;
  line-height: 1.4;
  color: #e5ddd9;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.onion-slide-card__prices {
  margin-top: 10px;
}

.onion-slide-card__price {
  display: inline-block;
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 26px;
  line-height: 1.08;
  letter-spacing: 0.025em;
  color: var(--onion-damasco);
}

.onion-slide-card__multi {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 8px;
}

.onion-slide-card__multi-entry {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
}

.onion-slide-card__sep {
  color: rgba(255, 255, 255, 0.45);
  margin-right: 3px;
}

.onion-slide-card__multi-label {
  font-size: 13px;
  color: #e5ddd9;
}

.onion-slide-card__multi-price {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 21px;
  line-height: 1.1;
  color: var(--onion-damasco);
}
</style>
