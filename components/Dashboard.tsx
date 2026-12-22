import React, { useState } from 'react';
import { DamageReport } from '../types';
import { DamageVisualizer } from './DamageVisualizer';
import { DamageList } from './DamageList';
import { Download } from 'lucide-react';

interface Props {
  image: string;
  report: DamageReport | null;
  isAnalyzing: boolean;
  onReset: () => void;
  error: string | null;
  notice: string | null;
}

export const Dashboard: React.FC<Props> = ({ image, report, isAnalyzing, onReset, error, notice }) => {
  const [active, setActive] = useState<string | null>(null);

  const showFinding = (id: string) => {
    setActive(id);
    document.getElementById(`finding-${id}`)?.scrollIntoView({ block: 'nearest' });
  };

  if (error) {
    return (
      <div className="message" role="alert">
        <h1>Analysis failed</h1>
        <p>{error}</p>
        <button type="button" className="btn btn--primary" onClick={onReset}>Try again</button>
      </div>
    );
  }

  return (
    <>
      <div className="report__top">
        <div>
          <h1>Vehicle analysis report</h1>
          <p className="muted">{report ? <>ID <span className="num">{report.id}</span></> : 'Inspection in progress'}</p>
        </div>
        <div className="actions">
          <button type="button" className="btn" onClick={onReset}>New inspection</button>
          {report && (
            <button type="button" className="btn btn--primary" onClick={() => window.print()}>
              <Download size={18} aria-hidden />
              Export PDF
            </button>
          )}
        </div>
      </div>

      {notice && <p role="status" className="notice">{notice}</p>}

      <div className="report">
        <div className="report__photo">
          {image
            ? <DamageVisualizer imageUrl={image} damages={report?.damages ?? []} active={active} onActivate={showFinding} />
            : <p className="photo__wait muted">{isAnalyzing ? 'Preparing the photo…' : 'No photo was saved with this report.'}</p>}
          {isAnalyzing && (
            <p className="progress" role="status"><span className="spinner" aria-hidden />Analyzing the vehicle for damage…</p>
          )}
        </div>
        {report ? (
          <DamageList report={report} active={active} />
        ) : isAnalyzing ? (
          <div className="sheet" aria-hidden>
            <div className="sheet__head"><span>Inspection results</span></div>
            <div className="skeleton"><span /><span /><span /><span /></div>
          </div>
        ) : null}
      </div>
    </>
  );
};
