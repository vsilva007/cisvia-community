export class ProfilePhotoUtils {
  static resize(file: File): Promise<string> {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      return Promise.reject(new Error('INVALID_PROFILE_PHOTO'));
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('INVALID_PROFILE_PHOTO'));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error('INVALID_PROFILE_PHOTO'));
        image.onload = () => {
          const size = Math.min(image.width, image.height);
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 384;
          canvas.getContext('2d').drawImage(image, (image.width - size) / 2, (image.height - size) / 2, size, size, 0, 0, 384, 384);
          resolve(canvas.toDataURL('image/jpeg', .82));
        };
        image.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    });
  }
}
