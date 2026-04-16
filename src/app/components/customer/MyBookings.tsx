import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, MapPin, Calendar, Clock, X } from 'lucide-react';
import { motion } from 'motion/react';
import { mockCustomerBookings } from '../../data/mockData';

export function MyBookings() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  const upcomingBookings = mockCustomerBookings.filter(b => b.status === 'upcoming');
  const pastBookings = mockCustomerBookings.filter(b => b.status === 'completed');

  const bookings = activeTab === 'upcoming' ? upcomingBookings : pastBookings;

  return (
    <div className="flex-1 flex flex-col bg-background pb-20">
      <div className="px-6 pt-6 pb-4 bg-card border-b border-border">
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate('/customer/home')}
            className="mr-4 w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2>My Bookings</h2>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-muted rounded-2xl p-1">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`flex-1 py-3 rounded-xl transition-all font-medium ${
              activeTab === 'upcoming'
                ? 'bg-card shadow-sm text-foreground'
                : 'text-muted-foreground'
            }`}
          >
            Upcoming
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`flex-1 py-3 rounded-xl transition-all font-medium ${
              activeTab === 'past'
                ? 'bg-card shadow-sm text-foreground'
                : 'text-muted-foreground'
            }`}
          >
            Past
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-6">
            <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
              <Calendar className="w-12 h-12 text-muted-foreground" />
            </div>
            <h3 className="mb-3">No {activeTab} bookings</h3>
            <p className="text-sm text-muted-foreground mb-8 max-w-xs">
              {activeTab === 'upcoming'
                ? "You don't have any upcoming appointments. Book one now!"
                : "You haven't completed any bookings yet"}
            </p>
            {activeTab === 'upcoming' && (
              <button
                onClick={() => navigate('/customer/home')}
                className="px-8 py-4 bg-primary text-primary-foreground rounded-2xl font-medium hover:bg-primary/90 transition-colors"
              >
                Book Appointment
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking, index) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-card border border-border rounded-2xl p-5 shadow-sm"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="mb-1.5">{booking.salonName}</h4>
                    <p className="text-sm text-muted-foreground">{booking.serviceName}</p>
                  </div>
                  <div className={`px-3 py-1.5 rounded-xl text-sm font-medium ${
                    booking.status === 'upcoming'
                      ? 'bg-success/10 text-success'
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {booking.status === 'upcoming' ? 'Confirmed' : 'Completed'}
                  </div>
                </div>

                {/* Booking Details */}
                <div className="space-y-3 mb-4 bg-muted/50 rounded-xl p-4">
                  <div className="flex items-center text-sm">
                    <div className="w-8 h-8 bg-card rounded-lg flex items-center justify-center mr-3">
                      <MapPin className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-0.5">Barber</div>
                      <div className="font-medium">{booking.barberName}</div>
                    </div>
                  </div>
                  <div className="flex items-center text-sm">
                    <div className="w-8 h-8 bg-card rounded-lg flex items-center justify-center mr-3">
                      <Calendar className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-0.5">Date</div>
                      <div className="font-medium">
                        {new Date(booking.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center text-sm">
                    <div className="w-8 h-8 bg-card rounded-lg flex items-center justify-center mr-3">
                      <Clock className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-0.5">Time</div>
                      <div className="font-medium">{booking.time}</div>
                    </div>
                  </div>
                </div>

                {/* Price */}
                <div className="pt-4 border-t border-border flex justify-between items-center mb-4">
                  <div className="text-sm text-muted-foreground">Total Paid</div>
                  <div className="text-lg font-medium text-primary">${booking.price + booking.bookingFee}</div>
                </div>

                {/* Cancel Button */}
                {booking.status === 'upcoming' && (
                  <button className="w-full py-3.5 border-2 border-destructive text-destructive rounded-2xl hover:bg-destructive hover:text-destructive-foreground transition-all font-medium flex items-center justify-center">
                    <X className="w-5 h-5 mr-2" />
                    Cancel Booking
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}