import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Stethoscope, Users, Calendar, LogOut, Menu } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/app/components/ui/sheet';
import { cn } from '@/app/components/ui/utils';

import { useTriage } from '@/app/contexts/TriageContext';

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { resetTriage } = useTriage();

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const navItems = [
    {
      title: 'Dashboard',
      href: '/',
      icon: LayoutDashboard,
    },
    {
      title: 'Checkup',
      href: '/checkup',
      icon: Stethoscope,
      onClick: resetTriage
    },
    {
      title: 'Visual AI',
      href: '/vision-ai',
      icon: Stethoscope,
    },
    {
      title: 'Acoustic AI',
      href: '/acoustic-ai',
      icon: Stethoscope,
    },
    {
      title: 'Clinical Rules',
      href: '/clinical-rules',
      icon: Stethoscope,
    },
    {
      title: 'Patients',
      href: '/patients',
      icon: Users,
    },
    {
      title: 'Appointment',
      href: '/appointments',
      icon: Calendar,
    },
  ];

  const NavContent = () => (
    <div className="flex flex-col h-full py-4">
      <div className="px-6 mb-8">
        <h1 className="text-2xl font-bold text-[#199A8E]">Medics</h1>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <NavLink
              key={item.href}
              to={item.href}
              onClick={item.onClick}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[#199A8E] text-white"
                    : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                )
              }
            >
              <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-gray-400")} />
              {item.title}
            </NavLink>
          );
        })}
      </nav>

      <div className="px-3 mt-auto">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className={cn("hidden md:flex flex-col w-64 border-r border-gray-100 bg-white h-screen fixed left-0 top-0 z-30", className)}>
        <NavContent />
      </div>

      {/* Mobile Sidebar Trigger - This will be placed in the layout header usually, but if we want it self-contained */}
      {/* We will rely on the Layout to render the mobile trigger */}
    </>
  );
}

export function MobileSidebar() {
    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="w-6 h-6" />
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-64 bg-white">
                <Sidebar className="flex border-none w-full relative" />
            </SheetContent>
        </Sheet>
    )
}
