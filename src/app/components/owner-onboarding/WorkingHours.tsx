import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, Clock } from 'lucide-react';

export function WorkingHours() {
  const navigate = useNavigate();
  const [openTime, setOpenTime] = useState('09:00');
  const [closeTime, setCloseTime] = useState('18:00');

  useEffect(() => {
    const saved = localStorage.getItem('salonOnboarding');
    if (!saved) {
      navigate('/owner-onboarding/salon-details');
    }
  }, [navigate]);

  const generateTimeOptions = () => {
    const times = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let min = 0; min < 60; min += 30) {
        const timeStr = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
        times.push(timeStr);
      }
    }
    return times;
  };

  const timeOptions = generateTimeOptions();

  const handleSubmit = () => {
    const saved = localStorage.getItem('salonOnboarding');
    if (saved) {
      const data = JSON.parse(saved);
      data.openTime = openTime;
      data.closeTime = closeTime;
      localStorage.setItem('salonOnboarding', JSON.stringify(data));
      navigate('/owner-onboarding/add-barbers');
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
            <div className="text-sm text-muted-foreground">Step 2 of 5</div>
            <h2>Working Hours</h2>
          </div>
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full" style={{ width: '40%' }} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex items-center mb-6">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mr-4">
              <Clock className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h3>Set your schedule</h3>
              <p className="text-sm text-muted-foreground">When is your salon open?</p>
            </div>
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Opening Time</label>
            <select
              value={openTime}
              onChange={(e) => setOpenTime(e.target.value)}
              className="w-full px-5 py-4 bg-input-background rounded-2xl border-2 border-transparent focus:border-primary outline-none transition-all appearance-none cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 1rem center',
                backgroundSize: '1.5rem',
              }}
            >
              {timeOptions.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Closing Time</label>
            <select
              value={closeTime}
              onChange={(e) => setCloseTime(e.target.value)}
              className="w-full px-5 py-4 bg-input-background rounded-2xl border-2 border-transparent focus:border-primary outline-none transition-all appearance-none cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 1rem center',
                backgroundSize: '1.5rem',
              }}
            >
              {timeOptions.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-secondary border border-primary/20 rounded-xl p-4">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-primary mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-muted-foreground">
                These hours apply to all days. You can customize this later in settings.
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="p-6 border-t border-border bg-card">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          className="w-full py-5 bg-primary text-primary-foreground rounded-2xl shadow-lg"
        >
          Next
        </motion.button>
      </div>
    </div>
  );
}
