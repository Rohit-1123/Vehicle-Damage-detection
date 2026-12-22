import React, { useEffect, useRef, useState } from 'react';
import { Upload, Camera, X } from 'lucide-react';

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
    <div className="w-full">
      {stream ? (
        <div className="relative bg-black rounded-xl overflow-hidden aspect-video flex items-center justify-center">
          <video 
            ref={videoRef} 
            autoPlay 
            muted
            playsInline 
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-6 flex gap-4">
             <button 
              onClick={closeCamera}
              aria-label="Close camera"
              className="p-3 bg-red-600 rounded-full text-white shadow-lg hover:bg-red-700"
            >
              <X size={24} />
            </button>
            <button 
              onClick={capturePhoto}
              aria-label="Take photo"
              className="p-3 bg-white rounded-full text-blue-600 shadow-lg hover:bg-gray-100"
            >
              <div className="w-12 h-12 border-4 border-blue-600 rounded-full flex items-center justify-center">
                 <div className="w-8 h-8 bg-blue-600 rounded-full"></div>
              </div>
            </button>
          </div>
        </div>
      ) : (
        <div 
          className={`relative border-2 border-dashed rounded-xl p-8 transition-colors text-center ${
            dragActive ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input 
            ref={fileInputRef}
            type="file" 
            className="hidden" 
            accept="image/*"
            onChange={handleChange}
          />
          
          <div className="flex flex-col items-center justify-center space-y-4 py-8">
            <div className="p-4 bg-blue-100 text-blue-600 rounded-full">
              <Upload size={32} />
            </div>
            <div>
              <p className="text-lg font-medium text-slate-700">Drag & drop your vehicle image here</p>
              <p className="text-slate-500 text-sm mt-1">Supports JPG, PNG, WEBP</p>
            </div>
            
            <div className="flex gap-3 mt-4">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition shadow-sm"
              >
                Browse Files
              </button>
              <button 
                onClick={startCamera}
                className="px-6 py-2 bg-white text-slate-700 border border-slate-300 rounded-lg font-medium hover:bg-slate-50 transition flex items-center gap-2"
              >
                <Camera size={18} />
                Use Camera
              </button>
            </div>
          </div>
        </div>
      )}
      {error && <p role="alert" className="mt-4 text-red-700 text-sm bg-red-50 p-3 rounded-lg">{error}</p>}
    </div>
  );
};