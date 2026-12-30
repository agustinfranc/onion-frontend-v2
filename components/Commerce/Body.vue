<template>
  <div class="onion-carta" :data-onion-theme="isDark ? 'dark' : 'light'">
    <CommerceTitle v-if="commerce?.name" />

    <CommerceCategories v-if="commerce?.rubros?.length" />

    <main class="onion-main">
      <CommerceProducts />
    </main>

    <CommerceFooter v-if="commerce?.name" />
  </div>
</template>

<script setup lang="ts">
import { useTheme } from "vuetify";
import type { Commerce } from "~/interfaces/commerce";

const commerce = useState<Commerce>("commerce");
const theme = useTheme();
const isDark = computed(() => theme.global.current.value.dark);
</script>

<style scoped lang="scss">
.onion-main {
  min-height: 50dvh;
}
</style>
