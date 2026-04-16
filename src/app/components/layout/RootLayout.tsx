import { Outlet } from 'react-router';
import { BottomNavigation } from './BottomNavigation';

export function RootLayout() {
  return (
    <div className="min-h-screen bg-background flex flex-col max-w-md mx-auto shadow-2xl">
      <Outlet />
      <BottomNavigation />
    </div>
  );
}