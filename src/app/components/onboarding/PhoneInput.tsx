import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, Phone } from 'lucide-react';

export function PhoneInput() {
  const navigate = useNavigate();
  const [phoneNumber, setPhoneNumber] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    if (phoneNumber.length === 9 && phoneNumber.startsWith('7')) {
      navigate('/onboarding/otp', { state: { phone: '+94' + phoneNumber } });
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 9) {
      setPhoneNumber(value);
    }
  };

  const formatPhoneDisplay = (value: string) => {
    if (value.length <= 2) return value;
    if (value.length <= 5) return `${value.slice(0, 2)} ${value.slice(2)}`;
    return `${value.slice(0, 2)} ${value.slice(2, 5)} ${value.slice(5)}`;
  };

  const isValidNumber = phoneNumber.length === 9 && phoneNumber.startsWith('7');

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
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
            <Phone className="w-8 h-8 text-primary" />
          </div>
          <h1 className="mb-3">Enter your phone number</h1>
          <p className="text-muted-foreground">
            We'll send you a verification code via SMS
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Mobile Number</label>
            <div className="flex gap-3">
              <div className="w-24 px-4 py-4 bg-muted rounded-2xl border-2 border-border flex items-center justify-center">
                <span className="text-lg font-medium">+94</span>
              </div>
              <input
                ref={inputRef}
                type="tel"
                inputMode="numeric"
                value={formatPhoneDisplay(phoneNumber)}
                onChange={handlePhoneChange}
                placeholder="77 123 4567"
                className="flex-1 px-5 py-4 bg-input-background rounded-2xl border-2 border-transparent focus:border-primary outline-none transition-all text-lg"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && isValidNumber) {
                    handleSubmit();
                  }
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2 ml-1">
              Enter your 9-digit mobile number
            </p>
          </div>
        </div>
      </motion.div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: isValidNumber ? 1 : 0.5 }}
        whileTap={{ scale: isValidNumber ? 0.98 : 1 }}
        disabled={!isValidNumber}
        onClick={handleSubmit}
        className="w-full py-5 bg-primary text-primary-foreground rounded-2xl disabled:cursor-not-allowed transition-all shadow-lg"
      >
        Continue
      </motion.button>
    </div>
  );
}
