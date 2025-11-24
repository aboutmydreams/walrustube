import { useState } from 'react'
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'
import useNetworkConfig from '../../hooks/useNetworkConfig'
import { CONTRACT_MODULE_NAME, WALRUS_AGGREGATOR_URL } from '../config/network'
import { CONTRACT_PACKAGE_VARIABLE_NAME } from '../../config/network'
import { IVideo } from '../types/IVideo'
import toast from 'react-hot-toast'
import { Clock, Eye, Database, User } from 'lucide-react'

export function VideoPlayer({ video }: { video: IVideo }) {
    const [extensionAmount, setExtensionAmount] = useState(1)
    const [isExtending, setIsExtending] = useState(false)
    const [processing, setProcessing] = useState(false)

    const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction()
    const account = useCurrentAccount()
    const { useNetworkVariable } = useNetworkConfig()
    const packageId = useNetworkVariable(CONTRACT_PACKAGE_VARIABLE_NAME)

    // Mock data
    const views = 1234
    const createdAt = new Date()
    const expiresAt = new Date(Date.now() + 25 * 24 * 60 * 60 * 1000) // 25 days left
    const daysRemaining = 25
    const epochsAdded = extensionAmount * 10

    const handleTip = () => {
        if (!account) return
        setProcessing(true)

        const tx = new Transaction()
        const [coin] = tx.splitCoins(tx.gas, [tx.pure.u64(parseFloat(extensionAmount.toString()) * 1_000_000_000)])

        tx.moveCall({
            target: `${packageId}::${CONTRACT_MODULE_NAME}::tip_video`,
            arguments: [
                tx.object(video.id.id),
                coin,
            ],
        })

        signAndExecuteTransaction(
            {
                transaction: tx,
            },
            {
                onSuccess: () => {
                    toast.success(`Tipped ${extensionAmount} SUI!`)
                    setIsExtending(false)
                    setProcessing(false)
                },
                onError: (error) => {
                    toast.error(`Tip failed: ${error.message}`)
                    setProcessing(false)
                },
            },
        )
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn">
            {/* Main Video Area */}
            <div className="lg:col-span-2 space-y-4">
                <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-2xl relative group">
                    <video
                        controls
                        className="w-full h-full object-contain"
                        src={`${WALRUS_AGGREGATOR_URL}/v1/${video.blob_id}`}
                    />
                </div>

                <div>
                    <h1 className="text-2xl font-bold text-white">{video.title}</h1>
                    <div className="flex items-center gap-4 text-sm text-gray-400 mt-2">
                        <span className="flex items-center gap-1"><Eye size={14} /> {views.toLocaleString()} views</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><Clock size={14} /> {createdAt.toLocaleDateString()}</span>
                        <span>•</span>
                        <span className="text-sui-400 font-mono text-xs px-2 py-0.5 border border-sui-500/30 rounded bg-sui-500/10 flex items-center gap-1">
                            <Database size={12} />
                            Blob ID: {video.blob_id.slice(0, 8)}...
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
                        <Database size={96} className="text-walrus-accent" />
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
                            <div
                                className={`h-2.5 rounded-full ${daysRemaining < 7 ? 'bg-red-500' : 'bg-green-500'}`}
                                style={{ width: `${Math.min(100, daysRemaining)}%` }}
                            ></div>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>Exp: {expiresAt.toLocaleDateString()}</span>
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
                                        onClick={handleTip}
                                        disabled={processing || !account}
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
                        <User size={20} />
                    </div>
                    <div>
                        <div className="text-sm font-bold text-gray-200">Owner</div>
                        <div className="text-xs text-gray-500 font-mono">{video.creator.slice(0, 10)}...{video.creator.slice(-4)}</div>
                    </div>
                </div>
            </div>
        </div>
    )
}
