import { createContext, useContext, useState, ReactNode } from 'react';
import { savePatient, PatientRecord } from '@/services/db';

// Define the app flow stages
export type AppStage = 'dashboard' | 'vision' | 'acoustic' | 'clinical' | 'results';

// Define risk levels
export type RiskLevel = 'low' | 'medium' | 'high';

// Define analysis results structure
export interface AnalysisResults {
  visionAI?: {
    rednessIndex: number;
    hemoglobinConfidence: number;
    risk: RiskLevel;
    capturedImage?: string;
  };
  acousticAI?: {
    peakAmplitude: number;
    coughCount: number;
    risk: RiskLevel;
  };
  clinicalRules?: {
    prolongedCough: boolean;
    fever: boolean;
    risk: RiskLevel;
  };
  overallRisk: RiskLevel;
  recommendation: string;
}

export interface PatientData {
  name: string;
  age: string;
  location: string;
  image?: string;
  id: string;
}

interface TriageContextType {
  stage: AppStage;
  setStage: (stage: AppStage) => void;
  results: AnalysisResults | null;
  setResults: (results: AnalysisResults) => void;
  patientData: PatientData | null;
  setPatientData: (data: PatientData | null) => void;
  updateVisionResults: (data: AnalysisResults['visionAI']) => void;
  updateAcousticResults: (data: AnalysisResults['acousticAI']) => void;
  updateClinicalResults: (data: AnalysisResults['clinicalRules']) => void;
  resetTriage: () => void;
  saveSession: () => Promise<void>;
}

const TriageContext = createContext<TriageContextType | undefined>(undefined);

export function TriageProvider({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState<AppStage>('dashboard');
  const [results, setResults] = useState<AnalysisResults | null>(null);
  const [patientData, setPatientData] = useState<PatientData | null>(null);

  const saveSession = async () => {
    if (!patientData || !results) return;

    const record: PatientRecord = {
      ...patientData,
      lastVisit: new Date().toISOString().split('T')[0],
      status: results.overallRisk === 'high' ? 'At Risk' : 'Healthy',
      history: [
        {
          date: new Date().toISOString().split('T')[0],
          diagnosis: 'Triage Assessment',
          result: results.recommendation,
          details: results
        }
      ]
    };

    try {
      await savePatient(record);
      console.log('Session saved to local database');
    } catch (err) {
      console.error('Failed to save session:', err);
    }
  };

  const updateVisionResults = (data: AnalysisResults['visionAI']) => {
    setResults(prev => {
      const updated = {
        ...prev,
        visionAI: data,
      } as AnalysisResults;
      
      // Calculate overall risk
      updated.overallRisk = calculateOverallRisk(updated);
      updated.recommendation = generateRecommendation(updated);
      
      return updated;
    });
  };

  const updateAcousticResults = (data: AnalysisResults['acousticAI']) => {
    setResults(prev => {
      const updated = {
        ...prev,
        acousticAI: data,
      } as AnalysisResults;
      
      updated.overallRisk = calculateOverallRisk(updated);
      updated.recommendation = generateRecommendation(updated);
      
      return updated;
    });
  };

  const updateClinicalResults = (data: AnalysisResults['clinicalRules']) => {
    setResults(prev => {
      const updated = {
        ...prev,
        clinicalRules: data,
      } as AnalysisResults;
      
      updated.overallRisk = calculateOverallRisk(updated);
      updated.recommendation = generateRecommendation(updated);
      
      return updated;
    });
  };

  const resetTriage = () => {
    setStage('dashboard');
    setResults(null);
    setPatientData(null);
  };

  return (
    <TriageContext.Provider
      value={{
        stage,
        setStage,
        results,
        setResults,
        patientData,
        setPatientData,
        updateVisionResults,
        updateAcousticResults,
        updateClinicalResults,
        resetTriage,
        saveSession,
      }}
    >
      {children}
    </TriageContext.Provider>
  );
}

export function useTriage() {
  const context = useContext(TriageContext);
  if (!context) {
    throw new Error('useTriage must be used within TriageProvider');
  }
  return context;
}

// Helper function to calculate overall risk based on all inputs
function calculateOverallRisk(results: AnalysisResults): RiskLevel {
  const risks: RiskLevel[] = [];
  
  if (results.visionAI) {
    risks.push(results.visionAI.risk);
  }
  
  if (results.acousticAI) {
    risks.push(results.acousticAI.risk);
  }
  
  if (results.clinicalRules) {
    risks.push(results.clinicalRules.risk);
  }
  
  // If any high risk, overall is high
  if (risks.includes('high')) return 'high';
  
  // If any medium risk, overall is medium
  if (risks.includes('medium')) return 'medium';
  
  // Otherwise low
  return 'low';
}

// Helper function to generate recommendation based on results
function generateRecommendation(results: AnalysisResults): string {
  const overall = calculateOverallRisk(results);
  
  if (overall === 'high') {
    const reasons: string[] = [];
    
    if (results.visionAI?.risk === 'high') {
      reasons.push('Possible anemia detected');
    }
    
    if (results.acousticAI?.risk === 'high') {
      reasons.push('Respiratory distress indicators present');
    }
    
    if (results.clinicalRules?.risk === 'high') {
      reasons.push('Clinical symptoms require attention');
    }
    
    return `REFERRAL REQUIRED: ${reasons.join(', ')}. Please consult a healthcare provider immediately.`;
  }
  
  if (overall === 'medium') {
    return 'MONITOR CLOSELY: Some concerning indicators detected. Follow up with healthcare provider if symptoms persist or worsen.';
  }
  
  return 'STABLE / LOW RISK: No immediate concerns detected. Continue routine health monitoring.';
}
