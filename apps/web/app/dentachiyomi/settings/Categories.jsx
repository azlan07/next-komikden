'use client';

import { useState } from 'react';
import { ArrowDownIcon, ArrowUpIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import ServerProblem from '../components/ServerProblem';
import useAction from '../components/useAction';
import useQuery from '../components/useQuery';
import { CATEGORIES, CREATE_CATEGORY, DELETE_CATEGORY, EDIT_CATEGORY, MOVE_CATEGORY } from '../lib/operations.mjs';

export default function Categories() {
  const { data, error, reload } = useQuery(CATEGORIES);
  const [name, setName] = useState('');
  const [busy, run] = useAction();
  const categories = (data?.categories.nodes || []).filter(category => category.id !== 0).sort((a, b) => a.order - b.order);
  const act = async (operation, variables) => { if (await run([operation, variables])) { setName(''); reload(); } };

  return (
    <>
      {error && <ServerProblem error={error} onRetry={reload} />}
      {data && !categories.length && <p className="kd-muted">Belum ada kategori.</p>}
      <ul className="kd-library">
        {categories.map((category, index) => (
          <li key={category.id}>
            <span className="kd-grow"><strong>{category.name}</strong></span>
            <button className="kd-button kd-icon" type="button" disabled={busy || index === 0} aria-label={`Naikkan ${category.name}`} onClick={() => act(MOVE_CATEGORY, { id: category.id, position: index })}><ArrowUpIcon aria-hidden="true" /></button>
            <button className="kd-button kd-icon" type="button" disabled={busy || index === categories.length - 1} aria-label={`Turunkan ${category.name}`} onClick={() => act(MOVE_CATEGORY, { id: category.id, position: index + 2 })}><ArrowDownIcon aria-hidden="true" /></button>
            <button className="kd-button kd-icon" type="button" disabled={busy} aria-label={`Ubah nama ${category.name}`} onClick={() => {
              const next = window.prompt('Nama kategori', category.name)?.trim();
              if (next) act(EDIT_CATEGORY, { id: category.id, patch: { name: next } });
            }}><PencilIcon aria-hidden="true" /></button>
            <button className="kd-button kd-icon" type="button" disabled={busy} aria-label={`Hapus ${category.name}`} onClick={() => { if (window.confirm(`Hapus kategori ${category.name}?`)) act(DELETE_CATEGORY, { id: category.id }); }}><TrashIcon aria-hidden="true" /></button>
          </li>
        ))}
      </ul>
      <form className="kd-form" onSubmit={event => { event.preventDefault(); if (name.trim()) act(CREATE_CATEGORY, { name: name.trim() }); }}>
        <label>Kategori baru<input className="kd-input" required value={name} onChange={event => setName(event.target.value)} /></label>
        <button className="kd-button" type="submit" disabled={busy}>Tambah kategori</button>
      </form>
    </>
  );
}
