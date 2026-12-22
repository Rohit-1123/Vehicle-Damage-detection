import React from 'react';
import { DamageReport } from '../types';

interface Props {
  report: DamageReport;
  active: string | null;
}

const status = (score: number) => (score < 20 ? 'Excellent' : score < 50 ? 'Fair' : 'Critical');

export const DamageList: React.FC<Props> = ({ report, active }) => (
  <section className="sheet" aria-labelledby="results-title">
    <div className="sheet__head">
      <h2 id="results-title">Inspection results</h2>
      {report.date && <time className="num" dateTime={report.date}>{new Date(report.date).toLocaleDateString()}</time>}
      <p className="sheet__score">
        <b>{report.total_severity_score}/100</b>
        <span>damage score, where 0 is undamaged</span>
      </p>
    </div>
    <dl className="cells notebook">
      <div><dt>Detections</dt><dd>{report.damages.length}</dd></div>
      <div><dt>Status</dt><dd>{status(report.total_severity_score)}</dd></div>
    </dl>
    <div className="sheet__part">
      <h3>AI summary</h3>
      <p>{report.summary}</p>
    </div>
    {report.damages.length === 0 ? (
      <div className="sheet__part">
        <h3>No visible damage</h3>
        <p>The AI did not detect any significant damage on the visible parts.</p>
      </div>
    ) : (
      <ol className="findings">
        {report.damages.map((damage, i) => (
          <li key={damage.id} id={`finding-${damage.id}`} className={`finding sev-${damage.severity.toLowerCase()} ${active === damage.id ? 'is-on' : ''}`}>
            <span className="tag">{i + 1}</span>
            <h3>{damage.label}</h3>
            <span className="chip">{damage.severity}</span>
            <p>{damage.description}</p>
            <p>Confidence: <span className="num">{(damage.confidence * 100).toFixed(0)}%</span></p>
          </li>
        ))}
      </ol>
    )}
    <div className="sheet__part">
      <h3>Parts inspected</h3>
      <ul className="parts">
        {report.vehicle_parts_visible.map((part, i) => <li key={i}>{part}</li>)}
      </ul>
    </div>
  </section>
);
