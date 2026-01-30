import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Loader2, Eye, CheckCircle, ArrowLeft } from 'lucide-react';
import * as tf from '@tensorflow/tfjs';
import { useTriage } from '@/app/contexts/TriageContext';
import { calculateRednessIndex, captureImageFromVideo } from '@/app/utils/imageAnalysis';

export function VisionAI() {
  const { setStage, updateVisionResults } = useTriage();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const initTF = async () => {
      try {
        await tf.ready();
        console.log('TensorFlow.js backend initialized:', tf.getBackend());
      } catch (err) {
        console.error('Failed to initialize TensorFlow.js:', err);
      }
    };
    initTF();

    const checkAndInit = async () => {
      try {
        if (!isSecureContext) {
          setIsLoading(false);
          setError('Browser requires a secure context for camera. Use localhost or HTTPS.');
          return;
        }
        const permissions = (navigator as any).permissions;
        if (permissions && typeof permissions.query === 'function') {
          try {
            const status = await permissions.query({ name: 'camera' as any });
            if (status.state === 'denied') {
              setIsLoading(false);
              setError('Camera is blocked for this site. Allow access and try again.');
            } else {
              initializeCamera();
            }
          } catch {
            initializeCamera();
          }
        } else {
          initializeCamera();
        }
      } catch {
        initializeCamera();
      }
    };
    checkAndInit();
    return () => {
      // Cleanup: stop all tracks when component unmounts
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const initializeCamera = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Request camera access with optimal settings
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user', // Front camera
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      streamRef.current = mediaStream;

      // Attach stream to video element
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        try {
          await videoRef.current.play();
        } catch {}
      }

      setIsLoading(false);
    } catch (err: any) {
      console.error('Camera access error:', err);
      if (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
        setError('Camera access denied. Click the lock icon in the address bar and allow Camera for this site, then press Try Again.');
      } else {
        setError('Unable to access camera. Please grant camera permissions and try again.');
      }
      setIsLoading(false);
    }
  };

  const handleCapture = async () => {
    if (!videoRef.current) return;

    try {
      setIsAnalyzing(true);

      // Ensure video has loaded frames before capturing
      if (videoRef.current.readyState < 2) {
        await new Promise<void>((resolve) => {
          const handler = () => resolve();
          videoRef.current?.addEventListener('loadeddata', handler, { once: true });
        });
      }
      // Attempt to play in case it was paused by policy
      try {
        await videoRef.current.play();
      } catch {}

      // Capture image from video stream
      const { imageData, dataUrl } = captureImageFromVideo(videoRef.current);
      setCapturedImage(dataUrl);

      // Simulate processing delay for better UX
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Perform redness index analysis
      const analysis = calculateRednessIndex(imageData);

      // Update results in context
      updateVisionResults({
        rednessIndex: analysis.rednessIndex,
        hemoglobinConfidence: analysis.hemoglobinConfidence,
        risk: analysis.risk,
        capturedImage: dataUrl,
      });

      setIsAnalyzing(false);
      setAnalysisComplete(true);

      // Auto-navigate to next stage
      setTimeout(() => {
        setStage('acoustic');
      }, 2000);
    } catch (err) {
      console.error('Capture error:', err);
      setError('Failed to analyze image. Please try again.');
      setIsAnalyzing(false);
    }
  };

  const handleUploadImage = async (file: File) => {
    try {
      setError(null);
      setIsAnalyzing(true);
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = reader.result as string;
        // Create image element to draw to canvas
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            setError('Canvas not supported.');
            setIsAnalyzing(false);
            return;
          }
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const analysis = calculateRednessIndex(imageData);
          setCapturedImage(dataUrl);
          updateVisionResults({
            rednessIndex: analysis.rednessIndex,
            hemoglobinConfidence: analysis.hemoglobinConfidence,
            risk: analysis.risk,
            capturedImage: dataUrl,
          });
          setIsAnalyzing(false);
          setAnalysisComplete(true);
          setTimeout(() => {
            setStage('acoustic');
            navigate('/acoustic-ai');
          }, 1500);
        };
        img.onerror = () => {
          setError('Invalid image file.');
          setIsAnalyzing(false);
        };
        img.src = dataUrl;
      };
      reader.onerror = () => {
        setError('Failed to read image file.');
        setIsAnalyzing(false);
      };
      reader.readAsDataURL(file);
    } catch (e) {
      setError('Failed to process image file.');
      setIsAnalyzing(false);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setAnalysisComplete(false);
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Modern Header */}
      <div className="bg-white border-b border-[#F5F5F5]">
        <div className="px-5 pt-14 pb-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => {
                if (streamRef.current) {
                  streamRef.current.getTracks().forEach(track => track.stop());
                }
                setStage('dashboard');
                navigate('/checkup');
              }}
              className="p-2 hover:bg-gray-50 rounded-full transition-colors -ml-2"
            >
              <ArrowLeft className="w-6 h-6 text-[#101623]" />
            </button>
            <h1 className="text-[20px] font-semibold text-[#101623]">Vision AI Screening</h1>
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
              <Eye className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-[14px] font-semibold text-[#101623] mb-2">How it works</h3>
              <ul className="text-[12px] text-[#3B4453] space-y-1.5">
                <li className="flex items-start">
                  <span className="text-[#199A8E] mr-2">•</span>
                  <span>Gently pull down your lower eyelid</span>
                </li>
                <li className="flex items-start">
                  <span className="text-[#199A8E] mr-2">•</span>
                  <span>Position camera to capture inner eyelid</span>
                </li>
                <li className="flex items-start">
                  <span className="text-[#199A8E] mr-2">•</span>
                  <span>Ensure good lighting for accurate analysis</span>
                </li>
                <li className="flex items-start">
                  <span className="text-[#199A8E] mr-2">•</span>
                  <span>Click capture when ready</span>
                </li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Camera Viewfinder */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#F8F8F8] rounded-[20px] overflow-hidden shadow-[0px_17px_70px_-11px_rgba(0,0,0,0.1)] mb-6"
        >
          <div className="aspect-[4/3] bg-black relative">
            <AnimatePresence mode="wait">
              {isLoading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="text-center">
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
                    <p className="text-white">Initializing camera...</p>
                  </div>
                </motion.div>
              )}

              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center p-8"
                >
                  <div className="text-center bg-red-500/90 rounded-lg p-6 max-w-lg">
                    <p className="text-white">{error}</p>
                    <div className="text-white/90 text-sm mt-3 text-left">
                      <p className="font-semibold mb-2">How to fix:</p>
                      <ul className="list-disc list-inside space-y-1">
                        <li>Click the lock icon in the address bar → Site settings → Allow Camera</li>
                        <li>Reload the page after changing permissions</li>
                        <li>On Windows: Settings → Privacy & Security → Camera → Allow desktop apps</li>
                        <li>Ensure no other app is using the camera</li>
                      </ul>
                    </div>
                    <button
                      onClick={initializeCamera}
                      className="mt-4 px-4 py-2 bg-white text-red-600 rounded-lg font-medium hover:bg-red-50 transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                </motion.div>
              )}

              {!isLoading && !error && !capturedImage && (
                <motion.video
                  key="video"
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  onLoadedData={() => {
                    try {
                      videoRef.current?.play();
                    } catch {}
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full h-full object-cover"
                />
              )}

              {capturedImage && (
                <motion.img
                  key="captured"
                  src={capturedImage}
                  alt="Captured"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full h-full object-cover"
                />
              )}
            </AnimatePresence>

            {/* Center Guide Overlay */}
            {!capturedImage && !isLoading && !error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <div className="w-48 h-48 border-4 border-blue-400 rounded-full opacity-50" />
                <div className="absolute text-white text-sm bg-black/50 px-3 py-1 rounded-full mt-32">
                  Center your eyelid here
                </div>
              </motion.div>
            )}

            {/* Analysis Overlay */}
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-black/70 flex items-center justify-center"
              >
                <div className="text-center">
                  <Loader2 className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
                  <p className="text-white text-lg font-medium mb-2">Analyzing Image...</p>
                  <p className="text-blue-300 text-sm">Computing Redness Index</p>
                </div>
              </motion.div>
            )}

            {/* Success Overlay */}
            {analysisComplete && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 bg-black/70 flex items-center justify-center"
              >
                <div className="text-center">
                  <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                  <p className="text-white text-lg font-medium mb-2">Analysis Complete!</p>
                  <p className="text-green-300 text-sm">Redirecting to results...</p>
                </div>
              </motion.div>
            )}
          </div>

          {/* Controls */}
          <div className="p-6 bg-white">
            <div className="flex gap-3 justify-center">
              {!capturedImage ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCapture}
                  disabled={isLoading || !!error || isAnalyzing}
                  className="flex-1 max-w-xs px-8 py-4 bg-[#199A8E] text-white rounded-full font-semibold shadow-lg hover:bg-[#178f83] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  <Camera className="w-5 h-5" />
                  Capture Image
                </motion.button>
              ) : (
                !analysisComplete && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleRetake}
                    disabled={isAnalyzing}
                    className="flex-1 max-w-xs px-8 py-4 bg-[#F8F8F8] text-[#101623] rounded-full font-semibold hover:bg-[#EFEFEF] disabled:opacity-50 transition-colors"
                  >
                    Retake
                  </motion.button>
                )
              )}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => fileInputRef.current?.click()}
                disabled={isAnalyzing}
                className="flex-1 max-w-xs px-8 py-4 bg-[#F8F8F8] text-[#101623] rounded-full font-semibold hover:bg-[#EFEFEF] transition-colors"
              >
                Upload Image
              </motion.button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadImage(file);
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
            🔬 Algorithm: Redness Index Calculation (Red / Green+Blue ratio)
          </p>
        </motion.div>
      </div>
    </div>
  );
}
