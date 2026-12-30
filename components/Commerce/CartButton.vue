<template>
  <div class="onion-cart-bar">
    <nuxt-link
      :to="localeRoute({ name: 'commerce-cart' })"
      class="onion-cart-pill"
    >
      <span class="onion-cart-pill__badge">{{ totalItems }}</span>
      <span class="onion-cart-pill__label">{{ $t("view my cart") }}</span>
      <b class="onion-cart-pill__total">
        {{ formatMoney(subtotal, commerce?.currency) }}
      </b>
    </nuxt-link>
  </div>
</template>

<script lang="ts" setup>
import type { CartProduct } from "~/interfaces/cart";
import type { Commerce } from "~/interfaces/commerce";

const localeRoute = useLocaleRoute();
const commerce = useState<Commerce>("commerce");
const cart = useState<CartProduct[]>("cart", () => []);
const subtotal = useStore("subtotalCalc") as ComputedRef<number>;

const totalItems = computed(() =>
  cart.value.reduce((acc, item) => acc + (item.quantity || 1), 0)
);
</script>

<style scoped lang="scss">
.onion-cart-bar {
  position: fixed;
  inset: auto 16px 18px;
  z-index: 40;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.onion-cart-pill {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  width: min(100%, 460px);
  padding: 13px 18px;
  border-radius: 999px;
  background: var(--onion-damasco);
  color: var(--onion-carbon) !important;
  text-decoration: none;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.36);
  transition: transform 0.16s ease, filter 0.16s ease;

  &:hover {
    filter: brightness(1.05);
    transform: translateY(-1px);
  }
}

.onion-cart-pill__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--onion-carbon);
  color: var(--onion-damasco);
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 17px;
  line-height: 1;
}

.onion-cart-pill__label {
  flex: 1 1 auto;
  text-align: center;
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 20px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.onion-cart-pill__total {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 21px;
  letter-spacing: 0.025em;
  white-space: nowrap;
}
</style>
