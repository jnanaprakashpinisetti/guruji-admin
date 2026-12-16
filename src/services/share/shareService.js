export function createDownloadFile(blob, filename, mimeType) {
  const fileBlob = blob instanceof Blob ? blob : new Blob([blob], { type: mimeType || "application/octet-stream" });
  return new File([fileBlob], filename, { type: mimeType || fileBlob.type || "application/octet-stream" });
}

export async function shareFile(file, { title = file?.name || "Shared file", text = "Please find the attached file." } = {}) {
  if (!(file instanceof File)) throw new Error("A valid file is required to share.");
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ title, text, files: [file] });
    return { method: "native-share" };
  }
  downloadFile(file);
  return { method: "download", message: "File downloaded. Attach it in WhatsApp." };
}

export function downloadFile(file) {
  const url = URL.createObjectURL(file);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = file.name || "download";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function openWhatsAppShare({ text = "", url = "" } = {}) {
  const message = [text, url].filter(Boolean).join("\\n");
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
}

export function htmlToFile(html, filename = "shared-content.html") {
  return createDownloadFile(new Blob([html], { type: "text/html;charset=utf-8" }), filename, "text/html");
}

export async function elementToFile(element, format = "pdf", filename = "shared-report") {
  if (!element) throw new Error("Select the content area to export.");
  if (format === "html") {
    const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${filename}</title></head><body>${element.outerHTML}</body></html>`;
    return htmlToFile(html, `${filename}.html`);
  }
  if (format === "pdf") {
    const html2pdf = (await import("html2pdf.js")).default;
    const blob = await html2pdf().set({
      margin: 8, filename: `${filename}.pdf`,
      image: { type: "jpeg", quality: 0.95 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    }).from(element).outputPdf("blob");
    return createDownloadFile(blob, `${filename}.pdf`, "application/pdf");
  }
  if (format === "jpg") {
    const html2canvas = (await import("html2canvas")).default;
    const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.95));
    if (!blob) throw new Error("Unable to create JPG from this content.");
    return createDownloadFile(blob, `${filename}.jpg`, "image/jpeg");
  }
  throw new Error("Supported export formats are HTML, PDF and JPG.");
}
