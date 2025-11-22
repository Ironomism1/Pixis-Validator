import React, { useEffect, useRef } from 'react';

interface PreviewCanvasProps {
  imageSrc: string;
  heatmapSrc?: string; // URL to heatmap image (blob or remote)
  alpha: number;
  mode: 'overlay' | 'side-by-side' | 'original' | 'heatmap';
}

export const PreviewCanvas: React.FC<PreviewCanvasProps> = ({ imageSrc, heatmapSrc, alpha, mode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.src = imageSrc;

      img.onload = () => {
        // Set canvas dimensions based on mode
        const isSideBySide = mode === 'side-by-side';
        
        canvas.width = isSideBySide ? img.width * 2 : img.width;
        canvas.height = img.height;

        // Clear
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw logic based on mode
        if (mode === 'original') {
          ctx.drawImage(img, 0, 0);
        } else if (mode === 'side-by-side') {
          // Left: Original
          ctx.drawImage(img, 0, 0);
          // Right: Heatmap/Overlay
          ctx.drawImage(img, img.width, 0);
        } else if (mode === 'heatmap') {
          // For heatmap-only mode, keep the canvas ready
          ctx.drawImage(img, 0, 0);
        } else {
          // Overlay mode
          ctx.drawImage(img, 0, 0);
        }

        // Draw Heatmap if available
        if (heatmapSrc && mode !== 'original') {
          const hm = new Image();
          hm.crossOrigin = "Anonymous";
          hm.src = heatmapSrc;
          
          hm.onload = () => {
            if (mode === 'side-by-side') {
              // Draw on right side
              ctx.globalAlpha = 1.0;
              ctx.drawImage(hm, img.width, 0, img.width, img.height);
            } else if (mode === 'heatmap') {
              // Replace with heatmap only
              ctx.globalAlpha = 1.0;
              ctx.drawImage(hm, 0, 0, img.width, img.height);
            } else if (mode === 'overlay') {
              // Blend heatmap over original
              ctx.globalAlpha = alpha;
              ctx.drawImage(hm, 0, 0, img.width, img.height);
            }
            
            ctx.globalAlpha = 1.0; // Reset
          };

          hm.onerror = () => {
            console.error("Failed to load heatmap image");
          };
        }
      };

      img.onerror = () => {
        console.error("Failed to load original image");
      };
    };

    render();
  }, [imageSrc, heatmapSrc, alpha, mode]);

  return (
    <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-900 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
      <canvas 
        ref={canvasRef} 
        className="max-w-full max-h-[600px] object-contain"
      />
    </div>
  );
};