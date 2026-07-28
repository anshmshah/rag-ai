import { create } from 'zustand';

interface UploadState {
  isUploading: boolean;
  progress: number;
  setUploading: (val: boolean) => void;
  setProgress: (val: number) => void;
}

export const useUploadStore = create<UploadState>((set) => ({
  isUploading: false,
  progress: 0,
  setUploading: (val) => set({ isUploading: val }),
  setProgress: (val) => set({ progress: val })
}));
