/** Compress an image to a JPEG File no larger than the requested byte limit. */
export async function compressImageFile(file, maxBytes = 74 * 1024, maxDimension = 1000) {
  if (!file || !file.type?.startsWith("image/")) throw new Error("Please select a valid image file.");
  const image = await new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Unable to read the selected image.")); };
    img.src = url;
  });
  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale)); canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image compression is not supported by this browser.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  let quality = 0.82;
  let blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
  while (blob && blob.size > maxBytes && quality > 0.25) {
    quality = Math.max(0.25, quality - 0.1);
    blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
  }
  if (!blob || blob.size > maxBytes) throw new Error(`Image could not be compressed below ${Math.round(maxBytes / 1024)} KB. Please choose a smaller image.`);
  return new File([blob], `${Date.now()}.jpg`, { type: "image/jpeg" });
}

/** Compress the Guruji greeting image to a maximum of 200 KB. */
export async function compressGurujiImageFile(file) {
  return compressImageFile(file, 200 * 1024, 1400);
}
