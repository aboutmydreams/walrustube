import React, { useState, useRef } from 'react';
import { calculateStorageCost, uploadVideoToWalrus } from '../services/walrusService';
import { generateVideoMetadata } from '../services/geminiService';
import { UploadFormData, VideoMetadata, WalletState } from '../types';

interface UploadModalProps {
  onClose: () => void;
  wallet: WalletState;
  onUploadComplete: (video: VideoMetadata) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({ onClose, wallet, onUploadComplete }) => {
  const [formData, setFormData] = useState<UploadFormData>({
    file: null,
    title: '',
    description: '',
    epochs: 30, // Default 30 days
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, file: e.target.files![0] }));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFormData(prev => ({ ...prev, file: e.dataTransfer.files[0] }));
    }
  };

  const handleAIAutoFill = async () => {
    if (!formData.file) return;
    setIsGeneratingAI(true);
    // Use filename as initial context
    const context = formData.file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
    try {
      const metadata = await generateVideoMetadata(context);
      setFormData(prev => ({ ...prev, title: metadata.title, description: metadata.description }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleUpload = async () => {
    if (!formData.file || !wallet.address) return;
    setUploading(true);
    try {
      const video = await uploadVideoToWalrus(formData.file, {
        title: formData.title,
        description: formData.description,
        epochs: formData.epochs
      }, wallet.address);
      onUploadComplete(video);
    } catch (e) {
      console.error(e);
      alert("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const cost = formData.file ? calculateStorageCost(formData.file.size, formData.epochs) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-walrus-card w-full max-w-2xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-white/5">
          <h2 className="text-xl font-bold text-white">Upload to Walrus</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">✕</button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
          
          {/* File Drop Zone */}
          <div 
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
              isDragging ? 'border-walrus-accent bg-walrus-accent/10' : 'border-gray-600 hover:border-gray-500'
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange} 
              className="hidden" 
              accept="video/*"
            />
            
            {!formData.file ? (
              <div className="flex flex-col items-center gap-2 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                 <svg className="w-12 h-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                 </svg>
                 <span className="text-lg font-medium text-gray-300">Drag & Drop or Click to Select Video</span>
                 <span className="text-sm text-gray-500">MP4, WEBM up to 100MB (Demo)</span>
              </div>
            ) : (
              <div className="flex items-center justify-between bg-black/30 p-4 rounded-lg">
                <div className="flex items-center gap-3">
                   <div className="bg-sui-500/20 p-2 rounded text-sui-400">
                     <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                   </div>
                   <div className="text-left">
                     <p className="text-white font-medium truncate max-w-[200px]">{formData.file.name}</p>
                     <p className="text-xs text-gray-500">{(formData.file.size / (1024*1024)).toFixed(2)} MB</p>
                   </div>
                </div>
                <button onClick={() => setFormData(prev => ({...prev, file: null}))} className="text-red-400 hover:text-red-300 text-sm">Remove</button>
              </div>
            )}
          </div>

          {/* Metadata Section */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
               <label className="text-sm font-semibold text-gray-300">Video Details</label>
               {formData.file && (
                 <button 
                   onClick={handleAIAutoFill}
                   disabled={isGeneratingAI}
                   className="flex items-center gap-1 text-xs text-walrus-accent hover:text-white transition-colors"
                 >
                   {isGeneratingAI ? (
                     <span className="animate-pulse">Generating...</span>
                   ) : (
                     <>
                       <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" /></svg>
                       AI Auto-Fill
                     </>
                   )}
                 </button>
               )}
            </div>
            
            <input 
              type="text" 
              placeholder="Video Title" 
              value={formData.title}
              onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="w-full bg-black/30 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-walrus-accent transition-colors"
            />
            
            <textarea 
              placeholder="Description..." 
              value={formData.description}
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full bg-black/30 border border-gray-700 rounded-lg p-3 text-white h-24 focus:outline-none focus:border-walrus-accent transition-colors resize-none"
            />
          </div>

          {/* Storage Duration Slider */}
          <div className="bg-white/5 rounded-xl p-4">
             <div className="flex justify-between mb-2">
               <label className="text-sm text-gray-300">Storage Duration</label>
               <span className="text-walrus-accent font-bold">{formData.epochs} Days</span>
             </div>
             <input 
                type="range" 
                min="1" 
                max="365" 
                value={formData.epochs}
                onChange={e => setFormData(prev => ({ ...prev, epochs: parseInt(e.target.value) }))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-sui-500"
             />
             <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>1 Day</span>
                <span>1 Year</span>
             </div>
          </div>

        </div>

        {/* Footer with Cost */}
        <div className="p-6 border-t border-white/5 bg-black/20 flex items-center justify-between">
           <div>
             <div className="text-xs text-gray-400">Estimated Cost</div>
             <div className="text-xl font-bold text-white flex items-center gap-1">
                {cost} <span className="text-sui-400 text-sm">SUI</span>
             </div>
           </div>
           
           <div className="flex gap-3">
              <button 
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-gray-400 hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpload}
                disabled={!formData.file || !formData.title || uploading}
                className="px-6 py-2 bg-gradient-to-r from-sui-500 to-sui-400 hover:from-sui-400 hover:to-sui-300 text-white font-bold rounded-lg shadow-lg shadow-sui-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {uploading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Signing...
                  </span>
                ) : 'Pay & Upload'}
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};