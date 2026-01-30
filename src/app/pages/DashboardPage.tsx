import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Activity, Users, Calendar, ArrowUpRight } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Link } from 'react-router-dom';
import { useTriage } from '@/app/contexts/TriageContext';

export default function DashboardPage() {
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const { resetTriage } = useTriage();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const stats = [
    {
      title: 'Daily Checkups',
      value: '12',
      change: '+20%',
      icon: Activity,
      color: 'text-blue-500',
      bg: 'bg-blue-50',
    },
    {
      title: 'Total Patients',
      value: '1,234',
      change: '+5%',
      icon: Users,
      color: 'text-green-500',
      bg: 'bg-green-50',
    },
    {
      title: 'Appointments',
      value: '8',
      change: 'Today',
      icon: Calendar,
      color: 'text-purple-500',
      bg: 'bg-purple-50',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name?.split(' ')[0] || 'Doctor'} 👋
          </h1>
          <p className="text-gray-500 mt-1">Here's what's happening with your patients today.</p>
        </div>
        <Link to="/checkup" onClick={resetTriage}>
          <Button className="bg-[#199A8E] hover:bg-[#158278] text-white rounded-full px-6">
            Start New Checkup
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <span className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                {stat.change} <ArrowUpRight className="w-3 h-3 ml-1" />
              </span>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</h3>
            <p className="text-sm text-gray-500">{stat.title}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity / Quick Actions could go here */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
           <h3 className="font-semibold text-lg mb-4">Upcoming Appointments</h3>
           <div className="space-y-4">
             {[1, 2, 3].map((_, i) => (
               <div key={i} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer">
                 <div className="w-12 h-12 bg-gray-200 rounded-full flex-shrink-0 overflow-hidden">
                    <img src={`https://i.pravatar.cc/150?img=${i + 10}`} alt="Patient" />
                 </div>
                 <div className="flex-1">
                   <h4 className="font-medium text-gray-900">Sarah Smith</h4>
                   <p className="text-sm text-gray-500">General Checkup • 10:00 AM</p>
                 </div>
                 <Button variant="outline" size="sm" className="rounded-full text-[#199A8E] border-[#199A8E] hover:bg-[#199A8E] hover:text-white">
                   View
                 </Button>
               </div>
             ))}
           </div>
        </div>

        <div className="bg-[#199A8E] p-6 rounded-2xl text-white relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="font-semibold text-lg mb-2">Did you know?</h3>
            <p className="text-white/90 text-sm mb-6 max-w-xs">
              Regular screening with AI assistance can increase early detection rates by up to 40%.
            </p>
            <Button className="bg-white text-[#199A8E] hover:bg-gray-100 border-none rounded-full">
              Learn More
            </Button>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10">
            <Activity className="w-48 h-48 -mr-10 -mb-10" />
          </div>
        </div>
      </div>
    </div>
  );
}
