import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { useTriage } from '@/app/contexts/TriageContext';

interface ClinicalQuestion {
  id: string;
  question: string;
  description: string;
}

const questions: ClinicalQuestion[] = [
  {
    id: 'prolongedCough',
    question: 'Cough lasting more than 2 weeks?',
    description: 'Persistent cough may indicate chronic respiratory condition',
  },
  {
    id: 'fever',
    question: 'Fever above 38°C (100.4°F)?',
    description: 'Elevated temperature suggests active infection',
  },
];

export function ClinicalRules() {
  const { setStage, updateClinicalResults } = useTriage();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Record<string, boolean>>({
    prolongedCough: false,
    fever: false,
  });

  const handleToggle = (id: string) => {
    setAnswers(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleSubmit = () => {
    // Apply Clinical Rules Engine logic
    const hasHighRiskSymptoms = answers.prolongedCough || answers.fever;
    const hasBothSymptoms = answers.prolongedCough && answers.fever;

    let risk: 'low' | 'medium' | 'high';
    if (hasBothSymptoms) {
      risk = 'high';
    } else if (hasHighRiskSymptoms) {
      risk = 'high';
    } else {
      risk = 'low';
    }

    updateClinicalResults({
      prolongedCough: answers.prolongedCough,
      fever: answers.fever,
      risk,
    });

    // Navigate to results
    setTimeout(() => {
      setStage('results');
    }, 500);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Modern Header */}
      <div className="bg-white border-b border-[#F5F5F5]">
        <div className="px-5 pt-14 pb-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => {
                setStage('acoustic');
                navigate('/acoustic-ai');
              }}
              className="p-2 hover:bg-gray-50 rounded-full transition-colors -ml-2"
            >
              <ArrowLeft className="w-6 h-6 text-[#101623]" />
            </button>
            <h1 className="text-[20px] font-semibold text-[#101623]">Clinical Assessment</h1>
            <div className="w-10" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-6">
        {/* Info Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#E8F3F1] rounded-[16px] p-4 mb-6"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-[#199A8E] rounded-full flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-[14px] font-semibold text-[#101623] mb-2">Safety Net Protocol</h3>
              <p className="text-[12px] text-[#3B4453]">
                These clinical rules serve as a safety override. Positive responses will trigger
                immediate referral regardless of AI analysis results.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Questions */}
        <div className="space-y-4 mb-6">
          <h2 className="text-[16px] font-semibold text-[#101623] mb-4">
            Please answer the following:
          </h2>

          {questions.map((q, index) => (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white border border-[#E8F3F1] rounded-[16px] p-5 hover:border-[#199A8E] transition-colors"
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <h3 className="text-[14px] font-semibold text-[#101623] mb-1">{q.question}</h3>
                  <p className="text-[12px] text-[#A1A8B0]">{q.description}</p>
                </div>

                {/* Toggle Switch */}
                <button
                  onClick={() => handleToggle(q.id)}
                  className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors ${
                    answers[q.id] ? 'bg-[#199A8E]' : 'bg-[#E0E0E0]'
                  }`}
                >
                  <motion.span
                    layout
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ${
                      answers[q.id] ? 'translate-x-9' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Answer Display */}
              <div className="flex items-center gap-2 pt-3 border-t border-[#F5F5F5]">
                <span className="text-[12px] text-[#A1A8B0]">Answer:</span>
                <span
                  className={`text-[13px] font-semibold ${
                    answers[q.id] ? 'text-red-500' : 'text-[#199A8E]'
                  }`}
                >
                  {answers[q.id] ? 'YES' : 'NO'}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Warning if any YES */}
        {(answers.prolongedCough || answers.fever) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 border border-red-200 rounded-[16px] p-4 mb-6"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-[12px] text-red-800">
                <strong>Critical Symptom Detected:</strong> Any "YES" answer triggers immediate referral protocol
              </p>
            </div>
          </motion.div>
        )}

        {/* Submit Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          className="w-full px-8 py-4 bg-[#199A8E] text-white rounded-full font-semibold shadow-lg hover:bg-[#178f83] transition-colors flex items-center justify-center gap-2"
        >
          <span>Complete Assessment</span>
          <ChevronRight className="w-5 h-5" />
        </motion.button>
      </div>
    </div>
  );
}
