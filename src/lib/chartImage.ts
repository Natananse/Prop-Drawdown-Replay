const svgStyles = [
  "color",
  "display",
  "visibility",
  "opacity",
  "fill",
  "fill-opacity",
  "stroke",
  "stroke-opacity",
  "stroke-width",
  "stroke-dasharray",
  "stroke-dashoffset",
  "stroke-linecap",
  "stroke-linejoin",
  "font-family",
  "font-size",
  "font-weight",
  "font-style",
  "letter-spacing",
  "text-anchor",
  "dominant-baseline",
  "paint-order",
  "stop-color",
  "stop-opacity",
];

function copyChartStyles(source: SVGSVGElement, copy: SVGSVGElement) {
  const originals = [source, ...source.querySelectorAll<SVGElement>("*")];
  const copies = [copy, ...copy.querySelectorAll<SVGElement>("*")];
  originals.forEach((item, index) => {
    const style = getComputedStyle(item);
    for (const property of svgStyles) {
      // Resolve page styles and keep SVG paint references local to the saved image.
      const value = style
        .getPropertyValue(property)
        .replace(/url\(["']?[^#)]*#([^"')]+)["']?\)/g, "url(#$1)");
      copies[index]!.style.setProperty(property, value);
    }
  });
}

export async function chartImage(
  source: SVGSVGElement,
  width: number,
  height: number,
): Promise<HTMLImageElement> {
  const copy = source.cloneNode(true) as SVGSVGElement;
  copyChartStyles(source, copy);
  // XMLSerializer writes the root namespace from the SVG element itself.
  copy.removeAttribute("xmlns");
  copy.setAttribute("width", String(width));
  copy.setAttribute("height", String(height));
  copy.style.width = `${width}px`;
  copy.style.height = `${height}px`;
  const documentText = new XMLSerializer().serializeToString(copy);
  const url = URL.createObjectURL(
    new Blob([documentText], { type: "image/svg+xml" }),
  );
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}
