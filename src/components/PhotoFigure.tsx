import type { Photo } from '@/lib/types';

// next/image no añade el basePath con exportación estática: se antepone aquí.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export function PhotoFigure({ photo }: { photo: Photo }) {
  return (
    <figure className="mt-3">
      <img
        src={`${BASE}/fotos/${photo.file}`}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
        className="h-auto max-h-[26rem] w-auto max-w-full rounded-md bg-track"
      />
      <figcaption className="mt-2 text-xs leading-5 text-muted">
        {photo.archive && <strong className="font-semibold text-ink">Foto de archivo. </strong>}
        {photo.caption} Foto: {photo.author},{' '}
        <a href={photo.url} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2">
          {photo.license}
        </a>
        , vía Wikimedia Commons.
      </figcaption>
    </figure>
  );
}
