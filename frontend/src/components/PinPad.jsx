const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];


export default function PinPad({ value, onChange, length = 4, error = false }) {
  const press = (key) => {
    if (key === '⌫') return onChange(value.slice(0, -1));
    if (value.length < length) onChange(value + key);
  };

  return (
    <>
      <div className={`pin ${error ? 'pin--error' : ''}`} aria-label="PIN">
        {Array.from({ length }, (_, i) => (
          <span key={i} className={`pin__box ${i < value.length ? 'is-filled' : ''}`} />
        ))}
      </div>

      <div className="keypad">
        {KEYS.map((k, i) =>
          k === '' ? (
            <span key={i} />
          ) : (
            <button key={i} className="keypad__key" onClick={() => press(k)}>
              {k}
            </button>
          )
        )}
      </div>
    </>
  );
}