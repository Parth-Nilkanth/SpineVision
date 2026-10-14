import type { SegmentationResponse } from '@/types/api';

/**
 * Creates a synthetic 6-class lumbar spine segmentation mask on a 256x256 canvas.
 * Colors pixels with red channel = class id (1-6).
 * Generates confidence map (0-255) and exact pixel metrics so numbers are 100% consistent.
 */
export async function createMockSegmentationResponse(): Promise<SegmentationResponse> {
  const width = 256;
  const height = 256;
  const totalPixels = width * height;

  // 1. Offscreen canvas for indexed mask
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = width;
  maskCanvas.height = height;
  const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });

  // 2. Offscreen canvas for confidence map
  const confCanvas = document.createElement('canvas');
  confCanvas.width = width;
  confCanvas.height = height;
  const confCtx = confCanvas.getContext('2d', { willReadFrequently: true });

  if (!maskCtx || !confCtx) {
    throw new Error('Canvas context unavailable in browser environment');
  }

  // Clear with 0 (background)
  maskCtx.fillStyle = 'rgba(0, 0, 0, 1)';
  maskCtx.fillRect(0, 0, width, height);

  confCtx.fillStyle = 'rgba(0, 0, 0, 1)';
  confCtx.fillRect(0, 0, width, height);

  // Helper to draw an anatomical region
  function drawRegion(
    classId: number,
    drawFn: (ctx: CanvasRenderingContext2D) => void,
    baseConfidence: number
  ) {
    if (!maskCtx || !confCtx) return;
    // Set R channel to classId, G=0, B=0, A=255
    maskCtx.fillStyle = `rgb(${classId}, 0, 0)`;
    drawFn(maskCtx);

    // Confidence map: confidence in R, G, B
    const confVal = Math.round(baseConfidence * 255);
    confCtx.fillStyle = `rgb(${confVal}, ${confVal}, ${confVal})`;
    drawFn(confCtx);
  }

  // Draw anatomically plausible lumbar spine stack (L1-L5, IVDs, Sacrum, Anterior/Posterior)
  // Vertebrae (id 4)
  const vertebraeY = [40, 74, 110, 148, 186];
  vertebraeY.forEach((y, idx) => {
    // slight lumbar lordosis curve: x shifts slightly
    const x = 115 + Math.sin(idx * 0.6) * 6;
    drawRegion(
      4,
      (ctx) => {
        ctx.beginPath();
        ctx.roundRect(x, y, 42, 22, 3);
        ctx.fill();
      },
      0.92 - idx * 0.02
    );
  });

  // Intervertebral Discs (IVD, id 5) between vertebrae
  const ivdY = [64, 98, 134, 172, 210];
  ivdY.forEach((y, idx) => {
    const x = 117 + Math.sin((idx + 0.5) * 0.6) * 6;
    drawRegion(
      5,
      (ctx) => {
        ctx.beginPath();
        ctx.ellipse(x + 20, y + 4, 18, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      },
      0.88 - idx * 0.03
    );
  });

  // Anterior Longitudinal Structure (id 1) - along anterior (left) edge
  drawRegion(
    1,
    (ctx) => {
      ctx.beginPath();
      ctx.moveTo(112, 38);
      ctx.bezierCurveTo(106, 90, 108, 150, 114, 215);
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgb(1, 0, 0)';
      ctx.stroke();
    },
    0.74
  );

  // Posterior A (id 2) - pedicles / neural arch
  vertebraeY.forEach((y, idx) => {
    const x = 159 + Math.sin(idx * 0.6) * 6;
    drawRegion(
      2,
      (ctx) => {
        ctx.beginPath();
        ctx.roundRect(x, y + 3, 14, 16, 2);
        ctx.fill();
      },
      0.81
    );
  });

  // Posterior B (id 3) - spinous processes
  vertebraeY.forEach((y, idx) => {
    const x = 175 + Math.sin(idx * 0.6) * 6;
    drawRegion(
      3,
      (ctx) => {
        ctx.beginPath();
        ctx.ellipse(x + 8, y + 10, 10, 6, 0.2, 0, Math.PI * 2);
        ctx.fill();
      },
      0.68 // Low confidence example (< 0.70) to showcase low-confidence warning chip!
    );
  });

  // Sacrum (id 6) - wedge shape below L5
  drawRegion(
    6,
    (ctx) => {
      ctx.beginPath();
      ctx.moveTo(116, 218);
      ctx.lineTo(162, 218);
      ctx.lineTo(142, 248);
      ctx.closePath();
      ctx.fill();
    },
    0.85
  );

  // Read actual pixels to compute accurate pixel metrics
  const maskImgData = maskCtx.getImageData(0, 0, width, height).data;
  const confImgData = confCtx.getImageData(0, 0, width, height).data;

  const classCounts = new Map<number, { count: number; totalConf: number }>();
  for (let c = 1; c <= 6; c++) {
    classCounts.set(c, { count: 0, totalConf: 0 });
  }

  for (let i = 0; i < maskImgData.length; i += 4) {
    const classId = maskImgData[i];
    if (classId >= 1 && classId <= 6) {
      const entry = classCounts.get(classId)!;
      entry.count += 1;
      entry.totalConf += confImgData[i] / 255;
    }
  }

  const classNames: Record<number, string> = {
    1: 'anterior',
    2: 'posteriorA',
    3: 'posteriorB',
    4: 'vertebrae',
    5: 'ivd',
    6: 'sacrum',
  };

  const classes = [];
  for (let id = 1; id <= 6; id++) {
    const stats = classCounts.get(id)!;
    if (stats.count > 0) {
      classes.push({
        id,
        name: classNames[id],
        area_px: stats.count,
        area_pct: parseFloat(((stats.count / totalPixels) * 100).toFixed(2)),
        mean_confidence: parseFloat((stats.totalConf / stats.count).toFixed(2)),
      });
    }
  }

  const maskBase64 = maskCanvas.toDataURL('image/png');
  const confBase64 = confCanvas.toDataURL('image/png');

  return {
    model_version: 'unet-res18-lss-v1.0.4',
    inference_ms: 1820,
    image_size: [width, height],
    mask_png_base64: maskBase64,
    confidence_png_base64: confBase64,
    classes,
  };
}
