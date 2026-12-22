import React from 'react';
import { DamageReport } from '../types';

interface HistoryProps {
  reports: DamageReport[];
  onSelectReport: (report: DamageReport) => void;
  onNewInspection: () => void;
}

export const History: React.FC<HistoryProps> = ({ reports, onSelectReport, onNewInspection }) => {
  if (reports.length === 0) {
    return (
      <div className="message">
        <h1>No history found</h1>
        <p>You haven’t performed any vehicle inspections yet. Upload an image to get started.</p>
        <button type="button" className="btn btn--primary" onClick={onNewInspection}>New inspection</button>
      </div>
    );
  }

  return (
    <>
      <h1>Inspection history</h1>
      <ul className="log">
        {reports.map((report) => (
          <li key={report.id}>
            <button type="button" className="log__row" onClick={() => onSelectReport(report)}>
              <span className="log__thumb">
                {report.imageUrl ? <img src={report.imageUrl} alt="" /> : 'No image'}
              </span>
              <span className="num">{report.date ? new Date(report.date).toLocaleDateString() : 'No date'}</span>
              <span className="log__text">
                <span>{report.summary}</span>
                <span>
                  {report.vehicle_parts_visible.slice(0, 3).join(', ')}
                  {report.vehicle_parts_visible.length > 3 ? '…' : ''}
                </span>
              </span>
              <span>{report.damages.length} {report.damages.length === 1 ? 'issue' : 'issues'}</span>
              <span>Score <span className="num">{report.total_severity_score}/100</span></span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
};
