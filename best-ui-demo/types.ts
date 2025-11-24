export interface VideoMetadata {
  id: string;
  blobId: string;
  title: string;
  description: string;
  ownerAddress: string;
  createdAt: number;
  expiresAt: number; // Unix timestamp
  size: number; // in bytes
  views: number;
  tipsReceived: number; // in SUI
  thumbnailUrl?: string; // In real app, this might be another blob ID
}

export interface WalletState {
  connected: boolean;
  address: string | null;
  balance: number; // Mock SUI balance
}

export enum ViewState {
  HOME = 'HOME',
  UPLOAD = 'UPLOAD',
  PLAYER = 'PLAYER',
  PROFILE = 'PROFILE'
}

export interface UploadFormData {
  file: File | null;
  title: string;
  description: string;
  epochs: number;
}