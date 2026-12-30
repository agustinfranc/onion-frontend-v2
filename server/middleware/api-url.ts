export default defineEventHandler((event) => {
  const host = getHeader(event, "host"); // e.g., onion.ar or redesign.onion.ar
  const runtimeConfig = useRuntimeConfig(event);
  const hostname = host?.split(":")[0].toLowerCase();

  let dynamicApiUrl = runtimeConfig.public.apiUrl.replace(/\/+$/, "");

  if (hostname && runtimeConfig.public.useDynamicApiUrl) {
    if (
      hostname === "onion.ar" ||
      hostname.endsWith(".onion.ar") ||
      hostname.endsWith(".netlify.app")
    ) {
      dynamicApiUrl = "https://api.onion.ar/api";
    } else if (
      hostname === "onion.com.ar" ||
      hostname.endsWith(".onion.com.ar")
    ) {
      dynamicApiUrl = "https://api.onion.com.ar/api";
    }
  }

  event.context.apiUrl = dynamicApiUrl;
});
