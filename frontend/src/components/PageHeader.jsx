import { useNavigate } from 'react-router-dom';

export default function PageHeader({ title, onBack, right = null }) {
  const navigate = useNavigate();
  return (
    <header className="topbar">
      <button className="icon-btn" onClick={onBack ?? (() => navigate(-1))} aria-label="Kembali">
        ‹
      </button>
      <h1 className="topbar__title">{title}</h1>
      <div className="topbar__right">{right}</div>
    </header>
  );
}