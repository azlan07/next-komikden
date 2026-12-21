import Link from 'next/link';
import ServerImage from './ServerImage';

export default function MangaGrid({ mangas }) {
  return (
    <div className="kd-similar kd-manga-grid">
      {mangas.map(manga => (
        <Link href={`/dentachiyomi/manga/?id=${manga.id}`} key={manga.id} prefetch={false}>
          <ServerImage path={manga.thumbnailUrl} />
          <strong>{manga.title}</strong>
        </Link>
      ))}
    </div>
  );
}
