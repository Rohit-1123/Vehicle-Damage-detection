import React from 'react';
import { DamageItem } from '../types';

interface Props {
  imageUrl: string;
  damages: DamageItem[];
  active: string | null;
  onActivate: (id: string) => void;
}

// The wrapper shrinks to the photo, so the percentage boxes always line up with it.
export const DamageVisualizer: React.FC<Props> = ({ imageUrl, damages, active, onActivate }) => (
  <div className="photo">
    <img src={imageUrl} alt="Analyzed vehicle" />
    {damages.map((damage, i) => {
      const [ymin, xmin, ymax, xmax] = damage.box_2d; // 0-1000
      const name = `${i + 1}. ${damage.label}, ${damage.severity.toLowerCase()}, ${(damage.confidence * 100).toFixed(0)}% confidence`;
      return (
        <button
          key={damage.id}
          type="button"
          data-box
          className={`mark sev-${damage.severity.toLowerCase()} ${active === damage.id ? 'is-on' : ''}`}
          style={{ top: `${ymin / 10}%`, left: `${xmin / 10}%`, width: `${(xmax - xmin) / 10}%`, height: `${(ymax - ymin) / 10}%` }}
          aria-label={name}
          title={name}
          onClick={() => onActivate(damage.id)}
        >
          <span className="tag" aria-hidden>{i + 1}</span>
        </button>
      );
    })}
  </div>
);
