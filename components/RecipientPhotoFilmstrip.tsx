"use client";

/* eslint-disable @next/next/no-img-element -- Supabase public URLs are intentionally rendered directly. */

type FilmstripPhoto = {
  id: string;
  image_url: string;
  caption?: string | null;
  use_in_filmstrip?: boolean | null;
};

const REPEATED_SEQUENCES = 12;

export default function RecipientPhotoFilmstrip({
  photos,
  className = "",
}: {
  photos: FilmstripPhoto[];
  className?: string;
}) {
  const eligiblePhotos = photos.filter((photo) => photo.use_in_filmstrip === true);
  if (!eligiblePhotos.length) {
    return (
      <div aria-hidden="true" className={`recipient-filmstrip-fallback ${className}`}>
        <div className="recipient-filmstrip-fallback-reel reel-one" />
        <div className="recipient-filmstrip-fallback-reel reel-two" />
      </div>
    );
  }

  const sets = [eligiblePhotos, [...eligiblePhotos].reverse()];

  return (
    <div aria-hidden="true" className={`recipient-filmstrip ${className}`}>
      {sets.map((sequence, stripIndex) => (
        <div
          key={stripIndex}
          className={`recipient-filmstrip-track recipient-filmstrip-track-${stripIndex + 1}`}
        >
          {Array.from({ length: REPEATED_SEQUENCES }, (_, copyIndex) => (
            <div className="recipient-filmstrip-sequence" key={copyIndex}>
              {sequence.map((photo, photoIndex) => (
                <img
                  key={`${copyIndex}-${photo.id}-${photoIndex}`}
                  src={photo.image_url}
                  alt=""
                  loading={copyIndex < 2 ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                  className="recipient-filmstrip-image"
                />
              ))}
            </div>
          ))}
        </div>
      ))}
      <div className="recipient-filmstrip-shade" />
    </div>
  );
}
