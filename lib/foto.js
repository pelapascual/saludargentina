// Achica la foto en el navegador antes de subirla: las del celular pesan más de lo que acepta el servidor.
export async function achicarFoto(file, max = 1400) {
  let img;
  try { img = await createImageBitmap(file, { imageOrientation: "from-image" }); } catch { throw new Error(`No pudimos abrir «${file.name}». Probá con una foto JPG o PNG`); }
  const f = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas"); c.width = Math.round(img.width * f); c.height = Math.round(img.height * f);
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height);
  img.close?.();
  const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.88));
  if (!blob) throw new Error(`No pudimos preparar «${file.name}»`);
  return { blob, vista: URL.createObjectURL(blob) };
}
