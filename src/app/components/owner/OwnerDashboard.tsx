import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Calendar, Users, Settings, TrendingUp, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../api/context';
import { mapBackendAppointmentToBooking } from '../../api/mappers';

export function OwnerDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [salon, setSalon] = useState<any>(null);
  const [todayBookings, setTodayBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState([
    { label: 'Today\'s Bookings', value: 0, icon: Calendar, color: 'bg-primary' },
    { label: 'Active Barbers', value: 0, icon: Users, color: 'bg-success' },
    { label: 'Total Revenue', value: '$0', icon: TrendingUp, color: 'bg-warning' },
  ]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    if (!user) return;
    
    setIsLoading(true);
    setError(null);
    try {
      // Load owner's salons
      const salonsResponse = await api.getOwnerSalons();
      if (salonsResponse.salons.length > 0) {
        const firstSalon = salonsResponse.salons[0];
        setSalon(firstSalon);
        
        // Load appointments
        const appointmentsResponse = await api.getOwnerAppointments();
        const today = new Date().toISOString().split('T')[0];
        
        const todayAppointments = appointmentsResponse.appointments
          .filter((appt: any) => {
            const apptDate = new Date(appt.slot_start).toISOString().split('T')[0];
            return apptDate === today && appt.status === 'confirmed';
          })
          .map(mapBackendAppointmentToBooking);
        
        setTodayBookings(todayAppointments);
        
        // Update stats
        setStats([
          { label: 'Today\'s Bookings', value: todayAppointments.length, icon: Calendar, color: 'bg-primary' },
          { label: 'Active Barbers', value: firstSalon.barber_count || 0, icon: Users, color: 'bg-success' },
          { label: 'Total Revenue', value: `$${firstSalon.total_revenue || 0}`, icon: TrendingUp, color: 'bg-warning' },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteAppointment = async (appointmentId: string) => {
    try {
      await api.completeAppointment(appointmentId);
      loadDashboardData(); // Refresh data
    } catch (err) {
      console.error('Failed to complete appointment:', err);
    }
  };

  const handleCheckInAppointment = async (appointmentId: string) => {
    try {
      await api.checkInAppointment(appointmentId);
      loadDashboardData(); // Refresh data
    } catch (err) {
      console.error('Failed to check in appointment:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !salon) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background p-6">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <Settings className="w-8 h-8 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold mb-2">No Salon Found</h2>
        <p className="text-muted-foreground text-center mb-6">
          {error || 'You need to create a salon first'}
        </p>
        <button
          onClick={() => navigate('/owner-onboarding/welcome')}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium"
        >
          Create Salon
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background">
      <div className="px-6 pt-6 pb-4 bg-card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm text-muted-foreground">Welcome back,</p>
            <h2 className="mt-1">{salon.name}</h2>
          </div>
          <button
            onClick={() => navigate('/customer/settings')}
            className="w-11 h-11 bg-secondary rounded-xl flex items-center justify-center"
          >
            <Settings className="w-5 h-5 text-primary" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-background rounded-xl p-3"
            >
              <div className={`w-8 h-8 ${stat.color} rounded-lg flex items-center justify-center mb-2`}>
                <stat.icon className="w-4 h-4 text-white" />
              </div>
              <div className="font-medium mb-0.5">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3>Today's Appointments</h3>
            <button
              onClick={() => navigate('/owner/calendar')}
              className="text-sm text-primary"
            >
              View All
            </button>
          </div>

          <div className="space-y-3">
            {todayBookings.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">No appointments today</p>
              </div>
            ) : (
              todayBookings.map((booking, index) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card border border-border rounded-2xl p-4"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="font-medium mb-1">{booking.customerName}</div>
                      <div className="text-sm text-muted-foreground">{booking.serviceName}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-primary">{booking.time}</div>
                      <div className="text-sm text-muted-foreground">${booking.price}</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Users className="w-4 h-4 mr-1.5" />
                      {booking.barberName}
                    </div>
                     <div className="flex space-x-2">
                       <button 
                         onClick={() => handleCheckInAppointment(booking.id)}
                         className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm"
                       >
                         Check In
                       </button>
                       <button 
                         onClick={() => handleCompleteAppointment(booking.id)}
                         className="px-4 py-2 bg-success text-success-foreground rounded-lg text-sm"
                       >
                         Complete
                       </button>
                     </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-border bg-card">
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => navigate('/owner/dashboard')}
            className="flex flex-col items-center py-3 text-primary"
          >
            <Calendar className="w-5 h-5 mb-1" />
            <span className="text-xs">Dashboard</span>
          </button>
          <button
            onClick={() => navigate('/owner/calendar')}
            className="flex flex-col items-center py-3 text-muted-foreground"
          >
            <Calendar className="w-5 h-5 mb-1" />
            <span className="text-xs">Calendar</span>
          </button>
          <button
            onClick={() => navigate('/owner/barbers')}
            className="flex flex-col items-center py-3 text-muted-foreground"
          >
            <Users className="w-5 h-5 mb-1" />
            <span className="text-xs">Barbers</span>
          </button>
        </div>
      </div>
    </div>
  );
}
