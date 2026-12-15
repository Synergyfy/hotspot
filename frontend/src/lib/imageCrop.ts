export interface PixelCrop {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('Could not read image'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not load image'));
    image.src = src;
  });
}

export async function createCroppedImageFile(
  src: string,
  crop: PixelCrop,
  fileName: string,
  mimeType = 'image/jpeg',
): Promise<File> {
  const image = await loadImage(src);
  const outputType = mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(crop.width));
  canvas.height = Math.max(1, Math.round(crop.height));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not crop image');

  if (outputType === 'image/jpeg') {
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    canvas.width,
    canvas.height,
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, outputType, 0.92),
  );
  if (!blob) throw new Error('Could not crop image');

  const baseName = fileName.replace(/\.[^.]+$/, '') || 'image';
  const extension = outputType === 'image/png' ? 'png' : 'jpg';
  return new File([blob], `${baseName}-cropped.${extension}`, { type: outputType });
}
