import Link from 'next/link';
import ServerImage from './ServerImage';

export default function MangaGrid({ mangas, badge }) {
  return (
    <div className="kd-similar kd-manga-grid">
      {mangas.map(manga => (
        <Link href={`/dentachiyomi/manga/?id=${manga.id}`} key={manga.id} prefetch={false}>
          <span className="kd-cover-wrap">
            <ServerImage path={manga.thumbnailUrl} skeleton />
            {badge?.(manga) && <span className="kd-cover-badge">{badge(manga)}</span>}
          </span>
          <strong>{manga.title}</strong>
        </Link>
      ))}
    </div>
  );
}
