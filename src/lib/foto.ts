"use client";

const LATO_MAX = 1600;

// Ridimensiona nel browser: lato lungo al massimo 1600 px, webp.
export async function ridimensiona(file: File): Promise<Blob> {
  const img = await createImageBitmap(file);
  const scala = Math.min(1, LATO_MAX / Math.max(img.width, img.height));
  const tela = document.createElement("canvas");
  tela.width = Math.round(img.width * scala);
  tela.height = Math.round(img.height * scala);
  tela.getContext("2d")!.drawImage(img, 0, 0, tela.width, tela.height);
  img.close();
  const blob = await new Promise<Blob | null>((ok) => tela.toBlob(ok, "image/webp", 0.82));
  if (!blob || blob.type !== "image/webp") throw new Error("Foto non convertibile");
  return blob;
}
