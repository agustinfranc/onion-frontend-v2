export function resolveApiBaseUrl(
  fallbackApiUrl: string,
  useDynamicApiUrl: boolean,
  host?: string | null
): string {
  const fallback = fallbackApiUrl.replace(/\/+$/, "");

  if (useDynamicApiUrl && host) {
    const hostname = host.split(":")[0].toLowerCase();

    if (
      hostname === "onion.ar" ||
      hostname.endsWith(".onion.ar") ||
      hostname.endsWith(".netlify.app")
    ) {
      return "https://api.onion.ar/api";
    }

    if (hostname === "onion.com.ar" || hostname.endsWith(".onion.com.ar")) {
      return "https://api.onion.com.ar/api";
    }
  }

  return fallback;
}

export function useApiUrl(): string {
  const config = useRuntimeConfig();
  const host = import.meta.client ? window.location.host : undefined;

  return resolveApiBaseUrl(
    config.public.apiUrl,
    Boolean(config.public.useDynamicApiUrl),
    host
  );
}
