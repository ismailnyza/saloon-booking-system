import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, User, Building2, Check } from 'lucide-react';

export function UserTypeSelection() {
  const navigate = useNavigate();
  const [userType, setUserType] = useState<'customer' | 'owner' | null>(null);

  const handleContinue = () => {
    if (userType === 'customer') {
      navigate('/onboarding/name');
    } else if (userType === 'owner') {
      navigate('/owner-onboarding/welcome');
    }
  };

  return (
    <div className="flex-1 flex flex-col p-6 bg-background">
      <div className="mb-8">
        <button
          onClick={() => navigate(-1)}
          className="w-11 h-11 flex items-center justify-center rounded-xl hover:bg-muted transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1"
      >
        <div className="mb-8">
          <h1 className="mb-3">How will you use SalonBook?</h1>
          <p className="text-muted-foreground">
            Choose the option that best describes you
          </p>
        </div>

        <div className="space-y-3">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setUserType('customer')}
            className={`w-full p-6 rounded-2xl border-2 transition-all text-left ${
              userType === 'customer'
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card hover:border-primary/30'
            }`}
          >
            <div className="flex items-center">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center mr-4 transition-colors ${
                userType === 'customer' ? 'bg-primary' : 'bg-muted'
              }`}>
                <User className={`w-7 h-7 ${
                  userType === 'customer' ? 'text-primary-foreground' : 'text-muted-foreground'
                }`} />
              </div>
              <div className="flex-1">
                <div className="font-medium mb-1">I'm a Customer</div>
                <div className="text-sm text-muted-foreground">
                  Book appointments at salons
                </div>
              </div>
              {userType === 'customer' && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-8 h-8 bg-primary rounded-full flex items-center justify-center"
                >
                  <Check className="w-5 h-5 text-primary-foreground" />
                </motion.div>
              )}
            </div>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setUserType('owner')}
            className={`w-full p-6 rounded-2xl border-2 transition-all text-left ${
              userType === 'owner'
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card hover:border-primary/30'
            }`}
          >
            <div className="flex items-center">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center mr-4 transition-colors ${
                userType === 'owner' ? 'bg-primary' : 'bg-muted'
              }`}>
                <Building2 className={`w-7 h-7 ${
                  userType === 'owner' ? 'text-primary-foreground' : 'text-muted-foreground'
                }`} />
              </div>
              <div className="flex-1">
                <div className="font-medium mb-1">I'm a Salon Owner</div>
                <div className="text-sm text-muted-foreground">
                  Manage my salon and bookings
                </div>
              </div>
              {userType === 'owner' && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-8 h-8 bg-primary rounded-full flex items-center justify-center"
                >
                  <Check className="w-5 h-5 text-primary-foreground" />
                </motion.div>
              )}
            </div>
          </motion.button>
        </div>
      </motion.div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: userType ? 1 : 0.5 }}
        whileTap={{ scale: userType ? 0.98 : 1 }}
        disabled={!userType}
        onClick={handleContinue}
        className="w-full py-5 bg-primary text-primary-foreground rounded-2xl disabled:cursor-not-allowed transition-all shadow-lg"
      >
        Continue
      </motion.button>
    </div>
  );
}
