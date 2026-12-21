'use client';

import { useState } from 'react';
import { filterChange } from '../lib/sources.mjs';

const TRI = ['IGNORE', 'INCLUDE', 'EXCLUDE'];
const TRI_MARK = { IGNORE: '○', INCLUDE: '✓', EXCLUDE: '✕' };

function Filter({ filter, value, onChange }) {
  const type = filter.__typename;
  if (type === 'HeaderFilter') return <p className="kd-kicker">{filter.name}</p>;
  if (type === 'SeparatorFilter') return <hr />;
  if (type === 'CheckBoxFilter') return <label className="kd-inline"><input type="checkbox" className="kd-check" checked={value ?? filter.checkDefault} onChange={event => onChange(event.target.checked)} />{filter.name}</label>;
  if (type === 'TextFilter') return <label>{filter.name}<input className="kd-input" value={value ?? filter.textDefault} onChange={event => onChange(event.target.value)} /></label>;
  if (type === 'SelectFilter') return <label>{filter.name}<select className="kd-input" value={value ?? filter.selectDefault} onChange={event => onChange(Number(event.target.value))}>{filter.values.map((label, index) => <option key={label} value={index}>{label}</option>)}</select></label>;
  if (type === 'TriStateFilter') {
    const state = value ?? filter.triDefault;
    return <button className="kd-button kd-chip" type="button" onClick={() => onChange(TRI[(TRI.indexOf(state) + 1) % TRI.length])}>{TRI_MARK[state]} {filter.name}</button>;
  }
  if (type === 'SortFilter') {
    const sort = value ?? filter.sortDefault ?? { index: 0, ascending: false };
    return (
      <label>{filter.name}
        <span className="kd-actions">
          <select className="kd-input" value={sort.index} onChange={event => onChange({ ...sort, index: Number(event.target.value) })}>{filter.values.map((label, index) => <option key={label} value={index}>{label}</option>)}</select>
          <button className="kd-button" type="button" aria-label={sort.ascending ? 'Menaik' : 'Menurun'} onClick={() => onChange({ ...sort, ascending: !sort.ascending })}>{sort.ascending ? '↑' : '↓'}</button>
        </span>
      </label>
    );
  }
  return null;
}

// Values are keyed by "position" or "group.position".
export default function Filters({ filters, onApply }) {
  const [values, setValues] = useState({});
  const set = (key, value) => setValues(previous => ({ ...previous, [key]: value }));

  function changes() {
    return Object.entries(values).map(([key, value]) => {
      const [position, child] = key.split('.').map(Number);
      const filter = filters[position];
      if (child === undefined) return filterChange(position, filter.__typename, value);
      return filterChange(position, 'GroupFilter', filterChange(child, filter.filters[child].__typename, value));
    });
  }

  return (
    <form className="kd-filter-panel kd-source-filters" onSubmit={event => { event.preventDefault(); onApply(changes()); }}>
      {filters.map((filter, position) => filter.__typename === 'GroupFilter' ? (
        <details key={position}>
          <summary className="kd-link">{filter.name}</summary>
          <div className="kd-chips">{filter.filters.map((item, child) => <Filter key={child} filter={item} value={values[`${position}.${child}`]} onChange={value => set(`${position}.${child}`, value)} />)}</div>
        </details>
      ) : <Filter key={position} filter={filter} value={values[position]} onChange={value => set(position, value)} />)}
      <div className="kd-actions">
        <button className="kd-button kd-primary" type="submit">Terapkan</button>
        <button className="kd-button" type="button" onClick={() => { setValues({}); onApply([]); }}>Reset</button>
      </div>
    </form>
  );
}
