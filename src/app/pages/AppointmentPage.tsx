import { useState } from 'react';
import { Calendar } from '@/app/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Clock, User } from 'lucide-react';

export default function AppointmentPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  
  const timeSlots = [
    '09:00 AM', '10:00 AM', '11:00 AM', '01:00 PM', '02:00 PM', '03:00 PM'
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Schedule Appointment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-1">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border"
                />
              </div>
              
              <div className="flex-1 space-y-6">
                <div>
                  <label className="text-sm font-medium mb-2 block">Select Patient</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select patient" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Sarah Smith</SelectItem>
                      <SelectItem value="2">Michael Johnson</SelectItem>
                      <SelectItem value="3">Emily Davis</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Available Slots</label>
                  <div className="grid grid-cols-2 gap-2">
                    {timeSlots.map(time => (
                      <Button key={time} variant="outline" className="justify-start">
                        <Clock className="w-4 h-4 mr-2" />
                        {time}
                      </Button>
                    ))}
                  </div>
                </div>

                <Button className="w-full bg-[#199A8E] hover:bg-[#158278] text-white">
                  Confirm Appointment
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <Card>
          <CardHeader>
            <CardTitle>Upcoming</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2].map((_, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="bg-white p-2 rounded shadow-sm text-center min-w-[50px]">
                    <span className="block text-xs text-gray-500">OCT</span>
                    <span className="block text-lg font-bold text-[#199A8E]">24</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm">General Checkup</h4>
                    <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                      <Clock className="w-3 h-3" /> 10:00 AM
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                      <User className="w-3 h-3" /> Sarah Smith
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
