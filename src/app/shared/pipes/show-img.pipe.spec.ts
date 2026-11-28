import { ShowImgPipe } from './show-img.pipe';
import { ShowMultiImgPipe } from './show-imgMulti.pipe';
import { isVideoUrl } from './media-type';

const IMG = 'https://api-base.wazl.in/ImportFiles/ImageDocument/Samsung Galaxy S25_Samsung_Galaxy_S25.jpg';
const VIDEO = 'https://api-base.wazl.in/ImportFiles/ImageDocument/Samsung Galaxy S25_video1.mp4';

describe('product media (pictures and videos in Product.image)', () => {
  it('tells videos from pictures by extension, ignoring case and query strings', () => {
    expect(isVideoUrl(VIDEO)).toBe(true);
    expect(isVideoUrl('https://x/a.MOV?v=2')).toBe(true);
    expect(isVideoUrl('https://x/clip.webm#t=0.5')).toBe(true);
    expect(isVideoUrl(IMG)).toBe(false);
    expect(isVideoUrl('')).toBe(false);
    expect(isVideoUrl(undefined)).toBe(false);
  });

  it('showImg (cards, cart, wishlist) skips videos and returns the first picture', () => {
    const pipe = new ShowImgPipe();
    expect(pipe.transform(`${IMG},${VIDEO}`)).toBe(IMG);
    expect(pipe.transform(`${VIDEO},${IMG}`)).toBe(IMG);
    expect(pipe.transform(`${VIDEO},${IMG},https://x/b.png`, 1)).toBe('https://x/b.png');
    expect(pipe.transform(VIDEO)).toBe('');
  });

  it('showImg skips videos in upload JSON too', () => {
    const pipe = new ShowImgPipe();
    const json = JSON.stringify([{ filePath: 'Product/clip.mp4' }, { filePath: 'Product/front.jpg' }]);
    expect(pipe.transform(json)).toMatch(/ImportFiles\/Product\/front\.jpg$/);
    expect(pipe.transform(JSON.stringify([{ filePath: 'Product/clip.mp4' }]))).toBe('');
  });

  it('showMultiImg (product page gallery) keeps videos, in order', () => {
    expect(new ShowMultiImgPipe().transform(`${IMG},${VIDEO}`)).toEqual([IMG, VIDEO]);
  });
});
