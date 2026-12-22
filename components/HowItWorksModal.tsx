import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const HowItWorksModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (isOpen) ref.current?.showModal();
    else ref.current?.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="how-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="sheet__head">
        <h2 id="how-title">How AutoSpector AI works</h2>
        <button type="button" className="btn btn--icon" onClick={onClose} aria-label="Close">
          <X size={18} aria-hidden />
        </button>
      </div>
      <ol className="steps">
        <li>
          <h3>1. Upload image</h3>
          <p>Take a photo or upload an existing image of the vehicle. Ensure the area of interest is clearly visible and well-lit for the best results.</p>
        </li>
        <li>
          <h3>2. AI analysis</h3>
          <p>The photo is sent to Google’s Gemini vision model, which looks for damage such as scratches, dents and cracks and draws a box around each one.</p>
        </li>
        <li>
          <h3>3. View report</h3>
          <p>Get a damage report with severity, confidence scores and a visual map of the detected damage on your vehicle.</p>
        </li>
      </ol>
      <div className="dialog__foot">
        <button type="button" className="btn btn--primary" onClick={onClose}>Got it</button>
      </div>
    </dialog>
  );
};
