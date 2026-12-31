"use client";

import { loadImage } from "../pdf-export/render.ts";

const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Re-encoding through a canvas resizes and also drops camera metadata such as GPS. */
export async function shrink(src: string, max = 1024): Promise<string> {
  const img = await loadImage(src);
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.87);
}

export async function readImageFile(file: File, max = 3000): Promise<string> {
  if (!TYPES.includes(file.type)) throw new Error(`${file.name}: use a JPEG, PNG or WebP image.`);
  if (file.size > 15 * 1024 * 1024) throw new Error(`${file.name}: the file is larger than 15 MB.`);
  const url = URL.createObjectURL(file);
  try {
    return await shrink(url, max);
  } finally {
    URL.revokeObjectURL(url);
  }
}
