import { VideoMetadata } from '../types';

// Constants for simulation
const STORAGE_COST_PER_MB_PER_EPOCH = 0.001; // SUI
const MOCK_DELAY = 1500;

// Mock data store
let mockVideos: VideoMetadata[] = [
  {
    id: 'v1',
    blobId: 'blob_12345_xyz',
    title: 'Cyberpunk Cityscapes 4K',
    description: 'A drone tour through the neon streets of the decentralized future.',
    ownerAddress: '0x123...abc',
    createdAt: Date.now() - 86400000 * 2,
    expiresAt: Date.now() + 86400000 * 30, // 30 days left
    size: 45000000,
    views: 1240,
    tipsReceived: 5.2,
    thumbnailUrl: 'https://picsum.photos/seed/cyber/600/400'
  },
  {
    id: 'v2',
    blobId: 'blob_67890_abc',
    title: 'How to Build on Sui',
    description: 'Complete tutorial on Move smart contracts and object ownership.',
    ownerAddress: '0x987...zyx',
    createdAt: Date.now() - 86400000 * 5,
    expiresAt: Date.now() + 86400000 * 5, // 5 days left (Urgent!)
    size: 12000000,
    views: 8900,
    tipsReceived: 12.5,
    thumbnailUrl: 'https://picsum.photos/seed/sui/600/400'
  },
  {
    id: 'v3',
    blobId: 'blob_55555_def',
    title: 'Walrus Protocol Explained',
    description: 'Understanding blob storage and decentralized aggregation.',
    ownerAddress: '0xWal...rus',
    createdAt: Date.now() - 86400000,
    expiresAt: Date.now() + 86400000 * 60,
    size: 25000000,
    views: 340,
    tipsReceived: 1.0,
    thumbnailUrl: 'https://picsum.photos/seed/blob/600/400'
  }
];

export const calculateStorageCost = (sizeInBytes: number, epochs: number): number => {
  const sizeInMB = sizeInBytes / (1024 * 1024);
  return parseFloat((sizeInMB * STORAGE_COST_PER_MB_PER_EPOCH * epochs).toFixed(4));
};

export const fetchVideos = async (): Promise<VideoMetadata[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([...mockVideos]);
    }, 800);
  });
};

export const fetchVideoById = async (id: string): Promise<VideoMetadata | undefined> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockVideos.find(v => v.id === id));
    }, 500);
  });
};

export const uploadVideoToWalrus = async (
  file: File, 
  metadata: { title: string; description: string; epochs: number }, 
  ownerAddress: string
): Promise<VideoMetadata> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newVideo: VideoMetadata = {
        id: `v_${Date.now()}`,
        blobId: `blob_${Math.random().toString(36).substr(2, 9)}`,
        title: metadata.title,
        description: metadata.description,
        ownerAddress,
        createdAt: Date.now(),
        expiresAt: Date.now() + (metadata.epochs * 86400000), // Assuming 1 epoch ~ 1 day for this demo
        size: file.size,
        views: 0,
        tipsReceived: 0,
        thumbnailUrl: `https://picsum.photos/seed/${Math.random()}/600/400`
      };
      mockVideos = [newVideo, ...mockVideos];
      resolve(newVideo);
    }, MOCK_DELAY);
  });
};

export const extendVideoStorage = async (videoId: string, epochsToAdd: number, amountPaid: number): Promise<VideoMetadata | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const videoIndex = mockVideos.findIndex(v => v.id === videoId);
      if (videoIndex === -1) {
        resolve(null);
        return;
      }
      
      const updatedVideo = { ...mockVideos[videoIndex] };
      updatedVideo.expiresAt += (epochsToAdd * 86400000);
      updatedVideo.tipsReceived += amountPaid;
      
      mockVideos[videoIndex] = updatedVideo;
      resolve(updatedVideo);
    }, 1000);
  });
};