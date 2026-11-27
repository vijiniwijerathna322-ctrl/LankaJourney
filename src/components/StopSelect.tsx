import type { Stop } from '../types';

interface Props {
  id: string;
  label: string;
  value: string;
  stops: Stop[];
  onChange: (value: string) => void;
  invalid?: boolean;
}

export default function StopSelect({ id, label, value, stops, onChange, invalid }: Props) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid || undefined}
      >
        <option value="">Select a stop…</option>
        {stops.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
    </div>
  );
}
