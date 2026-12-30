import type { CartProduct } from "~/interfaces/cart";
import type { Commerce, Rubro } from "~/interfaces/commerce";

function normalizeText(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function useStore(
  key: "search" | "filteredCategories" | "subtotalCalc"
) {
  const commerce = useState<Commerce>("commerce");
  const search = useState<string>("search", () => "");
  const cart = useState<CartProduct[]>("cart", () => []);

  const filteredCategories: ComputedRef<Rubro[]> = computed(() => {
    const rubros = commerce.value?.rubros || [];
    const query = normalizeText(search.value?.trim());

    if (!query) return rubros;

    return rubros
      .map((rubro) => ({
        ...rubro,
        subrubros: rubro.subrubros
          .map((subrubro) => ({
            ...subrubro,
            products: subrubro.products.filter((product) => {
              const nameMatch = normalizeText(product.name).includes(query);
              const descMatch = normalizeText(product.description).includes(query);
              const subMatch = normalizeText(subrubro.name).includes(query);
              const rubroMatch = normalizeText(rubro.name).includes(query);
              return nameMatch || descMatch || subMatch || rubroMatch;
            }),
          }))
          .filter((subrubro) => subrubro.products.length > 0),
      }))
      .filter((rubro) => rubro.subrubros.length > 0);
  });

  const subtotalCalc = computed(() =>
    cart.value.reduce(
      (previous, current) => previous + current.price * current.quantity,
      0
    )
  );

  const state = {
    search,
    filteredCategories,
    subtotalCalc,
  };

  return state[key];
}
