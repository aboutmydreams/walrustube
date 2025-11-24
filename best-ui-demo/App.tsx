import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { VideoCard } from './components/VideoCard';
import { UploadModal } from './components/UploadModal';
import { VideoPlayer } from './components/VideoPlayer';
import { WalletState, ViewState, VideoMetadata } from './types';
import { fetchVideos } from './services/walrusService';

const App: React.FC = () => {
  // Application State
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.HOME);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [videos, setVideos] = useState<VideoMetadata[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock Wallet State
  const [wallet, setWallet] = useState<WalletState>({
    connected: false,
    address: null,
    balance: 0
  });

  // Fetch initial data
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const data = await fetchVideos();
      setVideos(data);
      setLoading(false);
    };
    init();
  }, []);

  // Wallet Handlers
  const connectWallet = () => {
    // Mock connection
    setTimeout(() => {
      setWallet({
        connected: true,
        address: '0x712...9a8f',
        balance: 145.50
      });
    }, 500);
  };

  const disconnectWallet = () => {
    setWallet({
      connected: false,
      address: null,
      balance: 0
    });
    setCurrentView(ViewState.HOME);
  };

  // Navigation Handlers
  const handleVideoClick = (id: string) => {
    setSelectedVideoId(id);
    setCurrentView(ViewState.PLAYER);
  };

  const handleUploadComplete = (newVideo: VideoMetadata) => {
    setVideos(prev => [newVideo, ...prev]);
    setCurrentView(ViewState.HOME);
  };

  const handleUpdateVideo = (updatedVideo: VideoMetadata) => {
    setVideos(prev => prev.map(v => v.id === updatedVideo.id ? updatedVideo : v));
  };

  return (
    <div className="min-h-screen bg-walrus-dark text-gray-100 font-sans selection:bg-sui-400 selection:text-white">
      
      <Navbar 
        wallet={wallet} 
        onConnect={connectWallet} 
        onDisconnect={disconnectWallet}
        currentView={currentView}
        onNavigate={(view) => {
          if (view === ViewState.UPLOAD && !wallet.connected) {
             alert("Connect wallet first!");
             return;
          }
          setCurrentView(view);
        }}
      />

      <main className="container mx-auto px-4 py-8">
        
        {/* VIEW: HOME */}
        {currentView === ViewState.HOME && (
          <div className="animate-fadeIn">
            {/* Hero / Filter Section */}
            <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                  Decentralized Stream
                </h1>
                <p className="text-gray-500 mt-1">Stored on Walrus, Secured by Sui.</p>
              </div>
              
              <div className="flex gap-2">
                <button className="px-4 py-2 bg-white/5 rounded-full text-sm hover:bg-white/10 transition-colors">Trending</button>
                <button className="px-4 py-2 bg-white/5 rounded-full text-sm hover:bg-white/10 transition-colors">Expiring Soon</button>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                 {[1,2,3,4].map(i => (
                   <div key={i} className="bg-walrus-card aspect-video rounded-xl animate-pulse"></div>
                 ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {videos.map(video => (
                  <VideoCard 
                    key={video.id} 
                    video={video} 
                    onClick={handleVideoClick} 
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW: UPLOAD */}
        {currentView === ViewState.UPLOAD && (
          <UploadModal 
            wallet={wallet}
            onClose={() => setCurrentView(ViewState.HOME)}
            onUploadComplete={handleUploadComplete}
          />
        )}

        {/* VIEW: PLAYER */}
        {currentView === ViewState.PLAYER && selectedVideoId && (
          <VideoPlayer 
            video={videos.find(v => v.id === selectedVideoId)!}
            wallet={wallet}
            onBack={() => setCurrentView(ViewState.HOME)}
            onUpdateVideo={handleUpdateVideo}
          />
        )}

      </main>
      
      <footer className="border-t border-white/5 mt-12 py-8 text-center text-gray-500 text-sm">
        <p>© 2024 WalrusTube. A decentralized experiment.</p>
        <p className="mt-2 text-xs">Videos are persistent as long as storage is paid.</p>
      </footer>

    </div>
  );
};

export default App;