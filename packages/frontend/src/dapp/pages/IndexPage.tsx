import { useState } from 'react'
import Layout from '~~/components/layout/Layout'
import { VideoUpload } from '../components/VideoUpload'
import { VideoFeed } from '../components/VideoFeed'
import { VideoPlayer } from '../components/VideoPlayer'
import { Upload } from 'lucide-react'
import * as Dialog from '@radix-ui/react-dialog'
import { IVideo } from '../types/IVideo'

export default function IndexPage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [isUploadOpen, setIsUploadOpen] = useState(false)
  const [activeVideo, setActiveVideo] = useState<IVideo | null>(null)

  const handleUploadSuccess = () => {
    setRefreshTrigger((prev) => prev + 1)
    setIsUploadOpen(false)
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        {activeVideo ? (
          <div className="animate-fadeIn">
            <button
              onClick={() => setActiveVideo(null)}
              className="mb-4 flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              ← Back to Feed
            </button>
            <VideoPlayer video={activeVideo} />
          </div>
        ) : (
          <div className="animate-fadeIn">
            {/* Hero / Filter Section */}
            <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                  Decentralized Stream
                </h1>
                <p className="text-gray-500 mt-1">Stored on Walrus, Secured by Sui.</p>
              </div>

              <div className="flex gap-2 items-center">
                <Dialog.Root open={isUploadOpen} onOpenChange={setIsUploadOpen}>
                  <Dialog.Trigger asChild>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full text-sm hover:bg-white/10 transition-colors text-white border border-white/10">
                      <Upload size={16} />
                      <span>Upload</span>
                    </button>
                  </Dialog.Trigger>
                  <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50" />
                    <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-walrus-card p-0 rounded-2xl shadow-2xl z-50 border border-white/10 overflow-hidden">
                      <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-white/5">
                        <Dialog.Title className="text-xl font-bold text-white">Upload to Walrus</Dialog.Title>
                        <Dialog.Close className="text-gray-400 hover:text-white transition-colors">✕</Dialog.Close>
                      </div>
                      <VideoUpload onUploadSuccess={handleUploadSuccess} />
                    </Dialog.Content>
                  </Dialog.Portal>
                </Dialog.Root>

                <button className="px-4 py-2 bg-white/5 rounded-full text-sm hover:bg-white/10 transition-colors text-gray-300">Trending</button>
                <button className="px-4 py-2 bg-white/5 rounded-full text-sm hover:bg-white/10 transition-colors text-gray-300">Expiring Soon</button>
              </div>
            </div>

            {/* Video Grid */}
            <VideoFeed refreshTrigger={refreshTrigger} onVideoSelect={setActiveVideo} />
          </div>
        )}
      </div>
    </Layout>
  )
}
