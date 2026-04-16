import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';

export function LoginScreen() {
  const [userType, setUserType] = useState<'customer' | 'owner' | null>(null);
  const navigate = useNavigate();

  const handleLogin = () => {
    if (userType === 'customer') {
      navigate('/customer/home');
    } else if (userType === 'owner') {
      navigate('/owner/dashboard');
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-6 pb-8">
      <div className="flex-1 flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-12">
            <div className="w-20 h-20 bg-primary rounded-3xl mx-auto mb-6 flex items-center justify-center">
              <svg className="w-10 h-10 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" />
              </svg>
            </div>
            <h1 className="mb-3">SalonBook</h1>
            <p className="text-muted-foreground text-sm">
              Skip the wait. Book your appointment instantly.
            </p>
          </div>

          <div className="space-y-3 mb-8">
            <button
              onClick={() => setUserType('customer')}
              className={`w-full p-5 rounded-2xl border-2 transition-all ${
                userType === 'customer'
                  ? 'border-primary bg-secondary'
                  : 'border-border bg-card'
              }`}
            >
              <div className="flex items-center">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 ${
                  userType === 'customer' ? 'bg-primary' : 'bg-muted'
                }`}>
                  <svg className={`w-6 h-6 ${userType === 'customer' ? 'text-primary-foreground' : 'text-muted-foreground'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="text-left flex-1">
                  <div className="font-medium">I'm a Customer</div>
                  <div className="text-sm text-muted-foreground">Book appointments</div>
                </div>
                {userType === 'customer' && (
                  <svg className="w-6 h-6 text-primary" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </button>

            <button
              onClick={() => setUserType('owner')}
              className={`w-full p-5 rounded-2xl border-2 transition-all ${
                userType === 'owner'
                  ? 'border-primary bg-secondary'
                  : 'border-border bg-card'
              }`}
            >
              <div className="flex items-center">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 ${
                  userType === 'owner' ? 'bg-primary' : 'bg-muted'
                }`}>
                  <svg className={`w-6 h-6 ${userType === 'owner' ? 'text-primary-foreground' : 'text-muted-foreground'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="text-left flex-1">
                  <div className="font-medium">I'm a Salon Owner</div>
                  <div className="text-sm text-muted-foreground">Manage bookings</div>
                </div>
                {userType === 'owner' && (
                  <svg className="w-6 h-6 text-primary" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </button>
          </div>
        </motion.div>
      </div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: userType ? 1 : 0.5 }}
        disabled={!userType}
        onClick={handleLogin}
        className="w-full py-4 bg-primary text-primary-foreground rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
      >
        Continue
      </motion.button>
    </div>
  );
}
