import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar, MobileSidebar } from '@/app/components/Sidebar';

export default function DashboardLayout() {
  const navigate = useNavigate();

  useEffect(() => {
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      
      <div className="md:ml-64 min-h-screen flex flex-col">
        {/* Mobile Header */}
        <div className="md:hidden bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <MobileSidebar />
            <span className="font-bold text-[#199A8E]">Medics</span>
          </div>
          <div className="w-8 h-8 bg-gray-200 rounded-full overflow-hidden">
             {/* User Avatar Placeholder */}
             <img src="https://ui-avatars.com/api/?name=Dr+Sarah&background=199A8E&color=fff" alt="User" />
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
