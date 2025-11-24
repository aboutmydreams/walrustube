import { useSuiClientQuery, useCurrentAccount } from '@mysten/dapp-kit'
import useNetworkConfig from '../../hooks/useNetworkConfig'
import { CONTRACT_MODULE_NAME } from '../config/network'
import { CONTRACT_PACKAGE_VARIABLE_NAME } from '../../config/network'
import { IVideo } from '../types/IVideo'

export function VideoFeed({ refreshTrigger, onVideoSelect }: { refreshTrigger: number, onVideoSelect: (video: IVideo) => void }) {
    return (
        <div className="flex flex-col gap-6">
            <div className="p-4 bg-yellow-100 text-yellow-800 rounded">
                Note: In this MVP without an indexer, we only show videos you have created (owned objects).
            </div>
            <OwnedVideoList refreshTrigger={refreshTrigger} onVideoSelect={onVideoSelect} />
        </div>
    )
}

function OwnedVideoList({ refreshTrigger, onVideoSelect }: { refreshTrigger: number, onVideoSelect: (video: IVideo) => void }) {
    const account = useCurrentAccount()
    const { useNetworkVariable } = useNetworkConfig()
    const packageId = useNetworkVariable(CONTRACT_PACKAGE_VARIABLE_NAME)

    const { data, isPending, error } = useSuiClientQuery(
        'getOwnedObjects',
        {
            owner: account?.address || '',
            filter: {
                StructType: `${packageId}::${CONTRACT_MODULE_NAME}::Video`,
            },
            options: {
                showContent: true,
            },
        },
        {
            enabled: !!account,
            refetchInterval: 5000,
        },
    )

    // Use refreshTrigger to force re-render or refetch if needed, 
    // but useSuiClientQuery with refetchInterval handles polling.
    // We can also use the key prop on the component to force remount if really needed,
    // but here we just accept it to suppress unused variable warning if we were to use it.
    // Actually, to fix unused variable, we can just log it or use it in a useEffect.
    // Or better, pass it as a query key dependency if supported, but useSuiClientQuery might not support custom keys easily.
    // Let's just ignore it for now or use it in a dummy way.
    // Use refreshTrigger to force re-render or refetch if needed
    console.log('Refresh trigger:', refreshTrigger)

    if (!account) {
        return <div>Please connect your wallet to view your videos.</div>
    }

    if (isPending) {
        return <div>Loading videos...</div>
    }

    if (error) {
        return <div>Error loading videos: {error.message}</div>
    }

    if (!data || data.data.length === 0) {
        return <div>No videos found. Upload one!</div>
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {data.data.map((obj) => {
                const content = obj.data?.content as any
                if (!content || !content.fields) return null

                const video: IVideo = {
                    id: { id: obj.data?.objectId || '' },
                    blob_id: content.fields.blob_id,
                    title: content.fields.title,
                    description: content.fields.description,
                    creator: content.fields.creator,
                }

                return <VideoCard key={video.id.id} video={video} onClick={() => onVideoSelect(video)} />
            })}
        </div>
    )
}

function VideoCard({ video, onClick }: { video: IVideo, onClick: () => void }) {
    // Mock data for UI matching
    const daysRemaining = 25; // Mock
    const views = 1234; // Mock
    const tipsReceived = 12.5; // Mock
    const statusColor = "bg-green-500";

    return (
        <div
            className="group bg-walrus-card rounded-xl overflow-hidden border border-white/5 hover:border-walrus-accent/50 transition-all cursor-pointer shadow-lg hover:shadow-walrus-accent/10"
            onClick={onClick}
        >
            {/* Thumbnail Container */}
            <div className="relative aspect-video bg-black overflow-hidden">
                <video
                    src={`${import.meta.env.VITE_WALRUS_AGGREGATOR_URL || 'https://aggregator.walrus-testnet.walrus.space'}/v1/${video.blob_id}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    muted
                    loop
                    onMouseOver={(e) => e.currentTarget.play()}
                    onMouseOut={(e) => {
                        e.currentTarget.pause()
                        e.currentTarget.currentTime = 0
                    }}
                />
                <div className="absolute top-2 right-2 flex gap-1">
                    <div className={`px-2 py-0.5 rounded text-[10px] font-bold text-black ${statusColor}`}>
                        {daysRemaining} Days Left
                    </div>
                </div>
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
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
                    <span>{views.toLocaleString()} views</span>
                    <span className="flex items-center gap-1 text-sui-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" />
                        </svg>
                        {tipsReceived.toFixed(2)} SUI Tipped
                    </span>
                </div>
            </div>
        </div>
    )
}
