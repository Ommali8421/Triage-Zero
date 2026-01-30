import { Card, CardContent } from '@/app/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/app/components/ui/avatar';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { ChevronRight, Calendar, Activity } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';

export default function PatientsPage() {
  const patients = [
    {
      id: '1',
      name: 'Rajesh Kumar',
      age: 42,
      location: 'Rampur, Uttar Pradesh',
      lastVisit: '2023-10-24',
      status: 'At Risk',
      image: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=150&h=150&fit=crop',
      history: [
        { date: '2023-10-24', diagnosis: 'Respiratory Screening', result: 'High Cough Count' },
        { date: '2023-05-12', diagnosis: 'General Checkup', result: 'Mild Fatigue' }
      ]
    },
    {
      id: '2',
      name: 'Sunita Devi',
      age: 35,
      location: 'Madhubani, Bihar',
      lastVisit: '2023-10-22',
      status: 'Healthy',
      image: 'https://images.unsplash.com/photo-1623091410901-00e2d5b4d360?w=150&h=150&fit=crop',
      history: [
        { date: '2023-10-22', diagnosis: 'Anemia Screening', result: 'Normal Hemoglobin' }
      ]
    },
    {
      id: '3',
      name: 'Lakshmi Narayan',
      age: 58,
      location: 'Thanjavur, Tamil Nadu',
      lastVisit: '2023-10-20',
      status: 'At Risk',
      image: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&h=150&fit=crop',
      history: [
        { date: '2023-10-20', diagnosis: 'Eye Exam', result: 'Signs of Cataract' },
        { date: '2023-08-15', diagnosis: 'Blood Pressure', result: 'Elevated' }
      ]
    },
    {
      id: '4',
      name: 'Amit Patel',
      age: 29,
      location: 'Kutch, Gujarat',
      lastVisit: '2023-10-18',
      status: 'Healthy',
      image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop',
      history: [
        { date: '2023-10-18', diagnosis: 'Routine Checkup', result: 'Fit and Fine' }
      ]
    },
    {
      id: '5',
      name: 'Priya Singh',
      age: 24,
      location: 'Jaisalmer, Rajasthan',
      lastVisit: '2023-10-15',
      status: 'Healthy',
      image: 'https://images.unsplash.com/photo-1597223557154-e21410d1bff0?w=150&h=150&fit=crop',
      history: [
        { date: '2023-10-15', diagnosis: 'Maternal Health', result: 'Normal' }
      ]
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Patients</h1>
        <Button variant="outline">Export List</Button>
      </div>

      <div className="grid gap-4">
        {patients.map((patient) => (
          <Dialog key={patient.id}>
            <DialogTrigger asChild>
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={patient.image} />
                    <AvatarFallback>{patient.name[0]}</AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
                    <div>
                      <h3 className="font-semibold text-gray-900">{patient.name}</h3>
                      <p className="text-sm text-gray-500">{patient.age} yrs • {patient.location}</p>
                    </div>
                    
                    <div className="hidden md:block">
                      <p className="text-xs text-gray-500 uppercase font-medium">Last Visit</p>
                      <div className="flex items-center gap-1 text-sm text-gray-700">
                        <Calendar className="w-3 h-3" />
                        {patient.lastVisit}
                      </div>
                    </div>

                    <div>
                      <Badge variant={patient.status === 'Healthy' ? 'secondary' : 'destructive'} className={patient.status === 'Healthy' ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}>
                        {patient.status}
                      </Badge>
                    </div>
                  </div>

                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </CardContent>
              </Card>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Patient History - {patient.name}</DialogTitle>
              </DialogHeader>
              
              <div className="mt-4 space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={patient.image} />
                    <AvatarFallback>{patient.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-xl font-bold">{patient.name}</h2>
                    <p className="text-gray-500">{patient.age} years old • {patient.location}</p>
                    <Badge className="mt-2" variant="outline">{patient.status}</Badge>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Activity className="w-4 h-4" /> Medical History
                  </h3>
                  <div className="space-y-3">
                    {patient.history.map((record, idx) => (
                      <div key={idx} className="bg-gray-50 p-3 rounded-lg flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-900">{record.diagnosis}</p>
                          <p className="text-sm text-gray-500">{record.date}</p>
                        </div>
                        <span className="text-sm font-medium text-gray-700">{record.result}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </div>
  );
}
