export interface CompressedImageResult {
  base64: string;
  mimeType: string;
  previewDataUrl: string;
  sizeKB: number;
  width: number;
  height: number;
}

/**
 * Resize and compress any user image on-device via Canvas so Gemini Vision
 * runs fast on 4G and uses minimal tokens (~60-100KB JPEG max 800px).
 */
export function compressImageToBase64(
  file: File,
  maxDimension = 800,
  quality = 0.75,
): Promise<CompressedImageResult> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Vui lòng chọn đúng tệp hình ảnh (JPG, PNG, WebP, HEIC...).'));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh (Canvas).'));
          return;
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const previewDataUrl = canvas.toDataURL('image/jpeg', quality);
        const commaIndex = previewDataUrl.indexOf(',');
        const base64 = commaIndex >= 0 ? previewDataUrl.slice(commaIndex + 1) : previewDataUrl;
        const sizeKB = Math.max(1, Math.round((base64.length * 3) / 4 / 1024));

        URL.revokeObjectURL(objectUrl);
        resolve({
          base64,
          mimeType: 'image/jpeg',
          previewDataUrl,
          sizeKB,
          width: canvas.width,
          height: canvas.height,
        });
      } catch {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Không thể nén hình ảnh này. Hãy thử chọn một ảnh khác nhé!'));
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Không thể đọc hình ảnh này (định dạng ảnh chưa được trình duyệt hỗ trợ).'));
    };

    img.src = objectUrl;
  });
}
