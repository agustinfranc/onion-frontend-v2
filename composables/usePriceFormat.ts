import type { Currency, Product, ProductHashtagElement } from "~/interfaces/commerce";

export function formatMoney(
  amount: number | string | null | undefined,
  currency?: Currency | null
): string {
  if (amount === null || amount === undefined || amount === "") return "";

  const numeric = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(numeric)) {
    return `${currency?.symbol ?? "$"}${amount}`;
  }

  const hasDecimals = Math.round(numeric * 100) % 100 !== 0;
  const formatted = new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(numeric);

  const symbol = currency?.symbol || "$";
  return `${symbol}${formatted}`;
}

export function getProductImageUrl(product: Product): string | null {
  const base = product.avatar_dirname?.trim();
  if (!base) return null;
  const file = product.avatar?.trim() ?? "";
  return `${base}${file}`;
}

/**
 * Detects when every product in a subrubro shares the exact same multi-price table
 * (for example, Milanesas where all dishes share Individual $27.000 / XXL $49.000)
 * so we can lift the shared sizes bar once beneath the subrubro title.
 */
export function getSharedSubrubroPrices(
  products: Product[]
): ProductHashtagElement[] | null {
  if (products.length < 2) return null;

  const first = products[0]?.product_prices;
  if (!first || first.length < 2) return null;

  const signature = (prices: ProductHashtagElement[]) =>
    prices
      .map((p) => `${(p.name ?? "").trim().toLowerCase()}:${p.price ?? ""}`)
      .join("|");

  const refSig = signature(first);
  if (!refSig) return null;

  const allMatch = products.every(
    (p) =>
      p.product_prices?.length === first.length &&
      signature(p.product_prices) === refSig
  );

  return allMatch ? first : null;
}

export function hasRealProductImages(products: Product[]): boolean {
  return products.some((p) => Boolean(getProductImageUrl(p)));
}
