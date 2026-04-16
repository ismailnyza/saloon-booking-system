import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { MapPin, Star, Bell } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '../../api/client';
import { mapBackendSalonToFrontend, mapBackendAppointmentToBooking } from '../../api/mappers';
import { useAuth } from '../../api/context';
import { Salon, Booking } from '../../types';

export function CustomerHome() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [salons, setSalons] = useState<Salon[]>([]);
  const [upcomingBooking, setUpcomingBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Load salons
      const salonsResponse = await api.getPublicSalons();
      const salonPromises = salonsResponse.salons.map(async (salonSummary: any) => {
        try {
          // Fetch full salon details
          const salonDetails = await api.getSalon(salonSummary.id);
          // Fetch services
          const servicesResponse = await api.getSalonServices(salonSummary.id);
          // Fetch barbers
          const barbersResponse = await api.getSalonBarbers(salonSummary.id);
          
          return mapBackendSalonToFrontend(
            salonDetails,
            servicesResponse.services,
            barbersResponse.barbers
          );
        } catch (err) {
          console.error(`Failed to load salon ${salonSummary.id}:`, err);
          // Return basic salon info if details fail
          return mapBackendSalonToFrontend({
            ...salonSummary,
            address: salonSummary.address || '',
            city: salonSummary.city || '',
            opening_hours: 'Mon-Sat 09:00-21:00',
          });
        }
      });

      const loadedSalons = await Promise.all(salonPromises);
      setSalons(loadedSalons);

      // Load upcoming booking if user is logged in
      if (user) {
        try {
          const bookingsResponse = await api.getMyAppointments();
          const upcoming = bookingsResponse.appointments
            .filter((appt: any) => appt.status === 'confirmed')
            .map(mapBackendAppointmentToBooking)
            .find((booking: Booking) => {
              const bookingDate = new Date(`${booking.date}T${booking.time}`);
              return bookingDate > new Date();
            });
          
          if (upcoming) {
            setUpcomingBooking(upcoming);
          }
        } catch (err) {
          console.error('Failed to load bookings:', err);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
      console.error('Failed to load salons:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const userName = user?.name || 'Guest';

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col bg-background pb-20">
        <div className="px-6 pt-6 pb-6 bg-gradient-to-br from-primary to-primary/90 text-primary-foreground">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-sm text-primary-foreground/80">Welcome back,</p>
              <h2 className="mt-1 text-primary-foreground">{userName}</h2>
            </div>
            <button className="w-11 h-11 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
              <Bell className="w-5 h-5 text-primary-foreground" />
            </button>
          </div>
          <div className="relative">
            <div className="w-full pl-12 pr-4 py-4 bg-white/95 backdrop-blur rounded-2xl border-0 animate-pulse">
              &nbsp;
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-full bg-card rounded-2xl overflow-hidden shadow-sm border border-border animate-pulse">
                <div className="flex">
                  <div className="w-28 h-28 bg-gray-200" />
                  <div className="flex-1 p-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-4" />
                    <div className="h-3 bg-gray-200 rounded w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col bg-background pb-20">
        <div className="px-6 pt-6 pb-6 bg-gradient-to-br from-primary to-primary/90 text-primary-foreground">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-sm text-primary-foreground/80">Welcome back,</p>
              <h2 className="mt-1 text-primary-foreground">{userName}</h2>
            </div>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="text-destructive mb-2">Failed to load salons</div>
            <div className="text-sm text-muted-foreground mb-4">{error}</div>
            <button
              onClick={loadData}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background pb-20">
      {/* Header with gradient */}
      <div className="px-6 pt-6 pb-6 bg-gradient-to-br from-primary to-primary/90 text-primary-foreground">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-sm text-primary-foreground/80">Welcome back,</p>
            <h2 className="mt-1 text-primary-foreground">{userName}</h2>
          </div>
          <button
            onClick={() => {/* Notification handler */}}
            className="w-11 h-11 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center hover:bg-white/30 transition-colors relative"
          >
            <Bell className="w-5 h-5 text-primary-foreground" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search salons..."
            className="w-full pl-12 pr-4 py-4 bg-white/95 backdrop-blur rounded-2xl border-0 focus:ring-2 focus:ring-white/50 outline-none text-foreground placeholder:text-muted-foreground"
          />
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Upcoming Appointment */}
        {upcomingBooking && (
          <div className="px-6 pt-6 pb-3">
            <h3 className="mb-4 text-sm text-muted-foreground uppercase tracking-wide">Upcoming Appointment</h3>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-primary/20 rounded-2xl p-5 shadow-sm"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="font-medium mb-1 text-foreground">{upcomingBooking.salonName}</div>
                  <div className="text-sm text-muted-foreground">{upcomingBooking.serviceName}</div>
                </div>
                <div className="bg-primary/10 text-primary px-3 py-1.5 rounded-xl text-sm font-medium">
                  ${upcomingBooking.price}
                </div>
              </div>
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {new Date(upcomingBooking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {upcomingBooking.time}
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Nearby Salons */}
        <div className="px-6 pt-6 pb-6">
          <h3 className="mb-4 text-sm text-muted-foreground uppercase tracking-wide">
            {salons.length > 0 ? 'Nearby Salons' : 'No Salons Available'}
          </h3>
          {salons.length > 0 ? (
            <div className="space-y-4">
              {salons.map((salon, index) => (
                <motion.button
                  key={salon.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => navigate(`/customer/salon/${salon.id}`)}
                  className="w-full bg-card rounded-2xl overflow-hidden shadow-sm border border-border hover:shadow-md hover:border-primary/20 active:scale-[0.98] transition-all"
                >
                  <div className="flex">
                    <img
                      src={salon.image}
                      alt={salon.name}
                      className="w-28 h-28 object-cover"
                    />
                    <div className="flex-1 p-4 text-left">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium pr-2">{salon.name}</h4>
                        <div className="flex items-center text-sm bg-warning/10 text-warning px-2 py-1 rounded-lg">
                          <Star className="w-3.5 h-3.5 fill-warning mr-1" />
                          <span className="font-medium">{salon.rating}</span>
                        </div>
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground mb-2">
                        <MapPin className="w-3.5 h-3.5 mr-1" />
                        {salon.distance} km away
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">
                          ${Math.min(...salon.services.map(s => s.price))} - ${Math.max(...salon.services.map(s => s.price))}
                        </div>
                        <div className="text-xs text-success bg-success/10 px-2 py-1 rounded-lg">
                          Open Now
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No salons available in your area.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}