/**
 * AUDIO ANALYSIS UTILITY
 * 
 * This module contains the heuristic algorithm for respiratory distress detection
 * based on audio spike analysis (cough detection).
 * 
 * Algorithm: Audio Spike Detection
 * - Uses Web Audio API to analyze microphone input in real-time
 * - Detects sudden amplitude spikes indicating coughs
 * - Counts spikes above -10dB threshold
 * - Rule: > 2 spikes within 5 seconds = High Risk
 */

export interface AudioSpike {
  timestamp: number;
  amplitude: number;
}

export interface AudioAnalysisResult {
  peakAmplitude: number;
  coughCount: number;
  risk: 'low' | 'medium' | 'high';
  spikes: AudioSpike[];
}

export class AudioAnalyzer {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private microphone: MediaStreamAudioSourceNode | null = null;
  private dataArray: Uint8Array | null = null;
  private spikes: AudioSpike[] = [];
  private isAnalyzing = false;
  private animationFrameId: number | null = null;
  
  // Spike detection parameters
  private readonly SPIKE_THRESHOLD = 200; // 0-255 scale (corresponds to ~-10dB)
  private readonly SPIKE_COOLDOWN = 500; // ms between detected spikes
  private readonly ANALYSIS_WINDOW = 5000; // 5 seconds
  private lastSpikeTime = 0;
  
  async initialize(stream: MediaStream): Promise<void> {
    // Create audio context
    this.audioContext = new AudioContext();
    
    // Create analyser node
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.3;
    
    // Connect microphone to analyser
    this.microphone = this.audioContext.createMediaStreamSource(stream);
    this.microphone.connect(this.analyser);
    
    // Create data array for frequency data
    const bufferLength = this.analyser.frequencyBinCount;
    this.dataArray = new Uint8Array(bufferLength);

    // Ensure audio context is running (required on some browsers)
    try {
      await this.audioContext.resume();
    } catch {}
  }
  
  startAnalysis(
    onUpdate: (amplitude: number, frequencyData: Uint8Array) => void,
    onSpikeDetected: (spike: AudioSpike) => void
  ): void {
    if (!this.analyser || !this.dataArray) {
      throw new Error('AudioAnalyzer not initialized');
    }
    
    this.isAnalyzing = true;
    this.spikes = [];
    
    const analyze = () => {
      if (!this.isAnalyzing || !this.analyser || !this.dataArray) return;
      
      // Get frequency data
      this.analyser.getByteFrequencyData(this.dataArray as any);
      
      // Calculate current amplitude (volume)
      let sum = 0;
      for (let i = 0; i < this.dataArray.length; i++) {
        sum += this.dataArray[i];
      }
      const amplitude = sum / this.dataArray.length;
      
      // Detect spikes (potential coughs)
      const now = Date.now();
      if (
        amplitude > this.SPIKE_THRESHOLD &&
        now - this.lastSpikeTime > this.SPIKE_COOLDOWN
      ) {
        const spike: AudioSpike = {
          timestamp: now,
          amplitude,
        };
        
        this.spikes.push(spike);
        this.lastSpikeTime = now;
        onSpikeDetected(spike);
        
        // Clean up old spikes outside analysis window
        const cutoffTime = now - this.ANALYSIS_WINDOW;
        this.spikes = this.spikes.filter(s => s.timestamp > cutoffTime);
      }
      
      // Call update callback with current data
      onUpdate(amplitude, new Uint8Array(this.dataArray));
      
      // Continue analysis
      this.animationFrameId = requestAnimationFrame(analyze);
    };
    
    analyze();
  }
  
  stopAnalysis(): AudioAnalysisResult {
    this.isAnalyzing = false;
    
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    
    // Calculate results
    const now = Date.now();
    const cutoffTime = now - this.ANALYSIS_WINDOW;
    const recentSpikes = this.spikes.filter(s => s.timestamp > cutoffTime);
    
    const peakAmplitude = recentSpikes.length > 0
      ? Math.max(...recentSpikes.map(s => s.amplitude))
      : 0;
    
    const coughCount = recentSpikes.length;
    
    // Determine risk level
    // Rule: If peak > threshold (200/255 ~ -10dB) AND count > 2, HIGH RISK
    let risk: 'low' | 'medium' | 'high';
    if (coughCount > 2 && peakAmplitude > this.SPIKE_THRESHOLD) {
      risk = 'high';
    } else if (coughCount > 1 || peakAmplitude > this.SPIKE_THRESHOLD) {
      risk = 'medium';
    } else {
      risk = 'low';
    }
    
    return {
      peakAmplitude: Math.round(peakAmplitude),
      coughCount,
      risk,
      spikes: recentSpikes,
    };
  }
  
  cleanup(): void {
    this.isAnalyzing = false;
    
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    
    if (this.microphone) {
      this.microphone.disconnect();
    }
    
    if (this.audioContext) {
      this.audioContext.close();
    }
  }
  
  getCurrentSpikes(): AudioSpike[] {
    const now = Date.now();
    const cutoffTime = now - this.ANALYSIS_WINDOW;
    return this.spikes.filter(s => s.timestamp > cutoffTime);
  }
}

/**
 * Convert amplitude (0-255) to approximate dB
 */
export function amplitudeToDb(amplitude: number): number {
  if (amplitude === 0) return -Infinity;
  // Normalize to 0-1 range and convert to dB
  const normalized = amplitude / 255;
  return 20 * Math.log10(normalized);
}
