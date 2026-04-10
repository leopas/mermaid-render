/**
 * Rasteriza o SVG já emitido pelo renderer-core (mesma geometria que o PNG Node via Sharp).
 * @param {string} svg
 * @param {{ canvasW: number, canvasH: number }} layout
 * @param {number} [scale]
 * @returns {Promise<Blob>}
 */
export function svgStringToPngBlob(svg, layout, scale = 2) {
  const w = Math.max(1, Math.round(layout.canvasW * scale));
  const h = Math.max(1, Math.round(layout.canvasH * scale));
  return new Promise((resolve, reject) => {
    const img = new Image();
    const blobSvg = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blobSvg);
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas 2D indisponível'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob(
          (b) => {
            URL.revokeObjectURL(url);
            if (b) resolve(b);
            else reject(new Error('Falha ao gerar PNG'));
          },
          'image/png',
          1,
        );
      } catch (e) {
        URL.revokeObjectURL(url);
        reject(e instanceof Error ? e : new Error(String(e)));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível carregar o SVG para rasterizar'));
    };
    img.src = url;
  });
}
