import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Scissors, Plus, X } from 'lucide-react';

interface Service {
  id: string;
  name: string;
  price: string;
  duration: string;
}

export function AddServices() {
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([
    { id: '1', name: '', price: '', duration: '30' },
  ]);

  useEffect(() => {
    const saved = localStorage.getItem('salonOnboarding');
    if (!saved) {
      navigate('/owner-onboarding/salon-details');
    }
  }, [navigate]);

  const updateService = (id: string, field: keyof Service, value: string) => {
    setServices(services.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const addService = () => {
    const newService: Service = {
      id: Date.now().toString(),
      name: '',
      price: '',
      duration: '30',
    };
    setServices([...services, newService]);
  };

  const removeService = (id: string) => {
    if (services.length > 1) {
      setServices(services.filter(s => s.id !== id));
    }
  };

  const isValid = services.some(
    s => s.name.trim().length >= 2 && s.price.trim().length > 0 && parseInt(s.price) > 0
  );

  const handleSubmit = () => {
    if (isValid) {
      const saved = localStorage.getItem('salonOnboarding');
      if (saved) {
        const data = JSON.parse(saved);
        data.services = services.filter(
          s => s.name.trim().length >= 2 && s.price.trim().length > 0
        ).map(s => ({
          name: s.name,
          price: parseInt(s.price),
          duration: parseInt(s.duration),
        }));
        localStorage.setItem('salonOnboarding', JSON.stringify(data));
        navigate('/owner-onboarding/completion');
      }
    }
  };

  const durationOptions = [
    { value: '15', label: '15 min' },
    { value: '20', label: '20 min' },
    { value: '30', label: '30 min' },
    { value: '45', label: '45 min' },
    { value: '60', label: '1 hour' },
    { value: '90', label: '1.5 hours' },
    { value: '120', label: '2 hours' },
  ];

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
            <div className="text-sm text-muted-foreground">Step 4 of 5</div>
            <h2>Add Services</h2>
          </div>
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full" style={{ width: '80%' }} />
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
              <Scissors className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h3>Your services</h3>
              <p className="text-sm text-muted-foreground">At least one service required</p>
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-card border border-border rounded-2xl p-4"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={service.name}
                      onChange={(e) => updateService(service.id, 'name', e.target.value)}
                      placeholder="Service name (e.g., Haircut)"
                      className="w-full px-4 py-3 bg-input-background rounded-xl border-2 border-transparent focus:border-primary outline-none transition-all"
                    />
                  </div>
                  {services.length > 1 && (
                    <button
                      onClick={() => removeService(service.id)}
                      className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-destructive/10 text-destructive transition-colors flex-shrink-0"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">Price (LKR)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                        Rs.
                      </span>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={service.price}
                        onChange={(e) => updateService(service.id, 'price', e.target.value)}
                        placeholder="500"
                        className="w-full pl-12 pr-4 py-3 bg-input-background rounded-xl border-2 border-transparent focus:border-primary outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">Duration</label>
                    <select
                      value={service.duration}
                      onChange={(e) => updateService(service.id, 'duration', e.target.value)}
                      className="w-full px-4 py-3 bg-input-background rounded-xl border-2 border-transparent focus:border-primary outline-none transition-all appearance-none cursor-pointer"
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                        backgroundRepeat: 'no-repeat',
                        backgroundPosition: 'right 0.5rem center',
                        backgroundSize: '1.25rem',
                      }}
                    >
                      {durationOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <button
            onClick={addService}
            className="w-full py-4 border-2 border-dashed border-border rounded-2xl text-muted-foreground hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Another Service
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
