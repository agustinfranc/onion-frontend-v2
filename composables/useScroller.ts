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
