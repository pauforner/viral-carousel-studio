import { OverlayOptions, DEFAULT_OVERLAY_OPTIONS } from './types';

export function applyTextOverlay(
  imageBase64: string,
  text: string,
  options: Partial<OverlayOptions> = {},
  text2: string = '',
  options2: Partial<OverlayOptions> = {}
): Promise<Blob> {
  const opts = { ...DEFAULT_OVERLAY_OPTIONS, ...options };

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d')!;

        ctx.drawImage(img, 0, 0);

        // Draw image color overlay (tint/filter layer)
        if (opts.imageOverlayOpacity > 0) {
          ctx.fillStyle = hexToRgba(opts.imageOverlayColor, opts.imageOverlayOpacity);
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        drawTextLayer(ctx, text, opts, canvas.width, canvas.height);
        if (text2.trim()) {
          const opts2 = { ...DEFAULT_OVERLAY_OPTIONS, ...options2 };
          drawTextLayer(ctx, text2, opts2, canvas.width, canvas.height);
        }

        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Failed to create blob'));
          },
          'image/png',
          1.0
        );
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = imageBase64.startsWith('data:')
      ? imageBase64
      : `data:image/png;base64,${imageBase64}`;
  });
}

function drawTextLayer(
  ctx: CanvasRenderingContext2D,
  text: string,
  opts: OverlayOptions,
  canvasWidth: number,
  canvasHeight: number
): void {
  if (!text.trim()) return;

  ctx.font = `bold ${opts.fontSize}px ${opts.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxWidth = canvasWidth * 0.8;
  const lines = wrapText(ctx, text, maxWidth);
  const lineHeight = opts.fontSize * 1.3;

  const totalTextHeight = lines.length * lineHeight + opts.padding * 2;

  const centerX = canvasWidth / 2;
  let blockY: number;
  if (opts.position === 'top') {
    blockY = canvasHeight * 0.15;
  } else if (opts.position === 'center') {
    blockY = (canvasHeight - totalTextHeight) / 2;
  } else {
    blockY = canvasHeight * 0.82 - totalTextHeight;
  }

  // Draw per-line highlight backgrounds (separate pills with visible gap)
  const gap = opts.fontSize * 0.15;
  const vPad = opts.padding * 0.25;
  if (opts.backgroundOpacity > 0) {
    ctx.fillStyle = hexToRgba(opts.backgroundColor, opts.backgroundOpacity);
    lines.forEach((line, i) => {
      const lineW = ctx.measureText(line).width + opts.padding * 2;
      const lineX = centerX - lineW / 2;
      const lineH = lineHeight - gap;
      const lineY = blockY + opts.padding + lineHeight * i + gap / 2 - vPad;
      ctx.beginPath();
      ctx.roundRect(lineX, lineY, lineW, lineH + vPad * 2, opts.borderRadius);
      ctx.fill();
    });
  }

  ctx.font = `bold ${opts.fontSize}px ${opts.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (opts.strokeWidth > 0) {
    ctx.strokeStyle = opts.strokeColor;
    ctx.lineWidth = opts.strokeWidth;
    ctx.lineJoin = 'round';
    lines.forEach((line, i) => {
      const textY = blockY + opts.padding + lineHeight * (i + 0.5);
      ctx.strokeText(line, centerX, textY);
    });
  }

  ctx.fillStyle = opts.textColor;
  lines.forEach((line, i) => {
    const textY = blockY + opts.padding + lineHeight * (i + 0.5);
    ctx.fillText(line, centerX, textY);
  });
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const segment of text.split('\n')) {
    const words = segment.split(' ');
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    lines.push(currentLine);
  }
  return lines;
}

function hexToRgba(hex: string, opacity: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

export function renderOverlayPreview(
  canvas: HTMLCanvasElement,
  imageBase64: string,
  text: string,
  options: Partial<OverlayOptions> = {},
  text2: string = '',
  options2: Partial<OverlayOptions> = {}
): void {
  const opts = { ...DEFAULT_OVERLAY_OPTIONS, ...options };
  const img = new Image();
  img.onload = () => {
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d')!;

    ctx.drawImage(img, 0, 0);

    if (opts.imageOverlayOpacity > 0) {
      ctx.fillStyle = hexToRgba(opts.imageOverlayColor, opts.imageOverlayOpacity);
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    drawTextLayer(ctx, text, opts, canvas.width, canvas.height);
    if (text2.trim()) {
      const opts2 = { ...DEFAULT_OVERLAY_OPTIONS, ...options2 };
      drawTextLayer(ctx, text2, opts2, canvas.width, canvas.height);
    }
  };
  img.src = imageBase64.startsWith('data:')
    ? imageBase64
    : `data:image/png;base64,${imageBase64}`;
}
