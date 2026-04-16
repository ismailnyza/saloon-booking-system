import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, Building2 } from 'lucide-react';

export function SalonDetails() {
  const navigate = useNavigate();
  const [salonName, setSalonName] = useState('');
  const [address, setAddress] = useState('');
  const [googleLocation, setGoogleLocation] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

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

  const isValid = salonName.trim().length >= 2 &&
                  address.trim().length >= 5 &&
                  phoneNumber.length === 9 &&
                  phoneNumber.startsWith('7');

  const handleSubmit = () => {
    if (isValid) {
      const salonData = {
        salonName,
        address,
        googleLocation,
        phoneNumber: '+94' + phoneNumber,
      };
      localStorage.setItem('salonOnboarding', JSON.stringify(salonData));
      navigate('/owner-onboarding/working-hours');
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-background">
      <div className="px-6 pt-6 pb-4 bg-card border-b border-border">
        <div className="flex items-center mb-4">
          <button
            onClick={() => navigate(-1)}
            className="mr-4 w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <div className="text-sm text-muted-foreground">Step 1 of 5</div>
            <h2>Salon Details</h2>
          </div>
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full" style={{ width: '20%' }} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="flex items-center mb-6">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mr-4">
              <Building2 className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h3>Tell us about your salon</h3>
              <p className="text-sm text-muted-foreground">You can edit this later</p>
            </div>
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Salon Name *</label>
            <input
              ref={nameInputRef}
              type="text"
              value={salonName}
              onChange={(e) => setSalonName(e.target.value)}
              placeholder="Elite Cuts"
              className="w-full px-5 py-4 bg-input-background rounded-2xl border-2 border-transparent focus:border-primary outline-none transition-all"
            />
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Address *</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 Main Street, Colombo 03"
              className="w-full px-5 py-4 bg-input-background rounded-2xl border-2 border-transparent focus:border-primary outline-none transition-all"
            />
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Google Maps Link (Optional)</label>
            <input
              type="url"
              value={googleLocation}
              onChange={(e) => setGoogleLocation(e.target.value)}
              placeholder="https://maps.google.com/..."
              className="w-full px-5 py-4 bg-input-background rounded-2xl border-2 border-transparent focus:border-primary outline-none transition-all"
            />
            <p className="text-xs text-muted-foreground mt-2 ml-1">
              Helps customers find you easily
            </p>
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Contact Number *</label>
            <div className="flex gap-3">
              <div className="w-24 px-4 py-4 bg-muted rounded-2xl border-2 border-border flex items-center justify-center">
                <span className="text-lg font-medium">+94</span>
              </div>
              <input
                type="tel"
                inputMode="numeric"
                value={formatPhoneDisplay(phoneNumber)}
                onChange={handlePhoneChange}
                placeholder="77 123 4567"
                className="flex-1 px-5 py-4 bg-input-background rounded-2xl border-2 border-transparent focus:border-primary outline-none transition-all"
              />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="p-6 border-t border-border bg-card">
        <motion.button
          whileTap={{ scale: isValid ? 0.98 : 1 }}
          disabled={!isValid}
          onClick={handleSubmit}
          className="w-full py-5 bg-primary text-primary-foreground rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
        >
          Next
        </motion.button>
      </div>
    </div>
  );
}
