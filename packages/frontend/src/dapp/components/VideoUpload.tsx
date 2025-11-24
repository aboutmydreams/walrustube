import { useState, useRef } from 'react'
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'
import { uploadToWalrus } from '../helpers/walrus'
import useNetworkConfig from '../../hooks/useNetworkConfig'
import { CONTRACT_MODULE_NAME } from '../config/network'
import { CONTRACT_PACKAGE_VARIABLE_NAME } from '../../config/network'
import toast from 'react-hot-toast'
import { Upload, FileVideo, Sparkles } from 'lucide-react'

export function VideoUpload({ onUploadSuccess }: { onUploadSuccess: () => void }) {
    const [file, setFile] = useState<File | null>(null)
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [epochs, setEpochs] = useState(30)
    const [isUploading, setIsUploading] = useState(false)
    const [isDragging, setIsDragging] = useState(false)
    const [isGeneratingAI, setIsGeneratingAI] = useState(false)

    const fileInputRef = useRef<HTMLInputElement>(null)
    const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction()
    const account = useCurrentAccount()
    const { useNetworkVariable } = useNetworkConfig()
    const packageId = useNetworkVariable(CONTRACT_PACKAGE_VARIABLE_NAME)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0])
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0])
        }
    }

    const handleAIAutoFill = async () => {
        if (!file) return
        setIsGeneratingAI(true)
        // Mock AI generation
        setTimeout(() => {
            setTitle(file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "))
            setDescription(`This is an AI-generated description for ${file.name}. It analyzes the video content to provide a summary.`)
            setIsGeneratingAI(false)
        }, 1500)
    }

    const handleUpload = async () => {
        if (!file || !title || !account) return

        setIsUploading(true)
        try {
            // 1. Upload to Walrus
            const blobId = await uploadToWalrus(file)
            toast.success('Video uploaded to Walrus!')

            // 2. Create Video on Sui
            const tx = new Transaction()
            tx.moveCall({
                target: `${packageId}::${CONTRACT_MODULE_NAME}::create_video`,
                arguments: [
                    tx.pure.string(blobId),
                    tx.pure.string(title),
                    tx.pure.string(description),
                ],
            })

            signAndExecuteTransaction(
                {
                    transaction: tx,
                },
                {
                    onSuccess: () => {
                        toast.success('Video created on chain!')
                        setFile(null)
                        setTitle('')
                        setDescription('')
                        onUploadSuccess()
                    },
                    onError: (error) => {
                        toast.error(`Transaction failed: ${error.message}`)
                    },
                },
            )
        } catch (error: any) {
            toast.error(`Upload failed: ${error.message}`)
        } finally {
            setIsUploading(false)
        }
    }

    // Mock cost calculation: 1 epoch = 0.01 SUI per MB
    const cost = file ? ((file.size / (1024 * 1024)) * epochs * 0.01).toFixed(4) : 0

    return (
        <div className="flex flex-col h-full max-h-[80vh]">
            <div className="p-6 overflow-y-auto custom-scrollbar space-y-6 flex-1">
                {/* File Drop Zone */}
                <div
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${isDragging ? 'border-walrus-accent bg-walrus-accent/10' : 'border-gray-600 hover:border-gray-500'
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

                    {!file ? (
                        <div className="flex flex-col items-center gap-2 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                            <Upload className="w-12 h-12 text-gray-400" />
                            <span className="text-lg font-medium text-gray-300">Drag & Drop or Click to Select Video</span>
                            <span className="text-sm text-gray-500">MP4, WEBM up to 100MB (Demo)</span>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between bg-black/30 p-4 rounded-lg">
                            <div className="flex items-center gap-3">
                                <div className="bg-sui-500/20 p-2 rounded text-sui-400">
                                    <FileVideo className="w-6 h-6" />
                                </div>
                                <div className="text-left">
                                    <p className="text-white font-medium truncate max-w-[200px]">{file.name}</p>
                                    <p className="text-xs text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                </div>
                            </div>
                            <button onClick={() => setFile(null)} className="text-red-400 hover:text-red-300 text-sm">Remove</button>
                        </div>
                    )}
                </div>

                {/* Metadata Section */}
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <label className="text-sm font-semibold text-gray-300">Video Details</label>
                        {file && (
                            <button
                                onClick={handleAIAutoFill}
                                disabled={isGeneratingAI}
                                className="flex items-center gap-1 text-xs text-walrus-accent hover:text-white transition-colors"
                            >
                                {isGeneratingAI ? (
                                    <span className="animate-pulse">Generating...</span>
                                ) : (
                                    <>
                                        <Sparkles className="w-3 h-3" />
                                        AI Auto-Fill
                                    </>
                                )}
                            </button>
                        )}
                    </div>

                    <input
                        type="text"
                        placeholder="Video Title"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        className="w-full bg-black/30 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-walrus-accent transition-colors"
                    />

                    <textarea
                        placeholder="Description..."
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        className="w-full bg-black/30 border border-gray-700 rounded-lg p-3 text-white h-24 focus:outline-none focus:border-walrus-accent transition-colors resize-none"
                    />
                </div>

                {/* Storage Duration Slider */}
                <div className="bg-white/5 rounded-xl p-4">
                    <div className="flex justify-between mb-2">
                        <label className="text-sm text-gray-300">Storage Duration</label>
                        <span className="text-walrus-accent font-bold">{epochs} Days</span>
                    </div>
                    <input
                        type="range"
                        min="1"
                        max="365"
                        value={epochs}
                        onChange={e => setEpochs(parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-sui-500"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-2">
                        <span>1 Day</span>
                        <span>1 Year</span>
                    </div>
                </div>
            </div>

            {/* Footer with Cost */}
            <div className="p-6 border-t border-white/5 bg-black/20 flex items-center justify-between mt-auto">
                <div>
                    <div className="text-xs text-gray-400">Estimated Cost</div>
                    <div className="text-xl font-bold text-white flex items-center gap-1">
                        {cost} <span className="text-sui-400 text-sm">SUI</span>
                    </div>
                </div>

                <button
                    onClick={handleUpload}
                    disabled={!file || !title || isUploading || !account}
                    className="px-6 py-2 bg-gradient-to-r from-sui-500 to-sui-400 hover:from-sui-400 hover:to-sui-300 text-white font-bold rounded-lg shadow-lg shadow-sui-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {isUploading ? (
                        <span className="flex items-center gap-2">
                            <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                            Signing...
                        </span>
                    ) : 'Pay & Upload'}
                </button>
            </div>
        </div>
    )
}
