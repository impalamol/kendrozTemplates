// Product.image (and upload JSON) can list videos next to pictures, e.g.
// ".../Galaxy S25.jpg,.../Galaxy S25_video1.mp4". The file extension tells them apart.
export const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov', '.m4v', '.ogv'];

export function isVideoUrl(url: string | null | undefined): boolean {
  const path = String(url || '').split(/[?#]/)[0].toLowerCase();
  return VIDEO_EXTENSIONS.some(ext => path.endsWith(ext));
}
