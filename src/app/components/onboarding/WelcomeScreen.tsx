import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Scissors } from 'lucide-react';

export function WelcomeScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col justify-between p-6 pb-8 bg-background">
      <div className="flex-1 flex flex-col justify-center items-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
          className="mb-8"
        >
          <div className="w-24 h-24 bg-primary rounded-3xl flex items-center justify-center mb-6 mx-auto shadow-lg">
            <Scissors className="w-12 h-12 text-primary-foreground" />
          </div>
          <h1 className="text-center mb-3">SalonBook</h1>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center max-w-xs"
        >
          <p className="text-xl text-foreground mb-2">
            Book your haircut.
          </p>
          <p className="text-xl text-foreground mb-2">
            Skip the wait.
          </p>
          <p className="text-sm text-muted-foreground mt-4">
            Find nearby salons and book appointments instantly
          </p>
        </motion.div>
      </div>

      <motion.button
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate('/onboarding/phone')}
        className="w-full py-5 bg-primary text-primary-foreground rounded-2xl shadow-lg"
      >
        Get Started
      </motion.button>
    </div>
  );
}
