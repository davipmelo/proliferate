import { useState } from 'react';
import type { ProxySettings } from '../../types/models.ts';
import { bleedFromSize } from '../../types/cardRules.ts';
import { COLS, footerText, lineStyle, PAGE_H, PAGE_W, ROWS, sheetLines, slotPosition, type Slot } from '../../services/proxyLayout.ts';

/** Uma folha A4 em milímetros reais (usada no preview e na impressão do navegador). */
export function Sheet({ slots, settings, page, total, scale, eager }: { slots: Slot[]; settings: ProxySettings; page: number; total: number; scale?: number; eager?: boolean }) {
  const rowsUsed = Math.min(ROWS, Math.ceil(slots.length / COLS));
  const lines = sheetLines(settings, rowsUsed);
  const rounded = settings.cornerFill !== 'none';
  return (
    <div className="a4" style={scale ? { transform: `scale(${scale})` } : undefined}>
      {slots.map((s, i) => {
        const { x, y } = slotPosition(i);
        return (
          <div key={s.key} className={`slot ${rounded ? 'rounded' : ''}`} style={{ left: `${x}mm`, top: `${y}mm` }}>
            {rounded && <div className={`bg ${settings.cornerFill}`} />}
            <SlotImage slot={s} rounded={rounded} eager={eager} />
          </div>
        );
      })}
      <svg className="overlay" viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} xmlns="http://www.w3.org/2000/svg">
        {lines.map((l, i) => {
          const st = lineStyle(settings, l.kind);
          return <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={st.color} strokeWidth={st.width} strokeDasharray={st.dash?.join(' ')} strokeLinecap={st.round ? 'round' : 'butt'} />;
        })}
      </svg>
      {settings.footer && <div className="footer">{footerText(page, total, slots.length)}</div>}
    </div>
  );
}

/** Imagem da carta: o recorte de sangria segue a proporção real da imagem (os metadados podem estar errados). */
function SlotImage({ slot, rounded, eager }: { slot: Slot; rounded: boolean; eager?: boolean }) {
  const [size, setSize] = useState<{ src: string; w: number; h: number } | null>(null);
  const known = size?.src === slot.image ? size : null;
  const bleed = known ? bleedFromSize(known.w, known.h, slot.trimBleed) : slot.trimBleed;
  return (
    <div className={`trim ${bleed ? 'bleed' : ''}`} style={rounded ? { borderRadius: '3mm' } : undefined}>
      <img
        src={slot.image}
        alt={slot.name}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={(e) => setSize({ src: slot.image, w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
      />
    </div>
  );
}
