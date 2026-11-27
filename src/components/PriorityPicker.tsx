import type { Priority } from '../types';
import { PRIORITY_HINTS, PRIORITY_LABELS, WEIGHTS } from '../ranking/scoring';

const ORDER: Priority[] = ['fastest', 'cheapest', 'reliable', 'balanced'];

interface Props {
  value: Priority;
  onChange: (value: Priority) => void;
}

export default function PriorityPicker({ value, onChange }: Props) {
  const w = WEIGHTS[value];
  return (
    <fieldset className="priority">
      <legend>What matters most?</legend>
      <div className="priority-options">
        {ORDER.map((p) => (
          <label key={p} className={`option${p === value ? ' selected' : ''}`}>
            <input
              type="radio"
              name="priority"
              value={p}
              checked={p === value}
              onChange={() => onChange(p)}
            />
            <span className="option-title">{PRIORITY_LABELS[p]}</span>
            <span className="option-hint">{PRIORITY_HINTS[p]}</span>
          </label>
        ))}
      </div>
      <p className="weights">
        Scoring weights for “{PRIORITY_LABELS[value]}”: time {Math.round(w.time * 100)}%, cost{' '}
        {Math.round(w.cost * 100)}%, transfers {Math.round(w.transfers * 100)}%, reliability{' '}
        {Math.round(w.reliability * 100)}%.
      </p>
    </fieldset>
  );
}
