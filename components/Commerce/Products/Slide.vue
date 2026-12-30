<template>
  <section
    :id="sectionId || undefined"
    class="onion-spotlight"
    :class="{ 'onion-spotlight--embedded': embedded }"
  >
    <div class="onion-wrap">
      <h2 v-if="heading && headingLevel === 'h2'" class="onion-spotlight__title">
        {{ heading }}
      </h2>
      <h3 v-else-if="heading" class="onion-spotlight__subtitle">
        {{ heading }}
      </h3>

      <p v-if="sharedPrices" class="onion-shared-sizes onion-shared-sizes--spotlight">
        <span
          v-for="priceItem in sharedPrices"
          :key="priceItem.id"
          class="onion-size-item"
        >
          <span v-if="priceItem.name">{{ priceItem.name }}</span>
          <b class="onion-size-price">{{ formatMoney(priceItem.price, commerce.currency) }}</b>
        </span>
      </p>

      <div class="onion-spotlight__grid">
        <article
          v-for="item in products"
          :id="`${item.code ?? item.id}`"
          :key="item.id"
          class="onion-spot-card"
          :class="{
            'onion-spot-card--plain': !hasValidImage(item),
            'onion-spot-card--clickable': commerce.can_order || hasValidImage(item),
            'onion-spot-card--disabled': item.disabled,
          }"
          @click="handleCardClick(item)"
        >
          <img
            v-if="hasValidImage(item)"
            :src="getProductImageUrl(item)!"
            :alt="item.name"
            class="onion-spot-card__img"
            loading="lazy"
            @error="markImageFailed(item.id)"
          >

          <div
            v-if="item.disabled || item.product_hashtags?.length"
            class="onion-spot-card__badges"
          >
            <span v-if="item.disabled" class="onion-pill-badge onion-pill-badge--disabled">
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

          <div class="onion-spot-card__body">
            <h4 class="onion-spot-card__name">{{ item.name }}</h4>

            <p v-if="item.description" class="onion-spot-card__desc">
              {{ item.description }}
            </p>

            <div v-if="!sharedPrices" class="onion-spot-card__prices">
              <b
                v-if="item.price && !item.product_prices?.length"
                class="onion-spot-card__price"
              >
                {{ formatMoney(item.price, commerce.currency) }}
              </b>

              <div
                v-else-if="item.product_prices?.length"
                class="onion-spot-card__multi"
              >
                <span
                  v-for="priceItem in item.product_prices"
                  :key="priceItem.id"
                  class="onion-spot-card__multi-item"
                >
                  <span v-if="priceItem.name" class="onion-spot-card__multi-label">
                    {{ priceItem.name }}
                  </span>
                  <b v-if="priceItem.price" class="onion-spot-card__multi-price">
                    {{ formatMoney(priceItem.price, commerce.currency) }}
                  </b>
                </span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Commerce, Product, ProductHashtagElement } from "~/interfaces/commerce";

const props = withDefaults(
  defineProps<{
    products: Product[];
    heading?: string;
    headingLevel?: "h2" | "h3";
    sectionId?: string | null;
    sharedPrices?: ProductHashtagElement[] | null;
    embedded?: boolean;
  }>(),
  {
    heading: "",
    headingLevel: "h3",
    sectionId: null,
    sharedPrices: null,
    embedded: false,
  }
);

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

const emit = defineEmits<{
  (e: "onOpenSelectedItemDialog", id: number): void;
  (e: "onShowImageDialog", item: Product): void;
}>();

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

void props;
</script>

<style scoped lang="scss">
.onion-spotlight {
  background: var(--onion-ladrillo);
  color: #ffffff;
  padding: 44px 16px 52px;
  margin-top: 24px;
}

.onion-spotlight--embedded {
  background: transparent;
  padding: 0;
  margin-top: 28px;

  &:first-of-type {
    margin-top: 0;
  }
}

.onion-spotlight__title {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: clamp(38px, 12.2vw, 88px);
  line-height: 0.96;
  letter-spacing: 0.035em;
  text-transform: uppercase;
  color: #ffffff;
  margin: 0 0 22px;
}

.onion-spotlight__subtitle {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: clamp(32px, 9.2vw, 56px);
  line-height: 0.98;
  letter-spacing: 0.035em;
  text-transform: uppercase;
  color: #ffffff;
  margin: 0 0 20px;
}

.onion-shared-sizes--spotlight {
  color: #ffffff;

  .onion-size-price {
    color: var(--onion-damasco);
  }
}

.onion-spotlight__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr));
  gap: 14px;
}

.onion-spot-card {
  position: relative;
  display: grid;
  border-radius: 22px;
  overflow: hidden;
  background: #171415;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.24);
}

.onion-spot-card--clickable {
  cursor: pointer;

  &:hover .onion-spot-card__img {
    transform: scale(1.03);
  }
}

.onion-spot-card--disabled {
  .onion-spot-card__img {
    filter: grayscale(100%) brightness(0.65);
  }
}

.onion-spot-card__img {
  grid-area: 1 / 1;
  width: 100%;
  height: 100%;
  min-height: 360px;
  max-height: 430px;
  object-fit: cover;
  display: block;
  transition: transform 0.35s ease;
}

.onion-spot-card__badges {
  position: absolute;
  top: 14px;
  left: 14px;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.onion-spot-card__body {
  grid-area: 1 / 1;
  align-self: end;
  z-index: 1;
  padding: 120px 20px 22px;
  background: linear-gradient(
    transparent,
    rgba(18, 14, 14, 0.72) 38%,
    rgba(18, 14, 14, 0.94)
  );
}

.onion-spot-card--plain {
  .onion-spot-card__body {
    background: none;
    padding: 36px 20px 24px;
  }
}

.onion-spot-card__name {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: clamp(32px, 8vw, 42px);
  line-height: 1.04;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: #ffffff;
  margin: 0;
}

.onion-spot-card__desc {
  margin: 8px 0 0;
  font-size: 15.5px;
  line-height: 1.45;
  color: #efe8e5;
  max-width: 52ch;
}

.onion-spot-card__prices {
  margin-top: 12px;
}

.onion-spot-card__price {
  display: inline-block;
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 32px;
  line-height: 1.08;
  letter-spacing: 0.025em;
  color: var(--onion-damasco);
}

.onion-spot-card__multi {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  align-items: baseline;
}

.onion-spot-card__multi-item {
  display: inline-flex;
  align-items: baseline;
  gap: 7px;
}

.onion-spot-card__multi-label {
  font-size: 14.5px;
  color: #efe8e5;
}

.onion-spot-card__multi-price {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 26px;
  line-height: 1.1;
  color: var(--onion-damasco);
}
</style>
