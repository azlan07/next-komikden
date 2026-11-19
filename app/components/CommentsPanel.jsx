'use client';

import { useEffect, useId, useRef } from 'react';
import { ChatBubbleLeftRightIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useCommentThread } from '../hooks/useDiscussion';
import { DISCUSSION_ENABLED, commentThreads } from '../utils/discussion.mjs';
import { LoadingState, Skeleton, Spinner } from './LoadingState';
import PageReactions, { ShinigamiLink } from './PageReactions';

const number = new Intl.NumberFormat('id-ID');
const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'UTC' });

function imageUrl(value) {
  if (typeof value !== 'string') return;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch {}
}

/* eslint-disable @next/next/no-img-element -- user media is unoptimized, lazy and allowed over HTTPS only */
function CommentImage({ src, alt = '', className }) {
  const url = imageUrl(src);
  if (!url) return null;
  return <img key={url} className={className} src={url} alt={alt} loading="lazy" decoding="async"
    referrerPolicy="no-referrer" onError={event => { event.currentTarget.hidden = true; }} />;
}

function CommentItem({ entry, replies }) {
  const name = entry.nick || entry.username || 'Pembaca';
  const dateOnly = typeof entry.date === 'string' ? entry.date.slice(0, 10) : '';
  const timestamp = new Date(dateOnly);
  const attachment = entry.attachment?.type === 'image' && imageUrl(entry.attachment.public_url);
  const sticker = imageUrl(entry.sticker?.public_url);
  const content = typeof entry.content === 'string' ? entry.content : '';
  const hidden = entry.visible === false || entry.is_pending || entry.is_deleted;

  if (hidden && !replies?.length) return null;
  return (
    <li className="kd-comment">
      {hidden ? <p className="kd-muted">Komentar tidak tersedia.</p> : (
        <article className="kd-comment-item">
          <span className="kd-comment-avatar" aria-hidden="true">
            {typeof name === 'string' ? [...name.trim()][0]?.toLocaleUpperCase('id-ID') : null}
            <CommentImage src={entry.avatar_url} />
          </span>
          <div className="kd-comment-body">
            <header className="kd-comment-meta">
              <strong>{typeof name === 'string' ? name : 'Pembaca'}</strong>
              {Array.isArray(entry.badges) && entry.badges.map((badge, index) => typeof badge?.name === 'string' && (
                <span className="du-badge du-badge-sm kd-comment-badge" key={index} title={badge.name}>{badge.name}</span>
              ))}
              {!Number.isNaN(timestamp.valueOf()) && <time dateTime={timestamp.toISOString()}>{date.format(timestamp)}</time>}
            </header>
            {entry.is_collapsed ? <p className="kd-muted">Komentar disembunyikan.</p> : (
              <>
                {content && <div className="kd-comment-text">
                  {content.split(/(\|\|[\s\S]+?\|\|)/).map((part, index) => index % 2 === 0 ? (
                    <span key={index}>{part}</span>
                  ) : (
                    <details className="kd-comment-spoiler" key={index}>
                      <summary className="kd-link">Tampilkan spoiler</summary>
                      <p>{part.slice(2, -2)}</p>
                    </details>
                  ))}
                </div>}
                {attachment && (entry.attachment.is_spoiler ? (
                  <details className="kd-comment-spoiler">
                    <summary className="kd-link">Tampilkan gambar spoiler</summary>
                    <CommentImage className="kd-comment-media" src={attachment} alt="Gambar spoiler dari komentar" />
                  </details>
                ) : <CommentImage className="kd-comment-media" src={attachment} alt="Gambar dari komentar" />)}
                {sticker && <CommentImage className="kd-comment-sticker" src={sticker} alt={typeof entry.sticker.name === 'string' ? entry.sticker.name : 'Stiker komentar'} />}
              </>
            )}
          </div>
        </article>
      )}
      {replies?.length > 0 && <ul className="kd-comment-replies" aria-label="Balasan">
        {replies.map(reply => <CommentItem entry={reply} key={reply.id} />)}
      </ul>}
    </li>
  );
}

function CommentThread({ thread, sourceHref }) {
  const { rows, error, loading, total, more, loadMore, retry } = thread;
  const threads = commentThreads(rows);
  return (
    <section aria-label="Diskusi pembaca">
      {loading && total === null && (
        <LoadingState label="Memuat komentar…">
          <div className="kd-comment-skeletons">
            {[1, 2, 3].map(key => <div className="kd-comment-item" key={key}>
              <Skeleton className="kd-comment-avatar" />
              <div className="kd-comment-body">
                <Skeleton className="kd-skeleton-line kd-skeleton-short" />
                <Skeleton className="kd-skeleton-line" />
                <Skeleton className="kd-skeleton-line kd-skeleton-mid" />
              </div>
            </div>)}
          </div>
        </LoadingState>
      )}
      {threads.length > 0 && <ul className="kd-comment-list">
        {threads.map(({ root, replies }) => <CommentItem key={root.id} entry={root} replies={replies} />)}
      </ul>}
      {!loading && !error && total === 0 && <p className="kd-state">Belum ada komentar.</p>}
      {error && <div className="du-alert kd-discussion-alert" role="alert">
        <p>{total === null ? 'Komentar gagal dimuat di KomikDen.' : 'Komentar berikutnya gagal dimuat.'}</p>
        <div className="kd-actions">
          <button className="kd-button" type="button" onClick={retry}>Muat ulang komentar</button>
          <ShinigamiLink href={sourceHref} />
        </div>
      </div>}
      {more && !error && <div className="kd-more">
        <button className="kd-button" type="button" disabled={loading} onClick={loadMore}>
          {loading && <Spinner />}{loading ? 'Memuat komentar…' : 'Muat komentar lainnya'}
        </button>
      </div>}
    </section>
  );
}

function CommentsContent({ scope, reactions, close, titleId }) {
  const thread = useCommentThread(scope.pageKey);
  const scroll = useRef(null);
  return (
    <div className="kd-comments-frame">
      <header className="kd-comments-header">
        <h2 id={titleId} aria-live="polite">{thread.total === null ? 'Komentar' : `${number.format(thread.total)} komentar`}</h2>
        <select className="kd-button kd-sort" aria-label="Urutkan komentar" value={thread.sort}
          onChange={event => { scroll.current.scrollTop = 0; thread.setSort(event.target.value); }}>
          <option value="">Paling baru</option>
          <option value="vote_wilson">Skor tertinggi</option>
        </select>
        <button className="kd-button kd-icon" type="button" aria-label="Tutup komentar" onClick={close}><XMarkIcon aria-hidden="true" /></button>
      </header>
      <div className="kd-comments-scroll" ref={scroll}>
        <PageReactions reactions={reactions} sourceHref={scope.sourceHref} hideUnavailable={thread.error && thread.total === null} />
        <CommentThread thread={thread} sourceHref={scope.sourceHref} />
      </div>
    </div>
  );
}

export function CommentsButton({ onClick, sourceHref, iconOnly = false, compact = false }) {
  const className = `kd-button${iconOnly ? ' kd-icon' : ''}`;
  if (!DISCUSSION_ENABLED) {
    return <a className={className} href={sourceHref} target="_blank" rel="noopener noreferrer"
      aria-label={iconOnly || compact ? 'Komentar di Shinigami' : undefined} onClick={onClick}>
      <ChatBubbleLeftRightIcon aria-hidden="true" />{!iconOnly && (compact ? 'Komentar' : 'Komentar di Shinigami')}
    </a>;
  }
  return <button className={className} type="button"
    aria-label={iconOnly ? 'Komentar' : undefined} aria-haspopup="dialog" onClick={onClick}>
    <ChatBubbleLeftRightIcon aria-hidden="true" />{!iconOnly && 'Komentar'}
  </button>;
}

export default function CommentsPanel({ discussion }) {
  const { scope, reactions, open, closeComments } = discussion;
  const dialog = useRef(null);
  const titleId = useId();
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);
  if (!DISCUSSION_ENABLED || !scope) return null;
  return (
    <dialog className="kd-comments-dialog" ref={dialog} aria-labelledby={titleId} onClose={closeComments}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      {open && <CommentsContent scope={scope} reactions={reactions} close={() => dialog.current.close()} titleId={titleId} />}
    </dialog>
  );
}
