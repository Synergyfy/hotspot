export type CropArea = { x: number; y: number; width: number; height: number };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', () => reject(new Error('Could not read that image.')));
    image.src = src;
  });
}

function outputFormat(type: string): { mime: string; ext: string } {
  if (type === 'image/png') return { mime: 'image/png', ext: 'png' };
  if (type === 'image/webp') return { mime: 'image/webp', ext: 'webp' };
  return { mime: 'image/jpeg', ext: 'jpg' };
}

export async function cropImageToFile(file: File, area: CropArea): Promise<File> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    const width = Math.max(1, Math.round(area.width));
    const height = Math.max(1, Math.round(area.height));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not crop this image.');
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(
      image,
      Math.round(area.x),
      Math.round(area.y),
      width,
      height,
      0,
      0,
      width,
      height,
    );

    const { mime, ext } = outputFormat(file.type);
    const quality = mime === 'image/png' ? undefined : 0.92;
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, mime, quality);
    });
    if (!blob) throw new Error('Could not create the cropped image.');

    const base = file.name.replace(/\.[^.]+$/, '') || 'image';
    return new File([blob], `${base}-cropped.${ext}`, { type: mime, lastModified: Date.now() });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
