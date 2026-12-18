import { useState } from 'react';
import { PawPrint } from 'lucide-react';

export default function ProfileGallery({ photos, animalName, species }) {
  const safePhotos = Array.isArray(photos) ? photos.filter(Boolean) : [];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState({});

  const activeIndex = selectedIndex < safePhotos.length ? selectedIndex : 0;
  const activeUrl = safePhotos[activeIndex];
  const showActivePhoto = Boolean(activeUrl) && !failedUrls[activeUrl];

  const handleImageError = (url) => {
    setFailedUrls((prev) => ({ ...prev, [url]: true }));
  };

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-sage/25 bg-sage-tint shadow-sm">
        {showActivePhoto ? (
          <img
            src={activeUrl}
            alt={`${animalName} (${species}) — photo ${activeIndex + 1} of ${safePhotos.length}`}
            onError={() => handleImageError(activeUrl)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-sage-tint to-cream px-6 text-center">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-pine shadow-xs">
              <PawPrint className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold text-pine">Photo Coming Soon</p>
            <p className="max-w-xs text-xs text-muted">
              No verified photo is currently attached for {animalName} ({species}).
            </p>
          </div>
        )}
      </div>

      {safePhotos.length > 1 && (
        <div className="flex flex-wrap gap-2.5" role="group" aria-label={`Photos of ${animalName}`}>
          {safePhotos.map((photoUrl, index) => {
            const isSelected = index === activeIndex;
            const isBroken = Boolean(failedUrls[photoUrl]);

            return (
              <button
                key={`${photoUrl}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View photo ${index + 1} of ${safePhotos.length}`}
                aria-pressed={isSelected}
                className={
                  isSelected
                    ? 'h-16 w-24 overflow-hidden rounded-xl border-2 border-pine ring-2 ring-pine/20 transition-all'
                    : 'h-16 w-24 overflow-hidden rounded-xl border border-sage/30 opacity-80 transition-all hover:opacity-100'
                }
              >
                {isBroken ? (
                  <span className="flex h-full w-full items-center justify-center bg-sage-tint text-pine">
                    <PawPrint className="h-4 w-4" aria-hidden="true" />
                  </span>
                ) : (
                  <img
                    src={photoUrl}
                    alt=""
                    onError={() => handleImageError(photoUrl)}
                    className="h-full w-full object-cover"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
