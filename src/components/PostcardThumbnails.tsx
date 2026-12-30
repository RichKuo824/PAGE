import {useEffect, useRef} from 'react';
import {
  POSTCARD_HEIGHT,
  POSTCARD_WIDTH,
  type BackgroundId,
  type StickerId,
} from '../data/postcardData';
import {drawPostcardBackground} from '../utils/postcardBackgrounds';
import {drawStickerArtwork} from '../utils/postcardStickers';

export function BackgroundThumb({backgroundId}: {backgroundId: BackgroundId}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(canvas.width / POSTCARD_WIDTH, canvas.height / POSTCARD_HEIGHT);
    drawPostcardBackground(ctx, backgroundId);
    ctx.restore();
  }, [backgroundId]);

  return (
    <canvas
      ref={ref}
      width={150}
      height={100}
      aria-hidden="true"
      className="block aspect-[3/2] w-full"
    />
  );
}

export function StickerThumb({stickerId}: {stickerId: StickerId}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(0.42, 0.42);
    drawStickerArtwork(ctx, stickerId);
    ctx.restore();
  }, [stickerId]);

  return (
    <canvas
      ref={ref}
      width={68}
      height={68}
      aria-hidden="true"
      className="mx-auto block h-10 w-10"
    />
  );
}
