import { useState } from 'react';
import { toDateKey } from '../utils/format.js';

const DAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];


export default function Calendar({ marked, selected, onSelect }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7; // minggu mulai Senin
  const totalDays = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: totalDays }, (_, i) => i + 1)];

  const title = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(cursor);
  const shift = (delta) => setCursor(new Date(year, month + delta, 1));

  return (
    <div className="calendar">
      <div className="calendar__head">
        <button className="icon-btn icon-btn--sm" onClick={() => shift(-1)} aria-label="Bulan sebelumnya">
          ‹
        </button>
        <strong>{title}</strong>
        <button className="icon-btn icon-btn--sm" onClick={() => shift(1)} aria-label="Bulan berikutnya">
          ›
        </button>
      </div>

      <div className="calendar__grid">
        {DAY_LABELS.map((d) => (
          <span key={d} className="calendar__dow">
            {d}
          </span>
        ))}
        {cells.map((day, i) => {
          if (!day) return <span key={`e${i}`} />;
          const key = toDateKey(new Date(year, month, day));
          const classes = ['calendar__day', marked.has(key) && 'has-trx', selected === key && 'is-selected']
            .filter(Boolean)
            .join(' ');
          return (
            <button key={key} className={classes} onClick={() => onSelect(selected === key ? null : key)}>
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}