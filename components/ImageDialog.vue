<template>
  <v-dialog v-model="show" max-width="560" content-class="onion-lightbox-wrap">
    <div
      v-if="dialog.show"
      class="onion-lightbox"
      role="dialog"
      aria-modal="true"
      :aria-label="dialog.title || 'Image preview'"
    >
      <button
        type="button"
        class="onion-lightbox__close"
        aria-label="Close"
        @click.stop="show = false"
      >
        <v-icon icon="mdi-close" size="20" />
      </button>

      <div class="onion-lightbox__media">
        <img
          :src="dialog.imgSrc"
          :alt="dialog.title || ''"
          class="onion-lightbox__img"
        >
      </div>

      <div
        v-if="dialog.title || dialog.description || dialog.price"
        class="onion-lightbox__caption"
      >
        <div class="onion-lightbox__head">
          <h3 v-if="dialog.title" class="onion-lightbox__title">
            {{ dialog.title }}
          </h3>
          <b v-if="dialog.price" class="onion-lightbox__price">
            {{ dialog.price }}
          </b>
        </div>
        <p v-if="dialog.description" class="onion-lightbox__desc">
          {{ dialog.description }}
        </p>
      </div>
    </div>
  </v-dialog>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean;
  dialog: {
    show: boolean;
    imgSrc: string;
    imgLazySrc?: string;
    title?: string;
    description?: string;
    price?: string;
  };
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
}>();

const show = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit("update:modelValue", value),
});
</script>

<style scoped lang="scss">
.onion-lightbox {
  position: relative;
  border-radius: 22px;
  overflow: hidden;
  background: #171415;
  color: #ffffff;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
}

.onion-lightbox__close {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(23, 20, 21, 0.78);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  backdrop-filter: blur(8px);

  &:hover {
    background: var(--onion-damasco);
    color: var(--onion-carbon);
    border-color: var(--onion-damasco);
  }
}

.onion-lightbox__media {
  background: #100e0f;
}

.onion-lightbox__img {
  width: 100%;
  max-height: 62dvh;
  object-fit: cover;
  display: block;
}

.onion-lightbox__caption {
  padding: 18px 20px 22px;
}

.onion-lightbox__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 14px;
}

.onion-lightbox__title {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 30px;
  line-height: 1.08;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  margin: 0;
  color: #ffffff;
}

.onion-lightbox__price {
  font-family: var(--onion-font-display);
  font-weight: 700;
  font-size: 26px;
  line-height: 1.1;
  color: var(--onion-damasco);
  white-space: nowrap;
}

.onion-lightbox__desc {
  margin: 8px 0 0;
  font-family: var(--onion-font-body);
  font-size: 15px;
  line-height: 1.48;
  color: #d6cecb;
}
</style>
