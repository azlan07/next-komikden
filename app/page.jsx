'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { AdjustmentsHorizontalIcon, ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, BookmarkIcon, MagnifyingGlassIcon, StarIcon, XMarkIcon } from '@heroicons/react/24/outline';
import SiteHeader from './components/SiteHeader';
import ComicArtwork from './components/ComicArtwork';
import { LoadingState, Skeleton, Spinner } from './components/LoadingState';
import { useMangaData } from './hooks/useMangaData';
import { useIsLocalhost } from './utils/isLocalhost';
import { getTaxonomy } from './utils/api';
import { catalogKeys, mangaIdOf, seriesHref, sortOptions } from './utils/catalog.mjs';
import { coverOf, formatOf, formatStat, formatUpdate, plainText, statusLabel } from './utils/comicDisplay';

const filters = [
  ['type', 'Sumber', [['', 'Semua'], ['project', 'Project'], ['mirror', 'Mirror']]],
  ['status', 'Status', [['ongoing', 'Ongoing'], ['completed', 'Tamat'], ['hiatus', 'Hiatus']]],
  ['format', 'Format', [['manga', 'Manga'], ['manhwa', 'Manhwa'], ['manhua', 'Manhua']]],
  ['subformat', 'Subformat', [['long-strip', 'Long Strip'], ['web-comic', 'Web Comic'], ['adaptation', 'Adaptasi'], ['full-color', 'Full Color']]],
  ['min', 'Minimal chapter', [['10', '10'], ['50', '50'], ['100', '100'], ['200', '200']]],
];

function FilterGroup({ label, options, value, onSelect, expandable = false }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded || !expandable ? options : options.slice(0, 10);
  return (
    <fieldset className="kd-filter-group">
      <legend>{label}</legend>
      <div className="kd-chips">
        {visible.map(([id, name]) => (
          <button key={id} type="button" className="kd-chip" aria-pressed={id === value} onClick={() => onSelect(id && id === value ? '' : id)}>
            {name}
          </button>
        ))}
        {expandable && options.length > 10 && (
          <button type="button" className="kd-chip" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Tampilkan lebih sedikit' : `+${options.length - 10} lainnya`}
          </button>
        )}
      </div>
    </fieldset>
  );
}

function excerpt(value, limit) {
  const text = plainText(value);
  if (text.length <= limit) return text;
  const head = text.slice(0, limit + 1);
  const boundary = head.lastIndexOf(' ');
  return `${head.slice(0, boundary > limit / 2 ? boundary : limit)}…`;
}

function ComicCard({ comic }) {
  const updated = formatUpdate(comic.latest_chapter_time);
  return (
    <Link href={seriesHref(mangaIdOf(comic))} className="kd-comic-card" aria-label={comic.title}>
      <ComicArtwork className="kd-card-cover" src={coverOf(comic)} />
      <div className="kd-card-body">
        <div className="kd-card-meta">
          <span>{formatOf(comic)}</span>{statusLabel(comic.status) && <span>{statusLabel(comic.status)}</span>}
          {comic.rank > 0 && <span aria-label={`Peringkat ${comic.rank}`}>#{comic.rank}</span>}
        </div>
        <h3>{comic.title}</h3>
        <p className="line-clamp-2">{excerpt(comic.description, 120)}</p>
        <div className="kd-card-footer">
          {comic.latest_chapter_number != null && <strong>Ch. {comic.latest_chapter_number}</strong>}
          {updated && <span>{updated}</span>}
          {comic.user_rate > 0 && <span aria-label={`Rating ${comic.user_rate}`}><StarIcon aria-hidden="true" />{comic.user_rate}</span>}
          {comic.bookmark_count > 0 && <span aria-label={`${comic.bookmark_count} bookmark`}><BookmarkIcon aria-hidden="true" />{formatStat(comic.bookmark_count)}</span>}
        </div>
      </div>
      <ArrowUpRightIcon className="kd-card-arrow" aria-hidden="true" />
    </Link>
  );
}

function FeaturedComic({ comics }) {
  const comic = comics[0];
  return (
    <section className="kd-feature">
      <div className="kd-feature-copy">
        <p className="kd-kicker">Rilisan terbaru</p>
        <h1>{comic ? comic.title : 'Katalog komik'}</h1>
        {comic && (
          <>
            <p className="kd-feature-meta">{[formatOf(comic), statusLabel(comic.status), comic.latest_chapter_number != null && `Chapter ${comic.latest_chapter_number}`].filter(Boolean).join(' · ')}</p>
            <p className="kd-feature-description line-clamp-2">{excerpt(comic.description, 150)}</p>
            <div className="kd-actions">
              <Link className="kd-button kd-primary" href={seriesHref(mangaIdOf(comic))}>Buka detail <ArrowUpRightIcon aria-hidden="true" /></Link>
              <a className="kd-button" href="#komik">Lihat katalog <ArrowDownIcon aria-hidden="true" /></a>
            </div>
          </>
        )}
      </div>
      {comic && (
        <div className="kd-feature-art" aria-hidden="true">
          <ComicArtwork className="kd-feature-back" src={coverOf(comics[1] || comic)} priority />
          <ComicArtwork className="kd-feature-front" src={coverOf(comic)} priority />
        </div>
      )}
    </section>
  );
}

function Catalog() {
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const query = searchParams.get('q') || '';
  const type = searchParams.get('type') || '';
  const selectedSort = searchParams.get('sort') || 'latest';
  const { items, loading, error, hasMore, loadMore, retry } = useMangaData(queryString);
  const isLocal = useIsLocalhost();
  const [draft, setDraft] = useState({ query, value: query });
  // The URL holds the trimmed value; keep the typed spaces.
  const input = draft.query === query || draft.value.trim() === query ? draft.value : query;
  const [open, setOpen] = useState(false);
  const [taxonomies, setTaxonomies] = useState({});
  const [taxonomyError, setTaxonomyError] = useState(false);
  const [taxonomyVersion, setTaxonomyVersion] = useState(0);
  const pendingSearch = useRef(null);
  const active = catalogKeys.filter(key => searchParams.get(key));
  const showFeature = !queryString;

  useEffect(() => {
    const controller = new AbortController();
    Promise.allSettled(['genre', 'theme'].map(async key => {
      const { data } = await getTaxonomy(key, controller.signal);
      return [key, data.map(item => [item.slug, item.name])];
    })).then(results => {
      if (controller.signal.aborted) return;
      setTaxonomies(Object.fromEntries(results.filter(result => result.status === 'fulfilled').map(result => result.value)));
      setTaxonomyError(results.some(result => result.status === 'rejected'));
    });
    return () => controller.abort();
  }, [taxonomyVersion]);

  useEffect(() => {
    function syncSearch() {
      clearTimeout(pendingSearch.current);
    }
    window.addEventListener('popstate', syncSearch);
    return () => {
      window.removeEventListener('popstate', syncSearch);
      clearTimeout(pendingSearch.current);
    };
  }, []);

  function updateParams(changes, replace = false) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const suffix = next.size ? `?${next}` : '';
    if (suffix === window.location.search) return;
    window.history[replace ? 'replaceState' : 'pushState'](null, '', `${window.location.pathname}${suffix}${window.location.hash}`);
  }

  function submitQuery(value, defer = true) {
    setDraft({ query, value });
    clearTimeout(pendingSearch.current);
    const apply = () => updateParams({ q: value.trim() }, true);
    if (defer) pendingSearch.current = setTimeout(apply, 300);
    else apply();
  }

  const sources = isLocal ? [...filters[0][2], ['komikcast', 'KomikCast']] : filters[0][2];
  const groups = type === 'komikcast' ? [] : [...filters.slice(1), ['genre', 'Genre', taxonomies.genre || []], ['theme', 'Tema', taxonomies.theme || []]];
  return (
    <main id="main" tabIndex={-1} className="kd-wrap kd-main">
      {showFeature && <FeaturedComic comics={items} />}
      <section id="komik" className="kd-catalog" aria-labelledby="catalog-title">
        <div className="kd-section-heading">
          {showFeature ? <h2 id="catalog-title">Daftar komik</h2> : <h1 id="catalog-title">Daftar komik</h1>}
          {items.length > 0 && <span aria-live="polite">{items.length} judul dimuat</span>}
        </div>
        <form className="kd-toolbar" role="search" onSubmit={event => { event.preventDefault(); submitQuery(input, false); }}>
          <div className="kd-search">
            <MagnifyingGlassIcon aria-hidden="true" />
            <input aria-label="Cari judul komik" type="search" placeholder="Cari judul komik" value={input} onChange={event => submitQuery(event.target.value)} />
            {input && <button type="button" aria-label="Hapus pencarian" onClick={() => submitQuery('', false)}><XMarkIcon aria-hidden="true" /></button>}
          </div>
          {type !== 'komikcast' && (
            <select className="kd-button kd-sort" aria-label="Urutkan komik" value={Object.hasOwn(sortOptions, selectedSort) ? selectedSort : 'latest'} onChange={event => updateParams({ sort: event.target.value === 'latest' ? '' : event.target.value })}>
              {Object.entries(sortOptions).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}
            </select>
          )}
          {type !== 'komikcast' && (
            <button className="kd-button" type="button" aria-expanded={open} aria-controls="catalog-filters" onClick={() => setOpen(!open)}>
              <AdjustmentsHorizontalIcon aria-hidden="true" />Filter{active.some(key => key !== 'type') && <span>({active.filter(key => key !== 'type').length})</span>}
            </button>
          )}
        </form>

        <div className="kd-sources">
          <FilterGroup label="Sumber komik" options={sources} value={type} onSelect={value => updateParams({
            ...(value === 'komikcast' ? Object.fromEntries(catalogKeys.map(key => [key, ''])) : {}),
            ...(value === 'komikcast' ? { sort: '' } : {}),
            type: value,
          })} />
          {active.some(key => key !== 'type') && (
            <button className="kd-link" type="button" onClick={() => updateParams(Object.fromEntries(catalogKeys.map(key => [key, ''])))}>Hapus semua filter</button>
          )}
        </div>

        {open && groups.length > 0 && (
          <div id="catalog-filters" className="kd-filter-panel">
            {groups.map(([key, label, options]) => (
              <FilterGroup key={key} label={label} options={options} value={searchParams.get(key) || ''} onSelect={value => updateParams({ [key]: value })} expandable={key === 'genre' || key === 'theme'} />
            ))}
            {taxonomyError && <button className="kd-link" type="button" onClick={() => setTaxonomyVersion(value => value + 1)}>Muat ulang genre dan tema</button>}
          </div>
        )}

        <div className="kd-results" aria-busy={loading}>
          {items.map(comic => <ComicCard key={mangaIdOf(comic)} comic={comic} />)}
        </div>
        {loading && items.length === 0 && <LoadingState label="Memuat katalog…">
          <div className="kd-results">
            {[1, 2, 3, 4, 5, 6].map(key => <div className="kd-comic-card kd-card-skeleton" key={key}>
              <Skeleton className="kd-card-cover" />
              <div className="kd-card-body">
                <Skeleton className="kd-skeleton-line kd-skeleton-short" />
                <Skeleton className="kd-skeleton-line" />
                <Skeleton className="kd-skeleton-line kd-skeleton-mid" />
              </div>
            </div>)}
          </div>
        </LoadingState>}
        {error && <div className="kd-state" role="alert"><p>{error}</p><button className="kd-button" onClick={retry}>Coba lagi</button></div>}
        {!loading && !error && items.length === 0 && <p className="kd-state">Tidak ada komik yang cocok.</p>}
        {hasMore && !error && <div className="kd-more"><button className="kd-button" disabled={loading} onClick={loadMore}>
          {loading ? <><Spinner />Memuat…</> : <>Muat lainnya<ArrowDownIcon aria-hidden="true" /></>}
        </button></div>}
        <a className="kd-link kd-back-top" href="#main"><ArrowLeftIcon aria-hidden="true" />Kembali ke atas</a>
      </section>
    </main>
  );
}

export default function Home() {
  return (
    <div className="kd-app">
      <SiteHeader />
      <Suspense fallback={<main id="main" tabIndex={-1} className="kd-wrap"><LoadingState label="Memuat katalog…" /></main>}>
        <Catalog />
      </Suspense>
    </div>
  );
}
