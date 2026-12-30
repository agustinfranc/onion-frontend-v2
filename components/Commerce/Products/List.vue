<template>
  <!-- Photo editorial rows -->
  <ul v-if="showPhotos" class="onion-photo-list">
    <li
      v-for="item in products"
      :id="`${item.code ?? item.id}`"
      :key="item.id"
      class="onion-photo-item"
      :class="{
        'onion-photo-item--no-img': !hasValidImage(item),
        'onion-photo-item--clickable': commerce.can_order && !item.disabled,
        'onion-photo-item--disabled': item.disabled,
      }"
      @click="commerce.can_order && !item.disabled && openSelectedItemDialog(item.id)"
    >
      <div
        v-if="hasValidImage(item)"
        class="onion-photo-item__media"
        :class="{ 'onion-photo-item__media--zoomable': !commerce.can_order }"
        @click.stop="handleMediaClick(item)"
      >
        <img
          :src="getProductImageUrl(item)!"
          :alt="item.name"
          class="onion-photo-item__img"
          width="124"
          height="124"
          loading="lazy"
          @error="markImageFailed(item.id)"
        >
        <span
          v-if="item.disabled"
          class="onion-photo-item__disabled-tag"
        >
          {{ $t("Disabled") }}
        </span>
      </div>

      <div class="onion-photo-item__content">
        <div class="onion-photo-item__head">
          <h4 class="onion-photo-item__name">{{ item.name }}</h4>
          <span
            v-if="item.disabled && !hasValidImage(item)"
            class="onion-pill-badge onion-pill-badge--disabled"
          >
            {{ $t("Disabled") }}
          </span>
        </div>

        <div v-if="!sharedPrices" class="onion-photo-item__prices">
          <b
            v-if="item.price && !item.product_prices?.length"
            class="onion-photo-item__price"
          >
            {{ formatMoney(item.price, commerce.currency) }}
          </b>

          <div
            v-else-if="item.product_prices?.length"
            class="onion-multi-prices"
          >
            <span
              v-for="(priceItem, idx) in item.product_prices"
              :key="priceItem.id"
              class="onion-multi-prices__entry"
            >
              <span v-if="idx > 0" class="onion-multi-prices__sep" aria-hidden="true">·</span>
              <span v-if="priceItem.name" class="onion-multi-prices__label">
                {{ priceItem.name }}
              </span>
              <b v-if="priceItem.price" class="onion-multi-prices__value">
                {{ formatMoney(priceItem.price, commerce.currency) }}
              </b>
            </span>
          </div>
        </div>

        <p v-if="item.description" class="onion-photo-item__desc">
          {{ item.description }}
        </p>

        <div v-if="item.product_hashtags?.length" class="onion-item-tags">
          <nuxt-link
            v-for="hashtag in item.product_hashtags"
            :key="hashtag.id"
            :to="`#${hashtag.to}`"
            class="onion-item-tag"
            @click.stop="hashtag.to && scrollTo(`#${hashtag.to}`)"
          >
            {{ hashtag.name }}
          </nuxt-link>
        </div>
      </div>
    </li>
  </ul>

  <!-- Crisp text-only ledger rows (when no products in subrubro have photos) -->
  <ul v-else class="onion-text-list">
    <li
      v-for="item in products"
      :id="`${item.code ?? item.id}`"
      :key="item.id"
      class="onion-text-item"
      :class="{
        'onion-text-item--clickable': commerce.can_order && !item.disabled,
        'onion-text-item--disabled': item.disabled,
      }"
      @click="commerce.can_order && !item.disabled && openSelectedItemDialog(item.id)"
    >
      <div class="onion-text-item__row">
        <div class="onion-text-item__title-wrap">
          <h4 class="onion-text-item__name">{{ item.name }}</h4>
          <span
            v-if="item.disabled"
            class="onion-pill-badge onion-pill-badge--disabled"
          >
            {{ $t("Disabled") }}
          </span>
        </div>

        <b
          v-if="!sharedPrices && item.price && !item.product_prices?.length"
          class="onion-text-item__price"
        >
          {{ formatMoney(item.price, commerce.currency) }}
        </b>
      </div>

      <div
        v-if="!sharedPrices && item.product_prices?.length"
        class="onion-multi-prices onion-multi-prices--compact"
      >
        <span
          v-for="(priceItem, idx) in item.product_prices"
          :key="priceItem.id"
          class="onion-multi-prices__entry"
        >
          <span v-if="idx > 0" class="onion-multi-prices__sep" aria-hidden="true">·</span>
          <span v-if="priceItem.name" class="onion-multi-prices__label">
            {{ priceItem.name }}
          </span>
          <b v-if="priceItem.price" class="onion-multi-prices__value">
            {{ formatMoney(priceItem.price, commerce.currency) }}
          </b>
        </span>
      </div>

      <p v-if="item.description" class="onion-text-item__desc">
        {{ item.description }}
      </p>

      <div v-if="item.product_hashtags?.length" class="onion-item-tags">
        <nuxt-link
          v-for="hashtag in item.product_hashtags"
          :key="hashtag.id"
          :to="`#${hashtag.to}`"
          class="onion-item-tag"
          @click.stop="hashtag.to && scrollTo(`#${hashtag.to}`)"
        >
          {{ hashtag.name }}
        </nuxt-link>
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { useScroller } from "@/composables/useScroller";
import type { Commerce, Product, ProductHashtagElement } from "~/interfaces/commerce";

const props = withDefaults(
  defineProps<{
    products: Product[];
    sharedPrices?: ProductHashtagElement[] | null;
  }>(),
  {
    sharedPrices: null,
  }
);

const { scrollTo } = useScroller();
const commerce = useState<Commerce>("commerce");
const failedImageIds = ref<number[]>([]);

function hasValidImage(item: Product): boolean {
  return Boolean(getProductImageUrl(item)) && !failedImageIds.value.includes(item.id);
}

function markImageFailed(id: number) {
  if (!failedImageIds.value.includes(id)) {
    failedImageIds.value = [...failedImageIds.value, id];
  }
}

const showPhotos = computed(() => hasRealProductImages(props.products));

const emit = defineEmits<{
  (e: "onOpenSelectedItemDialog", id: number): void;
  (e: "onShowImageDialog", item: Product): void;
}>();

function openSelectedItemDialog(id: number) {
  emit("onOpenSelectedItemDialog", id);
}

function handleMediaClick(item: Product) {
  if (commerce.value?.can_order) {
    if (!item.disabled) {
      openSelectedItemDialog(item.id);
    }
    return;
  }
  emit("onShowImageDialog", item);
}
</script>

<style scoped lang="scss">
/* ── Photo editorial rows ───────────────────────────────────────── */
.onion-photo-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr));
  gap: 22px 44px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.onion-photo-item {
  display: grid;
  grid-template-columns: 124px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.onion-photo-item--no-img {
  grid-template-columns: minmax(0, 1fr);
}

.onion-photo-item--clickable {
  cursor: pointer;

  &:hover .onion-photo-item__name {
    color: var(--onion-price);
  }
}

.onion-photo-item--disabled {
  opacity: 0.72;

  .onion-photo-item__img {
    filter: grayscale(100%);
  }
}

.onion-photo-item__media {
  position: relative;
  width: 124px;
  height: 124px;
  border-radius: 20px;
  overflow: hidden;
  background: var(--onion-surface);
  flex-shrink: 0;
}

.onion-photo-item__media--zoomable {
  cursor: zoom-in;

  &:hover .onion-photo-item__img {
    transform: scale(1.04);
  }
}

.onion-photo-item__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.25s ease;
}

.onion-photo-item__disabled-tag {
  position: absolute;
  inset: auto 6px 6px;
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(198, 54, 44, 0.94);
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  text-align: center;
  line-height: 1.1;
}

.onion-photo-item__content {
  min-width: 0;
}

.onion-photo-item__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.onion-photo-item__name {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 26px;
  line-height: 1.1;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--onion-ink);
  margin: 0;
  transition: color 0.15s ease;
}

.onion-photo-item__prices {
  margin-top: 3px;
}

.onion-photo-item__price {
  display: inline-block;
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 23px;
  line-height: 1.2;
  letter-spacing: 0.025em;
  color: var(--onion-price);
  white-space: nowrap;
}

.onion-photo-item__desc {
  margin: 5px 0 0;
  font-size: 15.5px;
  line-height: 1.45;
  color: var(--onion-soft);
  max-width: 60ch;
}

/* ── Text-only ledger rows ──────────────────────────────────────── */
.onion-text-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr));
  gap: 0 44px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.onion-text-item {
  padding: 14px 0;
  border-top: 1px solid var(--onion-line);
}

.onion-text-item--clickable {
  cursor: pointer;

  &:hover .onion-text-item__name {
    color: var(--onion-price);
  }
}

.onion-text-item--disabled {
  opacity: 0.65;
}

.onion-text-item__row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
}

.onion-text-item__title-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.onion-text-item__name {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 22px;
  line-height: 1.15;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--onion-ink);
  margin: 0;
  transition: color 0.15s ease;
}

.onion-text-item__price {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 21px;
  line-height: 1.15;
  letter-spacing: 0.025em;
  color: var(--onion-price);
  white-space: nowrap;
  flex-shrink: 0;
}

.onion-text-item__desc {
  margin: 5px 0 0;
  font-size: 15px;
  line-height: 1.45;
  color: var(--onion-soft);
  max-width: 60ch;
}

/* ── Multi-price inline format ──────────────────────────────────── */
.onion-multi-prices {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 10px;
}

.onion-multi-prices--compact {
  margin-top: 4px;
}

.onion-multi-prices__entry {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
}

.onion-multi-prices__sep {
  color: var(--onion-soft);
  margin-right: 4px;
}

.onion-multi-prices__label {
  font-size: 14.5px;
  color: var(--onion-soft);
}

.onion-multi-prices__value {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 21px;
  line-height: 1.15;
  color: var(--onion-price);
  white-space: nowrap;
}

/* ── Hashtags ───────────────────────────────────────────────────── */
.onion-item-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.onion-item-tag {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--onion-chip-bg);
  border: 1px solid var(--onion-chip-border);
  font-size: 12.5px;
  font-weight: 500;
  color: var(--onion-price) !important;
  text-decoration: none;

  &:hover {
    border-color: var(--onion-price);
  }
}
</style>
