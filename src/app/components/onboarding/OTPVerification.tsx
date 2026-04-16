import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, Shield, Loader2 } from 'lucide-react';

export function OTPVerification() {
  const navigate = useNavigate();
  const location = useLocation();
  const phone = location.state?.phone || '+1234567890';

  const [otp, setOtp] = useState(['', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  useEffect(() => {
    inputRefs[0].current?.focus();
  }, []);

  useEffect(() => {
    if (otp.every(digit => digit !== '')) {
      verifyOTP();
    }
  }, [otp]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value[value.length - 1];
    }

    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    if (value && index < 3) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    const newOtp = pastedData.split('').concat(['', '', '', '']).slice(0, 4);
    setOtp(newOtp);

    if (pastedData.length === 4) {
      inputRefs[3].current?.focus();
    } else if (pastedData.length > 0) {
      inputRefs[Math.min(pastedData.length, 3)].current?.focus();
    }
  };

  const verifyOTP = async () => {
    setIsVerifying(true);
    setError('');

    await new Promise(resolve => setTimeout(resolve, 1500));

    const otpValue = otp.join('');
    if (otpValue === '1234') {
      navigate('/onboarding/user-type');
    } else {
      setError('Invalid code. Please try again.');
      setOtp(['', '', '', '']);
      inputRefs[0].current?.focus();
    }
    setIsVerifying(false);
  };

  const resendOTP = () => {
    setOtp(['', '', '', '']);
    setError('');
    inputRefs[0].current?.focus();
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
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="mb-3">Verify your number</h1>
          <p className="text-muted-foreground">
            Enter the 4-digit code sent to <span className="text-foreground font-medium">{phone}</span>
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            (Use code: 1234 for demo)
          </p>
        </div>

        <div className="mb-6">
          <div className="flex justify-between gap-3 mb-4">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={inputRefs[index]}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                disabled={isVerifying}
                className={`w-full aspect-square text-center text-2xl font-medium bg-input-background rounded-2xl border-2 transition-all outline-none ${
                  digit
                    ? 'border-primary bg-primary/5'
                    : error
                    ? 'border-destructive'
                    : 'border-transparent'
                } focus:border-primary disabled:opacity-50`}
              />
            ))}
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center text-sm text-destructive"
            >
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </motion.div>
          )}

          {isVerifying && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center text-sm text-muted-foreground"
            >
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Verifying...
            </motion.div>
          )}
        </div>

        <div className="text-center">
          <button
            onClick={resendOTP}
            disabled={isVerifying}
            className="text-primary hover:underline disabled:opacity-50"
          >
            Didn't receive code? Resend
          </button>
        </div>
      </motion.div>
    </div>
  );
}
