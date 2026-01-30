/**
 * IMAGE ANALYSIS UTILITY
 * 
 * This module contains the heuristic algorithm for anemia screening
 * based on conjunctival pallor detection.
 * 
 * Algorithm: Redness Index Calculation
 * - Analyzes the center 20% of pixels in the captured image
 * - Calculates Red channel intensity vs. Green/Blue channels
 * - Formula: Red / (Green + Blue)
 * - Threshold: < 0.6 indicates pale conjunctiva (potential anemia)
 */

export interface ImageAnalysisResult {
  rednessIndex: number;
  hemoglobinConfidence: number;
  risk: 'low' | 'medium' | 'high';
  pixelsAnalyzed: number;
}

export function calculateRednessIndex(imageData: ImageData): ImageAnalysisResult {
  const { data, width, height } = imageData;
  
  // Calculate the center 20% region for analysis
  const centerX = Math.floor(width / 2);
  const centerY = Math.floor(height / 2);
  const regionWidth = Math.floor(width * 0.2);
  const regionHeight = Math.floor(height * 0.2);
  
  const startX = centerX - Math.floor(regionWidth / 2);
  const startY = centerY - Math.floor(regionHeight / 2);
  const endX = startX + regionWidth;
  const endY = startY + regionHeight;
  
  let totalRed = 0;
  let totalGreen = 0;
  let totalBlue = 0;
  let pixelCount = 0;
  
  // Scan the center region
  for (let y = startY; y < endY && y < height; y++) {
    for (let x = startX; x < endX && x < width; x++) {
      const index = (y * width + x) * 4;
      
      const r = data[index];
      const g = data[index + 1];
      const b = data[index + 2];
      
      // Skip very dark or very bright pixels (likely shadows or highlights)
      const brightness = (r + g + b) / 3;
      if (brightness < 30 || brightness > 225) continue;
      
      totalRed += r;
      totalGreen += g;
      totalBlue += b;
      pixelCount++;
    }
  }
  
  // Calculate average values
  const avgRed = totalRed / pixelCount;
  const avgGreen = totalGreen / pixelCount;
  const avgBlue = totalBlue / pixelCount;
  
  // Calculate Redness Index: Red / (Green + Blue)
  // Healthy conjunctiva should have more red tones
  // Pale conjunctiva will have lower red relative to other channels
  const rednessIndex = avgRed / (avgGreen + avgBlue);
  
  // Calculate hemoglobin confidence score (0-100%)
  // Based on the redness index mapped to expected range
  // Normal range: 0.7-1.2, Anemic range: 0.4-0.6
  let hemoglobinConfidence: number;
  if (rednessIndex >= 0.7) {
    hemoglobinConfidence = 85 + (Math.min(rednessIndex - 0.7, 0.5) * 30);
  } else if (rednessIndex >= 0.6) {
    hemoglobinConfidence = 60 + ((rednessIndex - 0.6) / 0.1) * 25;
  } else if (rednessIndex >= 0.5) {
    hemoglobinConfidence = 35 + ((rednessIndex - 0.5) / 0.1) * 25;
  } else {
    hemoglobinConfidence = Math.max(10, rednessIndex * 70);
  }
  
  // Determine risk level based on redness index
  let risk: 'low' | 'medium' | 'high';
  if (rednessIndex < 0.6) {
    risk = 'high'; // Pale - High risk of anemia
  } else if (rednessIndex < 0.7) {
    risk = 'medium'; // Borderline - Monitor
  } else {
    risk = 'low'; // Healthy - Low risk
  }
  
  return {
    rednessIndex: Math.round(rednessIndex * 100) / 100,
    hemoglobinConfidence: Math.round(hemoglobinConfidence),
    risk,
    pixelsAnalyzed: pixelCount,
  };
}

/**
 * Captures image from video stream and returns ImageData
 */
export function captureImageFromVideo(video: HTMLVideoElement): {
  imageData: ImageData;
  dataUrl: string;
} {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }
  
  // Draw the current video frame to canvas
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  
  // Get image data for analysis
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  
  // Get data URL for display
  const dataUrl = canvas.toDataURL('image/jpeg');
  
  return { imageData, dataUrl };
}
