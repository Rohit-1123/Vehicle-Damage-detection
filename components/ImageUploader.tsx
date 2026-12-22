import React, { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';

interface Props {
  onPhoto: (photo: Blob) => void;
}

export const ImageUploader: React.FC<Props> = ({ onPhoto }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  // Closing the camera, taking a photo or leaving the page all end here, so the camera always turns off.
  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = stream;
    return () => stream?.getTracks().forEach((track) => track.stop());
  }, [stream]);

  const processFile = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('That file is not a photo. Use a JPG, PNG or WEBP.');
      return;
    }
    onPhoto(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(e.type !== 'dragleave');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    processFile(e.dataTransfer.files[0]);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFile(e.target.files?.[0]);
    e.target.value = ''; // so the same file can be chosen again
  };

  const startCamera = async () => {
    setError(null);
    try {
      const opened = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 } } });
      if (mounted.current) setStream(opened);
      else opened.getTracks().forEach((track) => track.stop());
    } catch (err) {
      console.error(err);
      setError('The camera could not be opened. Allow camera access, or choose a photo instead.');
    }
  };

  const closeCamera = () => setStream(null);

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return; // the first frame has not arrived yet
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    canvas.toBlob((photo) => {
      if (!photo) return setError('The photo could not be taken. Try again.');
      setStream(null);
      onPhoto(photo);
    }, 'image/jpeg', 0.95);
  };

  return (
    <section className="sheet" aria-labelledby="new-title">
      <div className="sheet__head">
        <h2 id="new-title">New inspection</h2>
        <span className="num">{new Date().toLocaleDateString()}</span>
      </div>
      {stream ? (
        <div className="camera">
          <video ref={videoRef} autoPlay muted playsInline aria-label="Camera preview" />
          <div className="actions">
            <button type="button" className="btn btn--primary" onClick={capturePhoto}>
              <Camera size={18} aria-hidden />
              Take photo
            </button>
            <button type="button" className="btn" onClick={closeCamera}>Close camera</button>
          </div>
        </div>
      ) : (
        <div
          className={`drop notebook ${dragActive ? 'is-over' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input ref={fileInputRef} type="file" hidden accept="image/*" onChange={handleChange} aria-label="Vehicle photo" />
          <p className="drop__title">Drag and drop your vehicle image here</p>
          <p className="muted">Supports JPG, PNG, WEBP</p>
          <div className="actions">
            <button type="button" className="btn btn--primary" onClick={() => fileInputRef.current?.click()}>Browse files</button>
            <button type="button" className="btn" onClick={startCamera}>
              <Camera size={18} aria-hidden />
              Use camera
            </button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="alert">{error}</p>}
    </section>
  );
};
