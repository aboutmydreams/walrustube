import React, { useState } from 'react';
import { VideoMetadata, WalletState } from '../types';
import { extendVideoStorage } from '../services/walrusService';

interface VideoPlayerProps {
  video: VideoMetadata;
  wallet: WalletState;
  onBack: () => void;
  onUpdateVideo: (updatedVideo: VideoMetadata) => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ video, wallet, onBack, onUpdateVideo }) => {
  const [isExtending, setIsExtending] = useState(false);
  const [extensionAmount, setExtensionAmount] = useState(1); // in SUI
  const [processing, setProcessing] = useState(false);

  // Calculate days added based on SUI amount (Mock calculation: 1 SUI = 10 epochs/days)
  const epochsAdded = extensionAmount * 10; 

  const handleExtend = async () => {
    if (!wallet.connected) {
      alert("Please connect your wallet to extend storage.");
      return;
    }
    setProcessing(true);
    try {
      // Simulate transaction
      const updated = await extendVideoStorage(video.id, epochsAdded, extensionAmount);
      if (updated) {
        onUpdateVideo(updated);
        setIsExtending(false);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setProcessing(false);
    }
  };

  const daysRemaining = Math.max(0, Math.ceil((video.expiresAt - Date.now()) / (1000 * 60 * 60 * 24)));
  const expiryDate = new Date(video.expiresAt).toLocaleDateString();

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 animate-fadeIn">
      <button 
        onClick={onBack}
        className="mb-4 flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
      >
        ← Back to Feed
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Video Area */}
        <div className="lg:col-span-2 space-y-4">
          <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-2xl relative group">
             {/* Mock Video Player */}
             <div className="absolute inset-0 flex items-center justify-center">
                 <img src={video.thumbnailUrl} className="opacity-50 w-full h-full object-cover blur-sm" />
                 <div className="absolute z-10 bg-white/10 backdrop-blur-sm p-4 rounded-full border border-white/20 cursor-pointer hover:scale-110 transition-transform">
                    <svg className="w-12 h-12 text-white fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                 </div>
                 <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent">
                    <div className="h-1 bg-gray-600 rounded-full overflow-hidden">
                        <div className="h-full w-1/3 bg-sui-400"></div>
                    </div>
                 </div>
             </div>
          </div>
          
          <div>
            <h1 className="text-2xl font-bold text-white">{video.title}</h1>
            <div className="flex items-center gap-4 text-sm text-gray-400 mt-2">
               <span>{video.views.toLocaleString()} views</span>
               <span>•</span>
               <span>{new Date(video.createdAt).toLocaleDateString()}</span>
               <span>•</span>
               <span className="text-sui-400 font-mono text-xs px-2 py-0.5 border border-sui-500/30 rounded bg-sui-500/10">
                 Blob ID: {video.blobId.slice(0, 12)}...
               </span>
            </div>
          </div>

          <div className="bg-walrus-card p-6 rounded-xl border border-white/5">
             <h3 className="text-lg font-semibold text-white mb-2">Description</h3>
             <p className="text-gray-300 leading-relaxed">{video.description}</p>
          </div>
        </div>

        {/* Sidebar / Extension Panel */}
        <div className="space-y-6">
           {/* Storage Health Card */}
           <div className="bg-walrus-card rounded-xl p-6 border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-10">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-walrus-accent" viewBox="0 0 20 20" fill="currentColor">
                   <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
                   <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
                </svg>
              </div>

              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                Storage Health
              </h2>
              
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Time Remaining</span>
                  <span className={`font-bold ${daysRemaining < 7 ? 'text-red-400' : 'text-green-400'}`}>
                    {daysRemaining} Days
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2.5">
                   {/* Visual bar for expiry */}
                   <div 
                     className={`h-2.5 rounded-full ${daysRemaining < 7 ? 'bg-red-500' : 'bg-green-500'}`} 
                     style={{ width: `${Math.min(100, daysRemaining)}%` }}
                   ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                   <span>Exp: {expiryDate}</span>
                </div>
              </div>

              {!isExtending ? (
                 <button 
                   onClick={() => setIsExtending(true)}
                   className="w-full bg-walrus-accent hover:bg-sky-400 text-black font-bold py-3 rounded-lg transition-all shadow-lg shadow-sky-500/20"
                 >
                   Extend Storage Life
                 </button>
              ) : (
                <div className="bg-black/30 p-4 rounded-lg animate-fadeIn">
                   <h3 className="text-white font-medium mb-3">Sponsor this Video</h3>
                   <div className="space-y-4">
                      <div>
                        <label className="text-xs text-gray-400">Contribution (SUI)</label>
                        <input 
                          type="range" 
                          min="0.1" 
                          max="10" 
                          step="0.1"
                          value={extensionAmount}
                          onChange={(e) => setExtensionAmount(parseFloat(e.target.value))}
                          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-sui-400"
                        />
                        <div className="flex justify-between mt-2">
                           <span className="text-xl font-bold text-sui-400">{extensionAmount} SUI</span>
                           <span className="text-sm text-green-400">+{epochsAdded} Days</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => setIsExtending(false)}
                          className="py-2 text-sm text-gray-400 hover:text-white"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={handleExtend}
                          disabled={processing}
                          className="bg-sui-500 hover:bg-sui-400 text-white font-bold py-2 rounded transition-colors disabled:opacity-50"
                        >
                          {processing ? 'Signing...' : 'Confirm'}
                        </button>
                      </div>
                   </div>
                </div>
              )}
           </div>

           {/* Owner Info */}
           <div className="bg-walrus-card/50 rounded-xl p-4 border border-white/5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                 {video.ownerAddress.slice(2,4)}
              </div>
              <div>
                 <div className="text-sm font-bold text-gray-200">Owner</div>
                 <div className="text-xs text-gray-500 font-mono">{video.ownerAddress}</div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};