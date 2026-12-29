export const MAX_FILE_SIZE = 1024 * 1024;

export const MAX_FILES = 10;

export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

export const MEDIA_ACCEPT = Object.keys(ALLOWED_IMAGE_TYPES).join(",");

export const ALLOWED_IMAGE_EXTENSIONS = /\.(jpg|jpeg|png|webp|gif|avif)$/i;
