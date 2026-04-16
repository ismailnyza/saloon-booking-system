import { useNavigate, useLocation } from 'react-router';
import { Home, Calendar, Settings } from 'lucide-react';
import { motion } from 'motion/react';

export function BottomNavigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: '/customer/home', icon: Home, label: 'Home' },
    { path: '/customer/my-bookings', icon: Calendar, label: 'Bookings' },
    { path: '/customer/settings', icon: Settings, label: 'Settings' },
  ];

  // Only show bottom nav on customer screens
  const showBottomNav = location.pathname.startsWith('/customer/');

  if (!showBottomNav) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border safe-bottom max-w-md mx-auto">
      <div className="flex items-center justify-around px-6 py-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="flex flex-col items-center justify-center min-w-[64px] py-1 relative"
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-x-0 -top-1 h-0.5 bg-primary rounded-full"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
              <div className={`p-2 rounded-xl transition-colors ${
                isActive ? 'bg-primary/10' : 'bg-transparent'
              }`}>
                <Icon className={`w-5 h-5 ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`} />
              </div>
              <span className={`text-xs mt-0.5 transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
