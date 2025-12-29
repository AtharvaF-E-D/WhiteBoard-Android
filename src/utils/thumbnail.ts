export const generateThumbnail = (canvas: HTMLCanvasElement): string => {
  // Check if canvas has valid dimensions
  if (!canvas || canvas.width === 0 || canvas.height === 0) {
    console.warn("Canvas has zero dimensions or is not available, creating fallback thumbnail");
    
    // Create a fallback thumbnail
    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = 300;
    fallbackCanvas.height = 200;
    const ctx = fallbackCanvas.getContext('2d');
    
    if (ctx) {
      // Draw a background
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(0, 0, 300, 200);
      
      // Draw a border
      ctx.strokeStyle = '#cccccc';
      ctx.lineWidth = 2;
      ctx.strokeRect(5, 5, 290, 190);
      
      // Draw text
      ctx.fillStyle = '#666666';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Whiteboard Preview', 150, 100);
      
      ctx.font = '12px Arial';
      ctx.fillText('Content will appear here', 150, 125);
    }
    
    return fallbackCanvas.toDataURL('image/png');
  }
  
  // Create a smaller canvas for thumbnail
  const thumbnailCanvas = document.createElement('canvas');
  const ctx = thumbnailCanvas.getContext('2d');
  
  if (!ctx) {
    return '';
  }
  
  // Set thumbnail dimensions
  const maxWidth = 300;
  const maxHeight = 200;
  
  // Calculate aspect ratio
  const aspectRatio = canvas.width / canvas.height;
  let width = maxWidth;
  let height = maxWidth / aspectRatio;
  
  if (height > maxHeight) {
    height = maxHeight;
    width = maxHeight * aspectRatio;
  }
  
  thumbnailCanvas.width = width;
  thumbnailCanvas.height = height;
  
  // Draw the scaled down version
  ctx.drawImage(canvas, 0, 0, width, height);
  return thumbnailCanvas.toDataURL('image/png');
};