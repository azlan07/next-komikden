import { preferenceChange } from '../lib/sources.mjs';
import useAction from '../components/useAction';
import { UPDATE_PREFERENCE } from '../lib/operations.mjs';

function Preference({ preference, onChange, busy }) {
  const type = preference.__typename;
  const label = <span>{preference.title}{preference.summary && <small className="kd-muted"> — {preference.summary}</small>}</span>;
  if (type === 'SwitchPreference' || type === 'CheckBoxPreference') {
    const checked = preference.switchValue ?? preference.checkValue ?? preference.switchDefault ?? preference.checkDefault;
    return <label className="kd-inline"><input type="checkbox" className="kd-check" disabled={busy} checked={checked} onChange={event => onChange(event.target.checked)} />{label}</label>;
  }
  if (type === 'ListPreference') {
    return <label>{label}<select className="kd-input" disabled={busy} value={preference.listValue ?? preference.listDefault ?? ''} onChange={event => onChange(event.target.value)}>{preference.entries.map((entry, index) => <option key={preference.entryValues[index]} value={preference.entryValues[index]}>{entry}</option>)}</select></label>;
  }
  if (type === 'EditTextPreference') {
    return <label>{label}<input className="kd-input" disabled={busy} defaultValue={preference.textValue ?? preference.textDefault ?? ''} onBlur={event => { if (event.target.value !== (preference.textValue ?? preference.textDefault ?? '')) onChange(event.target.value); }} /></label>;
  }
  if (type === 'MultiSelectListPreference') {
    const current = preference.multiValue ?? preference.multiDefault ?? [];
    return (
      <fieldset><legend>{label}</legend>
        {preference.entries.map((entry, index) => {
          const value = preference.entryValues[index];
          return <label className="kd-inline" key={value}><input type="checkbox" className="kd-check" disabled={busy} checked={current.includes(value)}
            onChange={event => onChange(event.target.checked ? [...current, value] : current.filter(item => item !== value))} />{entry}</label>;
        })}
      </fieldset>
    );
  }
  return null;
}

export default function Preferences({ source, preferences, onChange }) {
  const [busy, run] = useAction();
  if (!preferences.length) return <p className="kd-muted">Sumber ini tidak punya preferensi.</p>;
  return (
    <div className="kd-form">
      {preferences.map((preference, position) => preference.visible === false ? null : (
        <Preference key={position} preference={preference} busy={busy || preference.enabled === false}
          onChange={async value => { if (await run([UPDATE_PREFERENCE, { source, change: preferenceChange(position, preference.__typename, value) }])) onChange(); }} />
      ))}
    </div>
  );
}
