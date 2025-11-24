import React from 'react';
import { WalletState, ViewState } from '../types';

interface NavbarProps {
  wallet: WalletState;
  onConnect: () => void;
  onDisconnect: () => void;
  onNavigate: (view: ViewState) => void;
  currentView: ViewState;
}

export const Navbar: React.FC<NavbarProps> = ({ wallet, onConnect, onDisconnect, onNavigate, currentView }) => {
  
  // Helper to truncate address
  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-walrus-dark/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo Area */}
        <div 
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => onNavigate(ViewState.HOME)}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sui-400 to-walrus-accent flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-sui-500/20 group-hover:shadow-sui-500/40 transition-all">
            W
          </div>
          <span className="text-xl font-bold tracking-tight text-white group-hover:text-walrus-accent transition-colors">
            Walrus<span className="text-sui-400">Tube</span>
          </span>
        </div>

        {/* Actions Area */}
        <div className="flex items-center gap-4">
          
          {wallet.connected && (
             <button
             onClick={() => onNavigate(ViewState.UPLOAD)}
             className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
               currentView === ViewState.UPLOAD 
                 ? 'bg-white/10 text-white' 
                 : 'text-gray-400 hover:text-white hover:bg-white/5'
             }`}
           >
             + Upload Video
           </button>
          )}

          {wallet.connected ? (
            <div className="flex items-center gap-3 bg-walrus-card border border-white/5 rounded-full pl-4 pr-1 py-1">
              <div className="flex flex-col items-end mr-2">
                 <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Balance</span>
                 <span className="text-sm font-bold text-walrus-accent">{wallet.balance.toFixed(2)} SUI</span>
              </div>
              <button 
                onClick={onDisconnect}
                className="bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs px-3 py-2 rounded-full transition-colors border border-red-500/20"
              >
                {formatAddress(wallet.address!)}
              </button>
            </div>
          ) : (
            <button
              onClick={onConnect}
              className="bg-sui-500 hover:bg-sui-400 text-white font-medium px-5 py-2 rounded-full transition-all shadow-lg shadow-sui-500/20 hover:shadow-sui-500/40 active:scale-95"
            >
              Connect Sui Wallet
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};