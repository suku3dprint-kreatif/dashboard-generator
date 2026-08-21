import { toPng } from "html-to-image";

export async function exportElementAsPng(el: HTMLElement, fileName: string) {
  const dataUrl = await toPng(el, { backgroundColor: "#ffffff", pixelRatio: 2 });
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${fileName}.png`;
  a.click();
}
