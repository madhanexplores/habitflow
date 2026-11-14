import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';

/**
 * Uploads an idea logo or attachment.
 * Attempts to upload to Firebase Storage under `users/${userId}/ideas/${fileName}`.
 * If Firebase Storage is unreachable, offline, or returns a permission error,
 * falls back to an optimized WebP/JPEG data URL so user uploads never fail.
 */
export async function uploadIdeaLogo(
  userId: string,
  file: File,
  ideaId?: string
): Promise<string> {
  const safeId = ideaId || `idea_${Date.now()}`;
  const extension = file.name.split('.').pop() || 'png';
  const fileName = `${safeId}_logo_${Date.now()}.${extension}`;
  const storagePath = `users/${userId}/ideas/${fileName}`;

  try {
    const storageRef = ref(storage, storagePath);
    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type || 'image/png',
    });
    const downloadUrl = await getDownloadURL(snapshot.ref);
    return downloadUrl;
  } catch (error) {
    console.warn('Firebase Storage upload failed or unavailable, falling back to data URL:', error);
    return await readFileAsOptimizedDataUrl(file);
  }
}

/**
 * Fallback compressor: converts image file into an optimized compressed data URL
 */
function readFileAsOptimizedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (!result) {
        resolve('');
        return;
      }

      // If file is already small (< 100KB), return as is
      if (file.size < 100 * 1024) {
        resolve(result);
        return;
      }

      // Compress via canvas if larger
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 512;
        const MAX_HEIGHT = 512;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.85);
        resolve(compressed);
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}
