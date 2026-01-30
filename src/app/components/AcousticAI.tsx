import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, Square, Play, AlertCircle, ArrowLeft } from 'lucide-react';
import { useTriage } from '@/app/contexts/TriageContext';
import { AudioAnalyzer, amplitudeToDb, AudioSpike } from '@/app/utils/audioAnalysis';

export function AcousticAI() {
  const { setStage, updateAcousticResults } = useTriage();
  const navigate = useNavigate();
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [amplitude, setAmplitude] = useState(0);
  const [frequencyData, setFrequencyData] = useState<Uint8Array>(new Uint8Array(0));
  const [spikes, setSpikes] = useState<AudioSpike[]>([]);
  const [recordingTime, setRecordingTime] = useState(0);
  const analyzerRef = useRef<AudioAnalyzer | null>(null);
  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      // Cleanup
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (analyzerRef.current) {
        analyzerRef.current.cleanup();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [stream]);

  const startRecording = async () => {
    try {
      setError(null);

      // Request microphone access
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: false,
        },
      });

      setStream(mediaStream);

      // Initialize audio analyzer
      const analyzer = new AudioAnalyzer();
      await analyzer.initialize(mediaStream);
      analyzerRef.current = analyzer;

      // Start analysis
      analyzer.startAnalysis(
        (amp, freqData) => {
          setAmplitude(amp);
          setFrequencyData(freqData);
        },
        (spike) => {
          setSpikes(prev => [...prev, spike]);
        }
      );

      setIsRecording(true);
      setRecordingTime(0);
      setSpikes([]);

      // Start timer
      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Microphone access error:', err);
      setError('Unable to access microphone. Please grant microphone permissions and try again.');
    }
  };

  const stopRecording = () => {
    if (!analyzerRef.current) return;

    // Stop analysis and get results
    const results = analyzerRef.current.stopAnalysis();

    // Update results in context
    updateAcousticResults({
      peakAmplitude: results.peakAmplitude,
      coughCount: results.coughCount,
      risk: results.risk,
    });

    // Cleanup
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    analyzerRef.current.cleanup();

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    setIsRecording(false);

    // Navigate to next stage
    setTimeout(() => {
      setStage('clinical');
    }, 1000);
  };

  const analyzeUploadedAudio = async (file: File) => {
    try {
      setError(null);
      const arrayBuffer = await file.arrayBuffer();
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
      // Use first channel
      const channelData = audioBuffer.getChannelData(0);
      // Compute amplitude envelope and spikes
      const windowSize = 1024;
      let peak = 0;
      let coughCount = 0;
      let lastSpikeIndex = -windowSize;
      for (let i = 0; i < channelData.length; i += windowSize) {
        let sum = 0;
        for (let j = 0; j < windowSize && i + j < channelData.length; j++) {
          sum += Math.abs(channelData[i + j]);
        }
        const avg = sum / windowSize; // 0..1
        const amp255 = Math.min(255, Math.round(avg * 255 * 8)); // scale up
        peak = Math.max(peak, amp255);
        if (amp255 > 200 && i - lastSpikeIndex > windowSize * 4) {
          coughCount += 1;
          lastSpikeIndex = i;
        }
      }
      let risk: 'low' | 'medium' | 'high';
      if (coughCount > 2 && peak > 200) risk = 'high';
      else if (coughCount > 1 || peak > 200) risk = 'medium';
      else risk = 'low';
      updateAcousticResults({
        peakAmplitude: peak,
        coughCount,
        risk,
      });
      // Proceed to clinical rules
      setTimeout(() => {
        setStage('clinical');
      }, 800);
    } catch (e) {
      setError('Failed to analyze audio file.');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Modern Header */}
      <div className="bg-white border-b border-[#F5F5F5]">
        <div className="px-5 pt-14 pb-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => {
                if (stream) {
                  stream.getTracks().forEach(track => track.stop());
                }
                if (analyzerRef.current) {
                  analyzerRef.current.cleanup();
                }
                setStage('vision');
                navigate('/vision-ai');
              }}
              className="p-2 hover:bg-gray-50 rounded-full transition-colors -ml-2"
            >
              <ArrowLeft className="w-6 h-6 text-[#101623]" />
            </button>
            <h1 className="text-[20px] font-semibold text-[#101623]">Acoustic AI Analysis</h1>
            <div className="w-10" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-6">
        {/* Instructions Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#E8F3F1] rounded-[16px] p-4 mb-6"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-[#199A8E] rounded-full flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-[14px] font-semibold text-[#101623] mb-2">How it works</h3>
              <ul className="text-[12px] text-[#3B4453] space-y-1.5">
                <li className="flex items-start">
                  <span className="text-[#199A8E] mr-2">•</span>
                  <span>Click "Start Recording" to begin</span>
                </li>
                <li className="flex items-start">
                  <span className="text-[#199A8E] mr-2">•</span>
                  <span>Cough naturally if experiencing symptoms</span>
                </li>
                <li className="flex items-start">
                  <span className="text-[#199A8E] mr-2">•</span>
                  <span>Record for at least 5 seconds</span>
                </li>
                <li className="flex items-start">
                  <span className="text-[#199A8E] mr-2">•</span>
                  <span>AI detects cough events automatically</span>
                </li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Audio Visualizer */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#F8F8F8] rounded-[20px] overflow-hidden shadow-[0px_17px_70px_-11px_rgba(0,0,0,0.1)] mb-6"
        >
          <div className="aspect-[4/3] bg-gradient-to-br from-[#199A8E] to-[#0D7C72] relative p-6">
            <AnimatePresence mode="wait">
              {!isRecording ? (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="text-center">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4"
                    >
                      <Mic className="w-12 h-12 text-white" />
                    </motion.div>
                    <p className="text-white text-lg font-medium">Ready to analyze audio</p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="recording"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col"
                >
                  {/* Timer and Status */}
                  <div className="flex justify-between items-start mb-6">
                    <div className="bg-red-500 text-white px-4 py-2 rounded-full flex items-center gap-2">
                      <motion.div
                        animate={{ opacity: [1, 0.5, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="w-2 h-2 bg-white rounded-full"
                      />
                      <span className="font-medium text-sm">REC</span>
                    </div>
                    <div className="text-white text-2xl font-mono">
                      {formatTime(recordingTime)}
                    </div>
                  </div>

                  {/* Frequency Bars Visualizer */}
                  <div className="flex-1 flex items-end justify-center gap-1">
                    {Array.from({ length: 64 }).map((_, i) => {
                      const dataIndex = Math.floor((i / 64) * frequencyData.length);
                      const value = frequencyData[dataIndex] || 0;
                      const height = (value / 255) * 100;

                      return (
                        <motion.div
                          key={i}
                          animate={{ height: `${height}%` }}
                          transition={{ duration: 0.1 }}
                          className="w-1 bg-white/80 rounded-t"
                          style={{ minHeight: '2%' }}
                        />
                      );
                    })}
                  </div>

                  {/* Amplitude Meter */}
                  <div className="mt-6">
                    <div className="flex justify-between text-white text-sm mb-2">
                      <span>Volume</span>
                      <span>{amplitudeToDb(amplitude).toFixed(1)} dB</span>
                    </div>
                    <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                      <motion.div
                        animate={{ width: `${(amplitude / 255) * 100}%` }}
                        transition={{ duration: 0.1 }}
                        className="h-full bg-white"
                      />
                    </div>
                  </div>

                  {/* Spike Counter */}
                  <div className="mt-4 bg-white/10 rounded-2xl p-4">
                    <div className="flex justify-between items-center">
                      <span className="text-white font-medium">Cough Events:</span>
                      <motion.span
                        key={spikes.length}
                        initial={{ scale: 1.5 }}
                        animate={{ scale: 1 }}
                        className="text-3xl font-bold text-white"
                      >
                        {spikes.length}
                      </motion.span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="p-6 bg-white">
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-800 text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3 justify-center">
              {!isRecording ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={startRecording}
                  className="flex-1 max-w-xs px-8 py-4 bg-[#199A8E] text-white rounded-full font-semibold shadow-lg hover:bg-[#178f83] transition-colors flex items-center justify-center gap-2"
                >
                  <Play className="w-5 h-5" />
                  Start Recording
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={stopRecording}
                  className="flex-1 max-w-xs px-8 py-4 bg-red-500 text-white rounded-full font-semibold shadow-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Square className="w-5 h-5" />
                  Stop & Analyze
                </motion.button>
              )}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 max-w-xs px-8 py-4 bg-[#F8F8F8] text-[#101623] rounded-full font-semibold hover:bg-[#EFEFEF] transition-colors"
              >
                Upload Recording
              </motion.button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) analyzeUploadedAudio(file);
                }}
              />
            </div>
          </div>
        </motion.div>

        {/* Technical Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center"
        >
          <p className="text-[11px] text-[#A1A8B0]">
            🎵 Algorithm: Audio Spike Detection (Peak &gt; -10dB, Count &gt; 2 = High Risk)
          </p>
        </motion.div>
      </div>
    </div>
  );
}
