import { motion } from 'motion/react';
import { 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Home, 
  Eye, 
  Mic, 
  ClipboardCheck,
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowRight
} from 'lucide-react';
import { useTriage } from '@/app/contexts/TriageContext';

export function Results() {
  const { results, resetTriage } = useTriage();

  if (!results) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[#A1A8B0]">No results available</p>
      </div>
    );
  }

  const getRiskColor = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'high':
        return { bg: '#FEE2E2', text: '#DC2626', border: '#FCA5A5' };
      case 'medium':
        return { bg: '#FEF3C7', text: '#D97706', border: '#FCD34D' };
      case 'low':
        return { bg: '#D1FAE5', text: '#059669', border: '#6EE7B7' };
    }
  };

  const getRiskIcon = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'high':
        return XCircle;
      case 'medium':
        return AlertTriangle;
      case 'low':
        return CheckCircle;
    }
  };

  const overallColors = getRiskColor(results.overallRisk);
  const OverallIcon = getRiskIcon(results.overallRisk);

  return (
    <div className="min-h-screen bg-white pb-6">
      {/* Header */}
      <div className="bg-white border-b border-[#F5F5F5]">
        <div className="px-5 pt-14 pb-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-[20px] font-semibold text-[#101623]">Assessment Results</h1>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={resetTriage}
              className="flex items-center gap-2 px-4 py-2 bg-[#199A8E] text-white rounded-full hover:bg-[#178f83] transition-colors text-sm font-medium"
            >
              <Home className="w-4 h-4" />
              New Test
            </motion.button>
          </div>
        </div>
      </div>

      <div className="px-5 py-6">
        {/* Overall Result Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-[20px] overflow-hidden shadow-[0px_17px_70px_-11px_rgba(0,0,0,0.15)] mb-6"
          style={{ borderWidth: 3, borderColor: overallColors.border }}
        >
          <div
            className="p-6"
            style={{ backgroundColor: overallColors.bg }}
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ backgroundColor: overallColors.text }}>
                <OverallIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-[20px] font-bold mb-1" style={{ color: overallColors.text }}>
                  {results.overallRisk === 'high' && 'REFERRAL REQUIRED'}
                  {results.overallRisk === 'medium' && 'MONITOR CLOSELY'}
                  {results.overallRisk === 'low' && 'STABLE / LOW RISK'}
                </h2>
                <p className="text-[12px]" style={{ color: overallColors.text }}>Overall Assessment</p>
              </div>
            </div>
            <div className="bg-white/90 backdrop-blur-sm rounded-[12px] p-4">
              <p className="text-[13px] font-medium text-[#101623]">{results.recommendation}</p>
            </div>
          </div>
        </motion.div>

        {/* Detailed Results */}
        <div className="space-y-4 mb-6">
          {/* Vision AI Results */}
          {results.visionAI && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white border border-[#E8F3F1] rounded-[16px] p-5"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#E8F3F1] rounded-full flex items-center justify-center">
                    <Eye className="w-5 h-5 text-[#199A8E]" />
                  </div>
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#101623]">Vision AI Analysis</h3>
                    <p className="text-[11px] text-[#A1A8B0]">Anemia Screening</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-semibold ${
                  results.visionAI.risk === 'high' 
                    ? 'bg-red-100 text-red-700'
                    : results.visionAI.risk === 'medium'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-green-100 text-green-700'
                }`}>
                  {results.visionAI.risk.toUpperCase()}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-[#F8F8F8] rounded-[12px] p-3">
                  <p className="text-[11px] text-[#A1A8B0] mb-1">Redness Index</p>
                  <p className="text-[20px] font-bold text-[#101623]">{results.visionAI.rednessIndex}</p>
                  <p className="text-[10px] text-[#A1A8B0] mt-1">
                    {results.visionAI.rednessIndex < 0.6 ? 'Pale' : 'Healthy'}
                  </p>
                </div>
                <div className="bg-[#F8F8F8] rounded-[12px] p-3">
                  <p className="text-[11px] text-[#A1A8B0] mb-1">Hemoglobin</p>
                  <div className="flex items-end gap-2">
                    <p className="text-[20px] font-bold text-[#101623]">{results.visionAI.hemoglobinConfidence}%</p>
                    {results.visionAI.hemoglobinConfidence < 60 ? (
                      <TrendingDown className="w-4 h-4 text-red-500 mb-1" />
                    ) : results.visionAI.hemoglobinConfidence < 85 ? (
                      <Minus className="w-4 h-4 text-yellow-500 mb-1" />
                    ) : (
                      <TrendingUp className="w-4 h-4 text-green-500 mb-1" />
                    )}
                  </div>
                </div>
              </div>

              {results.visionAI.capturedImage && (
                <div>
                  <p className="text-[11px] text-[#A1A8B0] mb-2">Analyzed Image</p>
                  <img 
                    src={results.visionAI.capturedImage} 
                    alt="Captured for analysis"
                    className="w-full h-32 object-cover rounded-[12px] border border-[#E8F3F1]"
                  />
                </div>
              )}
            </motion.div>
          )}

          {/* Acoustic AI Results */}
          {results.acousticAI && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white border border-[#E8F3F1] rounded-[16px] p-5"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#E8F3F1] rounded-full flex items-center justify-center">
                    <Mic className="w-5 h-5 text-[#199A8E]" />
                  </div>
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#101623]">Acoustic AI Analysis</h3>
                    <p className="text-[11px] text-[#A1A8B0]">Respiratory Detection</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-semibold ${
                  results.acousticAI.risk === 'high' 
                    ? 'bg-red-100 text-red-700'
                    : results.acousticAI.risk === 'medium'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-green-100 text-green-700'
                }`}>
                  {results.acousticAI.risk.toUpperCase()}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F8F8F8] rounded-[12px] p-3">
                  <p className="text-[11px] text-[#A1A8B0] mb-1">Peak Amplitude</p>
                  <p className="text-[20px] font-bold text-[#101623]">{results.acousticAI.peakAmplitude}</p>
                  <p className="text-[10px] text-[#A1A8B0] mt-1">
                    {results.acousticAI.peakAmplitude > 200 ? 'Above threshold' : 'Normal'}
                  </p>
                </div>
                <div className="bg-[#F8F8F8] rounded-[12px] p-3">
                  <p className="text-[11px] text-[#A1A8B0] mb-1">Cough Events</p>
                  <p className="text-[20px] font-bold text-[#101623]">{results.acousticAI.coughCount}</p>
                  <p className="text-[10px] text-[#A1A8B0] mt-1">
                    In 5-second window
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Clinical Rules Results */}
          {results.clinicalRules && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white border border-[#E8F3F1] rounded-[16px] p-5"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#E8F3F1] rounded-full flex items-center justify-center">
                    <ClipboardCheck className="w-5 h-5 text-[#199A8E]" />
                  </div>
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#101623]">Clinical Assessment</h3>
                    <p className="text-[11px] text-[#A1A8B0]">Safety Protocol</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-semibold ${
                  results.clinicalRules.risk === 'high' 
                    ? 'bg-red-100 text-red-700'
                    : results.clinicalRules.risk === 'medium'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-green-100 text-green-700'
                }`}>
                  {results.clinicalRules.risk.toUpperCase()}
                </div>
              </div>

              <div className="space-y-2 mb-3">
                <div className="flex items-center justify-between p-3 bg-[#F8F8F8] rounded-[10px]">
                  <span className="text-[12px] text-[#3B4453]">Prolonged Cough (&gt;2 weeks)</span>
                  <span className={`font-semibold text-[12px] ${
                    results.clinicalRules.prolongedCough ? 'text-red-600' : 'text-[#199A8E]'
                  }`}>
                    {results.clinicalRules.prolongedCough ? 'YES' : 'NO'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#F8F8F8] rounded-[10px]">
                  <span className="text-[12px] text-[#3B4453]">Fever (&gt;38°C)</span>
                  <span className={`font-semibold text-[12px] ${
                    results.clinicalRules.fever ? 'text-red-600' : 'text-[#199A8E]'
                  }`}>
                    {results.clinicalRules.fever ? 'YES' : 'NO'}
                  </span>
                </div>
              </div>

              {(results.clinicalRules.prolongedCough || results.clinicalRules.fever) && (
                <div className="bg-red-50 border border-red-200 rounded-[10px] p-3">
                  <p className="text-[11px] text-red-800 font-medium">
                    ⚠️ Safety Net Protocol: Critical symptoms override AI analysis
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </div>

        {/* Next Steps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white border border-[#E8F3F1] rounded-[16px] p-5"
        >
          <h3 className="text-[16px] font-semibold text-[#101623] mb-4">Next Steps</h3>
          
          {results.overallRisk === 'high' ? (
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <ArrowRight className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-[13px] text-[#3B4453]">Seek immediate medical attention at nearest facility</p>
              </div>
              <div className="flex items-start gap-3">
                <ArrowRight className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-[13px] text-[#3B4453]">Present this assessment to healthcare provider</p>
              </div>
              <div className="flex items-start gap-3">
                <ArrowRight className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-[13px] text-[#3B4453]">Monitor symptoms while awaiting evaluation</p>
              </div>
            </div>
          ) : results.overallRisk === 'medium' ? (
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <ArrowRight className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <p className="text-[13px] text-[#3B4453]">Schedule appointment within 24-48 hours</p>
              </div>
              <div className="flex items-start gap-3">
                <ArrowRight className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <p className="text-[13px] text-[#3B4453]">Monitor symptoms and seek care if worsening</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <ArrowRight className="w-5 h-5 text-[#199A8E] mt-0.5 flex-shrink-0" />
                <p className="text-[13px] text-[#3B4453]">Continue routine health monitoring</p>
              </div>
              <div className="flex items-start gap-3">
                <ArrowRight className="w-5 h-5 text-[#199A8E] mt-0.5 flex-shrink-0" />
                <p className="text-[13px] text-[#3B4453]">Maintain healthy lifestyle habits</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Disclaimer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 text-center"
        >
          <p className="text-[11px] text-[#A1A8B0]">
            ⚕️ Screening tool only. Not a substitute for professional medical advice.
            Always consult qualified healthcare providers.
          </p>
        </motion.div>
      </div>
    </div>
  );
}