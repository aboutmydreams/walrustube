import React from 'react';
import { VideoMetadata } from '../types';

interface VideoCardProps {
  video: VideoMetadata;
  onClick: (id: string) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, onClick }) => {
  const daysRemaining = Math.max(0, Math.ceil((video.expiresAt - Date.now()) / (1000 * 60 * 60 * 24)));
  
  // Status color logic based on expiry
  let statusColor = "bg-green-500";
  if (daysRemaining < 3) statusColor = "bg-red-500";
  else if (daysRemaining < 7) statusColor = "bg-yellow-500";

  return (
    <div 
      className="group bg-walrus-card rounded-xl overflow-hidden border border-white/5 hover:border-walrus-accent/50 transition-all cursor-pointer shadow-lg hover:shadow-walrus-accent/10"
      onClick={() => onClick(video.id)}
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-video bg-black overflow-hidden">
        <img 
          src={video.thumbnailUrl} 
          alt={video.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-2 right-2 flex gap-1">
             <div className={`px-2 py-0.5 rounded text-[10px] font-bold text-black ${statusColor}`}>
               {daysRemaining} Days Left
             </div>
        </div>
        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
        <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
            {/* Mock duration */}
            12:45
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-white font-semibold text-lg line-clamp-1 group-hover:text-walrus-accent transition-colors">
          {video.title}
        </h3>
        <p className="text-gray-400 text-sm line-clamp-2 mt-1 h-10">
          {video.description}
        </p>
        
        <div className="flex items-center justify-between mt-4 text-xs text-gray-500">
          <span>{video.views.toLocaleString()} views</span>
          <span className="flex items-center gap-1 text-sui-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
               <path d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" />
            </svg>
            {video.tipsReceived.toFixed(2)} SUI Tipped
          </span>
        </div>
      </div>
    </div>
  );
};