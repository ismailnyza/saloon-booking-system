import { useParams, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { CheckCircle2, Calendar, Clock, MapPin, User, Home, FileText } from 'lucide-react';

export function BookingConfirmation() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const mockBooking = {
    id: bookingId,
    salonName: 'Elite Cuts',
    salonAddress: '123 Main St, Downtown',
    serviceName: 'Haircut',
    barberName: 'Mike Johnson',
    date: '2026-04-10',
    time: '14:00',
    price: 25,
    bookingFee: 2,
  };

  return (
    <div className="flex-1 flex flex-col bg-background">
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {/* Success Animation */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.6 }}
          className="mb-6"
        >
          <div className="w-28 h-28 bg-gradient-to-br from-success to-success/80 rounded-full flex items-center justify-center shadow-lg">
            <CheckCircle2 className="w-16 h-16 text-success-foreground" />
          </div>
        </motion.div>

        {/* Success Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center mb-2"
        >
          <h1 className="mb-3">Booking Confirmed!</h1>
          <p className="text-muted-foreground">
            Your appointment has been successfully booked
          </p>
        </motion.div>

        {/* Booking ID */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mb-8 bg-muted px-4 py-2 rounded-xl"
        >
          <span className="text-sm text-muted-foreground">Booking ID: </span>
          <span className="text-sm font-medium">{mockBooking.id}</span>
        </motion.div>

        {/* Booking Details Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="w-full bg-card border border-border rounded-2xl p-6 mb-6 shadow-sm"
        >
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mr-4 flex-shrink-0">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">Salon</div>
                <div className="font-medium mb-0.5">{mockBooking.salonName}</div>
                <div className="text-sm text-muted-foreground">{mockBooking.salonAddress}</div>
              </div>
            </div>

            <div className="flex items-start">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mr-4 flex-shrink-0">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">Service & Barber</div>
                <div className="font-medium mb-0.5">{mockBooking.serviceName}</div>
                <div className="text-sm text-muted-foreground">with {mockBooking.barberName}</div>
              </div>
            </div>

            <div className="flex items-start">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mr-4 flex-shrink-0">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">Date</div>
                <div className="font-medium">
                  {new Date(mockBooking.date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-start">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mr-4 flex-shrink-0">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">Time</div>
                <div className="font-medium">{mockBooking.time}</div>
              </div>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="mt-6 pt-6 border-t border-border bg-muted/30 -mx-6 -mb-6 px-6 py-4 rounded-b-2xl">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-muted-foreground">Paid Online</span>
              <span className="font-medium">${mockBooking.bookingFee}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Pay at Salon</span>
              <span className="font-medium">${mockBooking.price}</span>
            </div>
          </div>
        </motion.div>

        {/* Important Note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="w-full bg-primary/5 border border-primary/20 rounded-2xl p-4 mb-6"
        >
          <div className="flex items-start text-sm">
            <svg className="w-5 h-5 text-primary mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div>
              <div className="font-medium mb-1 text-primary">Please Note</div>
              <p className="text-muted-foreground">
                Arrive 5 minutes early. A confirmation SMS has been sent to your phone.
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Action Buttons */}
      <div className="p-6 border-t border-border bg-card space-y-3">
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          onClick={() => navigate('/customer/my-bookings')}
          className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-medium shadow-lg hover:bg-primary/90 transition-colors flex items-center justify-center"
        >
          <FileText className="w-5 h-5 mr-2" />
          View My Bookings
        </motion.button>
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          onClick={() => navigate('/customer/home')}
          className="w-full py-4 border-2 border-border rounded-2xl font-medium hover:bg-muted transition-colors flex items-center justify-center"
        >
          <Home className="w-5 h-5 mr-2" />
          Back to Home
        </motion.button>
      </div>
    </div>
  );
}