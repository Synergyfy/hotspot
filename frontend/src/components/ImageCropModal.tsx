import { useCallback, useEffect, useState } from 'react';
import Cropper from 'react-easy-crop';
import { AnimatePresence, motion } from 'motion/react';
import { Crop, ImageIcon, Loader2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { createCroppedImageFile, type PixelCrop } from '../lib/imageCrop';

interface ImageCropModalProps {
  open: boolean;
  imageSrc: string;
  aspect: number;
  title?: string;
  fileName?: string;
  mimeType?: string;
  onCancel: () => void;
  onApply: (file: File) => void | Promise<void>;
  onSkip: () => void | Promise<void>;
}

export default function ImageCropModal({
  open,
  imageSrc,
  aspect,
  title = 'Crop Image',
  fileName = 'image.jpg',
  mimeType = 'image/jpeg',
  onCancel,
  onApply,
  onSkip,
}: ImageCropModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<PixelCrop | null>(null);
  const [applying, setApplying] = useState(false);
  const [cropError, setCropError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setApplying(false);
    setCropError(null);
  }, [open, imageSrc]);

  const handleCropComplete = useCallback(
    (_area: unknown, pixels: PixelCrop) => setCroppedAreaPixels(pixels),
    [],
  );

  const handleApply = async () => {
    if (!croppedAreaPixels || applying) return;
    setApplying(true);
    setCropError(null);
    try {
      const file = await createCroppedImageFile(
        imageSrc,
        croppedAreaPixels,
        fileName,
        mimeType,
      );
      await onApply(file);
    } catch (err) {
      setCropError(err instanceof Error ? err.message : 'Could not crop image');
      setApplying(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !applying && onCancel()}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="relative z-10 flex w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 pb-3 pt-4">
              <h3 className="text-lg font-black text-slate-900">{title}</h3>
              <button
                type="button"
                onClick={onCancel}
                disabled={applying}
                aria-label="Close crop dialog"
                className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative mx-auto aspect-square w-full max-h-[350px] overflow-hidden bg-slate-900">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={handleCropComplete}
                cropShape="rect"
                showGrid
                style={{
                  containerStyle: { borderRadius: '0px' },
                  cropAreaStyle: {
                    border: '2px solid rgba(255,255,255,0.85)',
                    boxShadow: '0 0 0 9999px rgba(15,23,42,0.55)',
                  },
                }}
              />
            </div>

            <div className="space-y-3 px-5 py-4">
              <div className="flex items-center gap-3">
                <ZoomOut className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(event) => setZoom(Number(event.target.value))}
                  aria-label="Zoom image"
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-slate-200 accent-blue-600"
                />
                <ZoomIn className="h-4 w-4 shrink-0 text-slate-400" />
              </div>

              <p className="text-center text-xs font-medium text-slate-400">
                Drag to reposition, pinch or use the slider to zoom
              </p>

              {cropError && (
                <p role="alert" className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                  {cropError}
                </p>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={applying}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-600 transition-all hover:bg-slate-50 active:scale-[0.98] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => onSkip()}
                  disabled={applying}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-600 transition-all hover:bg-slate-50 active:scale-[0.98] disabled:opacity-50"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Use original
                </button>
                <button
                  type="button"
                  onClick={handleApply}
                  disabled={applying || !croppedAreaPixels}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {applying ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Crop className="h-3.5 w-3.5" />}
                  Apply
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
