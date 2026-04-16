import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Building2, Clock, Users, Scissors } from 'lucide-react';

export function OwnerWelcome() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col justify-between p-6 pb-8 bg-background">
      <div className="flex-1 flex flex-col justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
          className="mb-8"
        >
          <div className="w-24 h-24 bg-primary rounded-3xl flex items-center justify-center mb-6 mx-auto shadow-lg">
            <Building2 className="w-12 h-12 text-primary-foreground" />
          </div>
          <h1 className="text-center mb-3">Register Your Salon</h1>
          <p className="text-center text-muted-foreground max-w-xs mx-auto">
            Start receiving bookings in minutes
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center mr-3">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-sm">Salon Details</div>
                <div className="text-xs text-muted-foreground">Name, location & contact</div>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center mr-3">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-sm">Working Hours</div>
                <div className="text-xs text-muted-foreground">Set your schedule</div>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center mr-3">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-sm">Add Barbers</div>
                <div className="text-xs text-muted-foreground">Your team members</div>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center mr-3">
                <Scissors className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-medium text-sm">Add Services</div>
                <div className="text-xs text-muted-foreground">Pricing & offerings</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.button
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate('/owner-onboarding/salon-details')}
        className="w-full py-5 bg-primary text-primary-foreground rounded-2xl shadow-lg"
      >
        Get Started
      </motion.button>
    </div>
  );
}
