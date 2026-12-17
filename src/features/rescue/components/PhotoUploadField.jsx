import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { PHOTO_CONSTRAINTS } from '../data/rescueConstants';
import { formatFileSize, validatePhotoFile } from '../utils/rescueValidation';

function buildPhotoId(file) {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function PhotoUploadField({ photos, onPhotosChange }) {
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);
  const activeUrlsRef = useRef(new Set());

  useEffect(() => {
    const urls = activeUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  function handleFileSelect(event) {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = '';

    if (selectedFiles.length === 0) return;

    const remainingSlots = PHOTO_CONSTRAINTS.maxCount - photos.length;
    if (remainingSlots <= 0) {
      setUploadError(
        `Maximum of ${PHOTO_CONSTRAINTS.maxCount} photographs reached. Remove an image to add another.`,
      );
      return;
    }

    const errors = [];
    const acceptedPhotos = [];

    for (const file of selectedFiles) {
      if (acceptedPhotos.length >= remainingSlots) {
        errors.push(
          `Only ${PHOTO_CONSTRAINTS.maxCount} photographs are allowed per rescue report.`,
        );
        break;
      }

      const fileError = validatePhotoFile(file);
      if (fileError) {
        errors.push(fileError);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);
      activeUrlsRef.current.add(previewUrl);
      acceptedPhotos.push({
        id: buildPhotoId(file),
        name: file.name,
        type: file.type,
        size: file.size,
        previewUrl,
      });
    }

    if (acceptedPhotos.length > 0) {
      onPhotosChange([...photos, ...acceptedPhotos]);
    }

    setUploadError(errors.join(' '));
  }

  function handleRemovePhoto(photoId) {
    const target = photos.find((item) => item.id === photoId);
    if (target?.previewUrl) {
      URL.revokeObjectURL(target.previewUrl);
      activeUrlsRef.current.delete(target.previewUrl);
    }

    onPhotosChange(photos.filter((item) => item.id !== photoId));
    setUploadError('');
  }

  const isAtLimit = photos.length >= PHOTO_CONSTRAINTS.maxCount;

  return (
    <fieldset className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm sm:p-8">
      <legend className="px-2 text-lg font-bold text-pine">
        Section C · Animal Photographs
      </legend>
      <p className="mt-1 text-sm text-muted">
        Optionally attach up to {PHOTO_CONSTRAINTS.maxCount} images ({PHOTO_CONSTRAINTS.acceptedExtensionsLabel}, max{' '}
        {PHOTO_CONSTRAINTS.maxSizeLabel} each). Previews stay strictly in browser memory.
      </p>

      <div className="mt-5">
        <label
          htmlFor="rescue-photo-input"
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-sage/45 bg-cream/50 px-6 py-8 text-center transition-colors hover:border-pine hover:bg-sage-tint/40"
        >
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sage-tint text-pine">
            {isAtLimit ? (
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
            ) : (
              <UploadCloud className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <span className="mt-3 text-sm font-semibold text-pine">
            {isAtLimit
              ? `Maximum ${PHOTO_CONSTRAINTS.maxCount} images attached`
              : 'Click to select animal photographs'}
          </span>
          <span className="mt-1 text-xs text-muted">
            {photos.length} / {PHOTO_CONSTRAINTS.maxCount} selected · {PHOTO_CONSTRAINTS.acceptedExtensionsLabel} up to{' '}
            {PHOTO_CONSTRAINTS.maxSizeLabel}
          </span>
          <input
            ref={fileInputRef}
            id="rescue-photo-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileSelect}
            className="sr-only"
          />
        </label>

        {uploadError && (
          <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800">
            {uploadError}
          </p>
        )}

        {photos.length > 0 && (
          <ul className="mt-5 grid gap-4 sm:grid-cols-3" aria-label="Selected photographs">
            {photos.map((photo) => (
              <li
                key={photo.id}
                className="overflow-hidden rounded-xl border border-sage/25 bg-cream/40"
              >
                <div className="aspect-video w-full overflow-hidden bg-sage-tint/50">
                  <img
                    src={photo.previewUrl}
                    alt={`Selected rescue preview: ${photo.name}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-ink">{photo.name}</p>
                    <p className="text-xs text-muted">{formatFileSize(photo.size)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(photo.id)}
                    aria-label={`Remove ${photo.name}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-white text-red-700 transition-colors hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-amber"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </fieldset>
  );
}
