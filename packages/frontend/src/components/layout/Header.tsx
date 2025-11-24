import { ConnectButton } from '@mysten/dapp-kit'

const Header = () => {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-walrus-dark/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo Area */}
        <div className="flex items-center gap-2 cursor-pointer group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sui-400 to-walrus-accent flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-sui-500/20 group-hover:shadow-sui-500/40 transition-all">
            W
          </div>
          <span className="text-xl font-bold tracking-tight text-white group-hover:text-walrus-accent transition-colors">
            Walrus<span className="text-sui-400">Tube</span>
          </span>
        </div>

        {/* Actions Area */}
        <div className="flex items-center gap-4">
          <div className="sds-connect-button-container">
            <ConnectButton />
          </div>
        </div>
      </div>
    </nav>
  )
}
export default Header
