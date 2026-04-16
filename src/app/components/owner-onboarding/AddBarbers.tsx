import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Users, Plus, X, ToggleLeft, ToggleRight } from 'lucide-react';

interface Barber {
  id: string;
  name: string;
  active: boolean;
}

export function AddBarbers() {
  const navigate = useNavigate();
  const [barbers, setBarbers] = useState<Barber[]>([
    { id: '1', name: '', active: true },
  ]);
  const [currentInput, setCurrentInput] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('salonOnboarding');
    if (!saved) {
      navigate('/owner-onboarding/salon-details');
    }
  }, [navigate]);

  const updateBarberName = (id: string, name: string) => {
    setBarbers(barbers.map(b => b.id === id ? { ...b, name } : b));
  };

  const toggleBarberActive = (id: string) => {
    setBarbers(barbers.map(b => b.id === id ? { ...b, active: !b.active } : b));
  };

  const addBarber = () => {
    const newBarber: Barber = {
      id: Date.now().toString(),
      name: '',
      active: true,
    };
    setBarbers([...barbers, newBarber]);
  };

  const removeBarber = (id: string) => {
    if (barbers.length > 1) {
      setBarbers(barbers.filter(b => b.id !== id));
    }
  };

  const isValid = barbers.some(b => b.name.trim().length >= 2);

  const handleSubmit = () => {
    if (isValid) {
      const saved = localStorage.getItem('salonOnboarding');
      if (saved) {
        const data = JSON.parse(saved);
        data.barbers = barbers.filter(b => b.name.trim().length >= 2);
        localStorage.setItem('salonOnboarding', JSON.stringify(data));
        navigate('/owner-onboarding/add-services');
      }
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
            <div className="text-sm text-muted-foreground">Step 3 of 5</div>
            <h2>Add Barbers</h2>
          </div>
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full" style={{ width: '60%' }} />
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
              <Users className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h3>Add your team</h3>
              <p className="text-sm text-muted-foreground">At least one barber required</p>
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            {barbers.map((barber, index) => (
              <motion.div
                key={barber.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-card border border-border rounded-2xl p-4"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={barber.name}
                      onChange={(e) => updateBarberName(barber.id, e.target.value)}
                      placeholder={`Barber ${index + 1} name`}
                      className="w-full px-4 py-3 bg-input-background rounded-xl border-2 border-transparent focus:border-primary outline-none transition-all"
                    />
                  </div>
                  {barbers.length > 1 && (
                    <button
                      onClick={() => removeBarber(barber.id)}
                      className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-destructive/10 text-destructive transition-colors flex-shrink-0"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between px-2">
                  <span className="text-sm text-muted-foreground">Available for bookings</span>
                  <button
                    onClick={() => toggleBarberActive(barber.id)}
                    className="transition-colors"
                  >
                    {barber.active ? (
                      <ToggleRight className="w-10 h-10 text-success" />
                    ) : (
                      <ToggleLeft className="w-10 h-10 text-muted-foreground" />
                    )}
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <button
            onClick={addBarber}
            className="w-full py-4 border-2 border-dashed border-border rounded-2xl text-muted-foreground hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Another Barber
          </button>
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
