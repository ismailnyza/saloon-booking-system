import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, UserCircle2 } from 'lucide-react';

export function NameInput() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    if (name.trim().length >= 2) {
      navigate('/customer/home');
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
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
            <UserCircle2 className="w-8 h-8 text-primary" />
          </div>
          <h1 className="mb-3">Let’s start with your name</h1>
          <p className="text-muted-foreground">
            This will be shown to the salon when you book
          </p>
        </div>

        <div>
          <label className="text-sm text-muted-foreground mb-2 block">Name</label>
          <input
            ref={inputRef}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter name"
            className="w-full px-5 py-4 bg-input-background rounded-2xl border-2 border-transparent focus:border-primary outline-none transition-all text-lg"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && name.trim().length >= 2) {
                handleSubmit();
              }
            }}
          />
        </div>
      </motion.div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: name.trim().length >= 2 ? 1 : 0.5 }}
        whileTap={{ scale: name.trim().length >= 2 ? 0.98 : 1 }}
        disabled={name.trim().length < 2}
        onClick={handleSubmit}
        className="w-full py-5 bg-primary text-primary-foreground rounded-2xl disabled:cursor-not-allowed transition-all shadow-lg"
      >
        Complete Setup
      </motion.button>
    </div>
  );
}
