import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { CheckCircle2, Building2, Clock, Users, Scissors, ArrowRight } from 'lucide-react';

export function OwnerCompletion() {
  const navigate = useNavigate();
  const [salonData, setSalonData] = useState<any>(null);

  useEffect(() => {
    const saved = localStorage.getItem('salonOnboarding');
    if (saved) {
      setSalonData(JSON.parse(saved));
    } else {
      navigate('/owner-onboarding/salon-details');
    }
  }, [navigate]);

  const handleGoToDashboard = () => {
    localStorage.removeItem('salonOnboarding');
    navigate('/owner/dashboard');
  };

  if (!salonData) return null;

  return (
    <div className="flex-1 flex flex-col bg-background">
      <div className="px-6 pt-6 pb-4 bg-card border-b border-border">
        <div className="flex items-center mb-4">
          <div className="flex-1">
            <div className="text-sm text-muted-foreground">Step 5 of 5</div>
            <h2>All Set!</h2>
          </div>
        </div>
        <div className="h-1.5 bg-primary rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full" style={{ width: '100%' }} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex flex-col items-center justify-center text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', duration: 0.6 }}
            className="mb-6"
          >
            <div className="w-24 h-24 bg-success rounded-full flex items-center justify-center shadow-lg">
              <CheckCircle2 className="w-14 h-14 text-success-foreground" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h1 className="mb-3">Your salon is ready!</h1>
            <p className="text-muted-foreground max-w-xs mx-auto">
              You can now start accepting bookings from customers
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-3 mb-8"
        >
          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mr-4">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-medium mb-0.5">{salonData.salonName}</div>
                <div className="text-sm text-muted-foreground">{salonData.address}</div>
              </div>
              <CheckCircle2 className="w-5 h-5 text-success" />
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mr-4">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-medium mb-0.5">Working Hours</div>
                <div className="text-sm text-muted-foreground">
                  {salonData.openTime} - {salonData.closeTime}
                </div>
              </div>
              <CheckCircle2 className="w-5 h-5 text-success" />
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mr-4">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-medium mb-0.5">Team Members</div>
                <div className="text-sm text-muted-foreground">
                  {salonData.barbers?.length || 0} barber{salonData.barbers?.length !== 1 ? 's' : ''} added
                </div>
              </div>
              <CheckCircle2 className="w-5 h-5 text-success" />
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mr-4">
                <Scissors className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-medium mb-0.5">Services</div>
                <div className="text-sm text-muted-foreground">
                  {salonData.services?.length || 0} service{salonData.services?.length !== 1 ? 's' : ''} added
                </div>
              </div>
              <CheckCircle2 className="w-5 h-5 text-success" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-secondary border border-primary/20 rounded-xl p-4"
        >
          <div className="flex items-start">
            <svg className="w-5 h-5 text-primary mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div className="text-sm text-muted-foreground">
              You can update your salon details, add more barbers, or modify services anytime from your dashboard.
            </div>
          </div>
        </motion.div>
      </div>

      <div className="p-6 border-t border-border bg-card">
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGoToDashboard}
          className="w-full py-5 bg-primary text-primary-foreground rounded-2xl shadow-lg flex items-center justify-center gap-2"
        >
          Go to Dashboard
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>
    </div>
  );
}
