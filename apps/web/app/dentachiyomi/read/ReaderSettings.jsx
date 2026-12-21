import { LAYOUTS, MODES } from '../lib/reader.mjs';

// Used by the reader and the settings page. onMode is given only for a specific manga.
export default function ReaderSettings({ prefs, onChange, mangaMode, onMode }) {
  const options = map => Object.entries(map).map(([value, label]) => <option key={value} value={value}>{label}</option>);
  return (
    <div className="kd-form">
      {onMode && <label>Mode untuk komik ini<select className="kd-input" value={mangaMode || ''} onChange={event => onMode(event.target.value)}><option value="">Ikuti bawaan</option>{options(MODES)}</select></label>}
      <label>Mode bawaan<select className="kd-input" value={prefs.mode} onChange={event => onChange({ mode: event.target.value })}>{options(MODES)}</select></label>
      <label>Zona ketuk<select className="kd-input" value={prefs.layout} onChange={event => onChange({ layout: event.target.value })}>{options(LAYOUTS)}</select></label>
      <label className="kd-inline"><input type="checkbox" className="kd-check" checked={prefs.invert} onChange={event => onChange({ invert: event.target.checked })} />Balik arah zona ketuk</label>
      <label>Jarak tepi ({prefs.padding}%)<input type="range" min="0" max="25" value={prefs.padding} onChange={event => onChange({ padding: Number(event.target.value) })} /></label>
    </div>
  );
}
