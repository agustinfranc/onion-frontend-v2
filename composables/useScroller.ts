export function getRubroAnchor(rubro: {
  id: number;
  link_name?: string | null;
}): string {
  return rubro.link_name || `rubro-${rubro.id}`;
}

export function getSubrubroAnchor(subrubro: {
  id: number;
  link_name?: string | null;
}): string {
  return subrubro.link_name || `sub-${subrubro.id}`;
}

export function useScroller() {
  function scrollTo(elementId: string, offset = 48) {
    if (!import.meta.client) return;
    const cleanId = elementId.replace(/^#/, "");
    const element = document.getElementById(cleanId);

    if (element) {
      const targetTop =
        element.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: "smooth",
      });
    }
  }

  return { scrollTo };
}
