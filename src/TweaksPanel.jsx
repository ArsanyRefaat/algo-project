import React from 'react';

export default function MasarTweaksPanel({ open, onClose, children, onDragStart, dragRef, offset, title, lang }) {
  if (!open) return null;
  return (
    <div
      ref={dragRef}
      className="twk-panel"
      style={{ right: offset.x, bottom: offset.y }}
      data-lang={lang}
    >
      <div className="twk-hd" onMouseDown={onDragStart}>
        <div>
          <b
            className="twk-title-solo"
            style={{
              color: 'var(--tweaks-text)',
              fontFamily: lang === 'ar' ? 'Reem Kufi, sans-serif' : undefined,
              direction: lang === 'ar' ? 'rtl' : 'ltr',
            }}
          >
            {title}
          </b>
        </div>
        <button type="button" className="twk-x" onMouseDown={(e) => e.stopPropagation()} onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>
      <div className="twk-body">{children}</div>
    </div>
  );
}

export function TweakField({ label, children, lang }) {
  return (
    <>
      <div className="twk-sect" data-lang={lang}>
        {lang === 'ar' ? (
          <span className="ar" style={{ fontFamily: 'Reem Kufi, sans-serif', direction: 'rtl' }}>
            {label}
          </span>
        ) : (
          <div>{label}</div>
        )}
      </div>
      {children}
    </>
  );
}

export function TweakRow({ label, value, children }) {
  return (
    <div className="twk-row">
      <div className="twk-lbl">
        <span><b>{label}</b></span>
        {value != null && <span className="twk-val">{value}</span>}
      </div>
      {children}
    </div>
  );
}

export function TweakToggle({ label, value, onChange }) {
  return (
    <div className="twk-h">
      <div className="twk-lbl">
        <span><b>{label}</b></span>
      </div>
      <button type="button" className="twk-toggle" data-on={value ? '1' : '0'} onClick={() => onChange(!value)} role="switch" aria-checked={value}>
        <i />
      </button>
    </div>
  );
}
