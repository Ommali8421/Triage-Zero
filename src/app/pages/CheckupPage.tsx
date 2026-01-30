import React, { useState } from 'react';
import { useTriage } from '@/app/contexts/TriageContext';
import { VisionAI } from '@/app/components/VisionAI';
import { AcousticAI } from '@/app/components/AcousticAI';
import { ClinicalRules } from '@/app/components/ClinicalRules';
import { Results } from '@/app/components/Results';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/app/components/ui/card';
import { Upload, User, MapPin, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CheckupPage() {
  const { stage, setStage, setPatientData } = useTriage();
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    location: '',
    image: null as string | null
  });

  // Reset stage to dashboard (which maps to form here) on mount if needed
  // But we want to preserve state if we are in the middle of a checkup?
  // For now, let's assume if we land here, we start fresh or continue.
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPatientData({
      ...formData,
      image: formData.image ?? undefined,
      id: Date.now().toString()
    });
    setStage('vision');
  };

  // If stage is dashboard, show form.
  // We treat 'dashboard' stage within CheckupPage as "Start/Form" state.
  if (stage === 'dashboard') {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Patient Intake</h2>
          <div className="flex gap-2">
            <Link to="/vision-ai">
              <Button variant="outline">Visual AI</Button>
            </Link>
            <Link to="/acoustic-ai">
              <Button variant="outline">Acoustic AI</Button>
            </Link>
            <Link to="/clinical-rules">
              <Button variant="outline">Clinical Rules</Button>
            </Link>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>New Patient Checkup</CardTitle>
            <CardDescription>Enter patient details to begin the screening process.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Patient Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input 
                      id="name" 
                      placeholder="John Doe" 
                      className="pl-9"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="age">Age</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input 
                        id="age" 
                        placeholder="32" 
                        className="pl-9"
                        type="number"
                        value={formData.age}
                        onChange={e => setFormData({...formData, age: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="location">Location</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input 
                        id="location" 
                        placeholder="New York, NY" 
                        className="pl-9"
                        value={formData.location}
                        onChange={e => setFormData({...formData, location: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label>Patient Photo (for identification)</Label>
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    {formData.image ? (
                      <div className="flex flex-col items-center">
                        <img src={formData.image} alt="Preview" className="w-32 h-32 object-cover rounded-full mb-2" />
                        <span className="text-sm text-green-600 font-medium">Image uploaded</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <div className="p-3 bg-blue-50 text-blue-500 rounded-full">
                          <Upload className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-medium text-gray-700">Click to upload photo</p>
                        <p className="text-xs text-gray-500">JPG, PNG up to 5MB</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" className="bg-[#199A8E] hover:bg-[#158278] text-white min-w-[120px]">
                  Start Checkup
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-6">
      {stage === 'vision' && <VisionAI />}
      {stage === 'acoustic' && <AcousticAI />}
      {stage === 'clinical' && <ClinicalRules />}
      {stage === 'results' && <Results />}
    </div>
  );
}
