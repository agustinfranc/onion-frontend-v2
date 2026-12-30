export function useScroller() {
  function scrollTo(elementId: string) {
    const cleanId = elementId.replace(/^#/, "");
    const element = document.getElementById(cleanId);

    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return { scrollTo };
}
