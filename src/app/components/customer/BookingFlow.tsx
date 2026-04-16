import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Check, Clock, User, Calendar, Info, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '../../api/client';
import { mapBackendServiceToFrontend, mapBackendBarberToFrontend, generateIdempotencyKey } from '../../api/mappers';
import { useAuth } from '../../api/context';
import type { Service, Barber, TimeSlot } from '../../types';

const generateDates = () => {
  const dates = [];
  for (let i = 0; i < 14; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    dates.push(date);
  }
  return dates;
};

export function BookingFlow() {
  const { salonId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [salon, setSalon] = useState<any>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const dates = generateDates();

  useEffect(() => {
    loadSalonData();
  }, [salonId]);

  useEffect(() => {
    if (selectedBarber && selectedService && selectedDate) {
      loadAvailableSlots();
    }
  }, [selectedBarber, selectedService, selectedDate]);

  const loadSalonData = async () => {
    if (!salonId) return;
    
    setIsLoading(true);
    setError(null);
    try {
      // Load salon details
      const salonDetails = await api.getSalon(salonId);
      setSalon(salonDetails);
      
      // Load services
      const servicesResponse = await api.getSalonServices(salonId);
      const mappedServices = servicesResponse.services.map(mapBackendServiceToFrontend);
      setServices(mappedServices);
      
      // Load barbers
      const barbersResponse = await api.getSalonBarbers(salonId);
      const mappedBarbers = barbersResponse.barbers.map(mapBackendBarberToFrontend);
      setBarbers(mappedBarbers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load salon data');
      console.error('Failed to load salon data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadAvailableSlots = async () => {
    if (!selectedBarber || !selectedService || !selectedDate || !salonId) return;
    
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const slotsResponse = await api.getAvailableSlots(
        salonId,
        selectedBarber.id,
        dateStr,
        selectedService.id
      );
      setAvailableSlots(slotsResponse.available_slots || []);
    } catch (err) {
      console.error('Failed to load available slots:', err);
      setAvailableSlots([]);
    }
  };

  const handleNext = async () => {
    if (step === 4) {
      // Create appointment
      if (!user) {
        navigate('/onboarding/phone');
        return;
      }
      
      if (!selectedService || !selectedBarber || !selectedDate || !selectedTime || !salonId) {
        setError('Missing required booking information');
        return;
      }
      
      setIsBooking(true);
      setError(null);
      
      try {
        // Combine date and time
        const dateStr = selectedDate.toISOString().split('T')[0];
        const slotStart = new Date(`${dateStr}T${selectedTime}:00`);
        
        const appointmentData = {
          salon_id: parseInt(salonId),
          barber_user_id: parseInt(selectedBarber.id),
          service_id: parseInt(selectedService.id),
          slot_start: slotStart.toISOString(),
          idempotency_key: generateIdempotencyKey(),
        };
        
        const result = await api.createAppointment(appointmentData);
        navigate(`/customer/confirmation/${result.appointment.id}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create appointment');
        console.error('Failed to create appointment:', err);
      } finally {
        setIsBooking(false);
      }
    } else {
      setStep(step + 1);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return selectedService !== null;
      case 2:
        return selectedBarber !== null;
      case 3:
        return selectedDate !== null && selectedTime !== null;
      case 4:
        return true;
      default:
        return false;
    }
  };

  const stepTitles = ['Select Service', 'Choose Barber', 'Pick Date & Time', 'Confirm & Pay'];
  const bookingFee = 2;

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !salon) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background p-6">
        <AlertCircle className="w-12 h-12 text-destructive mb-4" />
        <h2 className="text-xl font-semibold mb-2">Error</h2>
        <p className="text-muted-foreground text-center mb-6">
          {error || 'Salon not found'}
        </p>
        <button
          onClick={() => navigate(-1)}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Header with Progress */}
      <div className="px-6 pt-6 pb-4 bg-card border-b border-border">
        <div className="flex items-center mb-4">
          <button
            onClick={() => step === 1 ? navigate(-1) : setStep(step - 1)}
            className="mr-4 w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h2 className="mb-1">Book Appointment</h2>
            <p className="text-sm text-muted-foreground">{salon.name}</p>
          </div>
          <div className="text-sm text-muted-foreground">
            Step {step}/4
          </div>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center space-x-2">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-2 flex-1 rounded-full transition-all ${
                s <= step ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>
        
        {/* Step Title */}
        <div className="mt-4 text-center">
          <h3 className="text-primary">{stepTitles[step - 1]}</h3>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {/* Step 1: Select Service */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
               <div className="space-y-3">
                {services.map((service) => (
                  <button
                    key={service.id}
                    onClick={() => setSelectedService(service)}
                    className={`w-full p-5 rounded-2xl border-2 transition-all text-left relative overflow-hidden ${
                      selectedService?.id === service.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border bg-card hover:border-primary/30'
                    }`}
                  >
                    {selectedService?.id === service.id && (
                      <motion.div
                        layoutId="serviceCheck"
                        className="absolute top-4 right-4 w-8 h-8 bg-primary rounded-full flex items-center justify-center"
                      >
                        <Check className="w-5 h-5 text-primary-foreground" />
                      </motion.div>
                    )}
                    <div className="pr-12">
                      <div className="font-medium mb-2">{service.name}</div>
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center text-muted-foreground">
                          <Clock className="w-4 h-4 mr-1.5" />
                          {service.duration} min
                        </div>
                        <div className="text-primary font-medium text-lg">
                          ${service.price}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 2: Choose Barber */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              {/* Next Available Option */}
              <div className="mb-4">
                <button
                  onClick={() => setSelectedBarber({ id: 'next-available', name: 'Next Available', rating: 0, image: '', specialties: [], available: true })}
                  className={`w-full p-5 rounded-2xl border-2 transition-all relative ${
                    selectedBarber?.id === 'next-available'
                      ? 'border-primary bg-primary/5'
                      : 'border-border bg-card hover:border-primary/30'
                  }`}
                >
                  {selectedBarber?.id === 'next-available' && (
                    <motion.div
                      layoutId="barberCheck"
                      className="absolute top-4 right-4 w-8 h-8 bg-primary rounded-full flex items-center justify-center"
                    >
                      <Check className="w-5 h-5 text-primary-foreground" />
                    </motion.div>
                  )}
                  <div className="flex items-center pr-12">
                    <div className="w-14 h-14 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center mr-4">
                      <User className="w-7 h-7 text-primary-foreground" />
                    </div>
                    <div className="text-left">
                      <div className="font-medium mb-1">Next Available</div>
                      <div className="text-sm text-muted-foreground">Get the earliest slot</div>
                    </div>
                  </div>
                </button>
              </div>

              <div className="flex items-center space-x-2 mb-4">
                <div className="h-px flex-1 bg-border"></div>
                <span className="text-sm text-muted-foreground">or choose a barber</span>
                <div className="h-px flex-1 bg-border"></div>
              </div>

              <div className="space-y-3">
                {barbers.map((barber) => (
                  <button
                    key={barber.id}
                    onClick={() => setSelectedBarber(barber)}
                    className={`w-full p-5 rounded-2xl border-2 transition-all relative ${
                      selectedBarber?.id === barber.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border bg-card hover:border-primary/30'
                    }`}
                  >
                    {selectedBarber?.id === barber.id && (
                      <motion.div
                        layoutId="barberCheck"
                        className="absolute top-4 right-4 w-8 h-8 bg-primary rounded-full flex items-center justify-center"
                      >
                        <Check className="w-5 h-5 text-primary-foreground" />
                      </motion.div>
                    )}
                    <div className="flex items-center pr-12">
                      <img
                        src={barber.image}
                        alt={barber.name}
                        className="w-16 h-16 rounded-2xl object-cover mr-4"
                      />
                      <div className="flex-1 text-left">
                        <div className="font-medium mb-1">{barber.name}</div>
                        <div className="flex items-center text-sm mb-1.5">
                          <svg className="w-3.5 h-3.5 fill-warning text-warning mr-1" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          <span className="font-medium">{barber.rating}</span>
                        </div>
                        <div className="text-xs text-muted-foreground">{barber.specialties.join(', ')}</div>
                      </div>
                      {barber.available && (
                        <div className="absolute bottom-4 right-16 flex items-center text-xs text-success bg-success/10 px-2 py-1 rounded-lg">
                          <div className="w-2 h-2 rounded-full bg-success mr-1"></div>
                          Available
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 3: Pick Date & Time */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              {/* Date Selection */}
              <div className="mb-6">
                <h4 className="mb-3 flex items-center">
                  <Calendar className="w-5 h-5 text-primary mr-2" />
                  Select Date
                </h4>
                <div className="flex overflow-x-auto space-x-3 pb-2 -mx-6 px-6">
                  {dates.map((date, index) => {
                    const isSelected = selectedDate?.toDateString() === date.toDateString();
                    const isToday = date.toDateString() === new Date().toDateString();
                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedDate(date)}
                        className={`flex-shrink-0 w-20 p-4 rounded-2xl border-2 transition-all ${
                          isSelected
                            ? 'border-primary bg-primary/5'
                            : 'border-border bg-card hover:border-primary/30'
                        }`}
                      >
                        <div className={`text-xs mb-2 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}>
                          {isToday ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <div className={`text-xl font-medium ${isSelected ? 'text-primary' : ''}`}>
                          {date.getDate()}
                        </div>
                        <div className={`text-xs mt-1 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}>
                          {date.toLocaleDateString('en-US', { month: 'short' })}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slot Selection */}
              {selectedDate && (
                <div>
                  <h4 className="mb-3 flex items-center">
                    <Clock className="w-5 h-5 text-primary mr-2" />
                    Select Time
                  </h4>
                  
                  {/* Legend */}
                  <div className="flex items-center space-x-4 mb-4 p-3 bg-muted/50 rounded-xl text-xs">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-primary rounded mr-2"></div>
                      <span className="text-muted-foreground">Selected</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-card border-2 border-border rounded mr-2"></div>
                      <span className="text-muted-foreground">Available</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-muted rounded mr-2"></div>
                      <span className="text-muted-foreground">Booked</span>
                    </div>
                  </div>

                   <div className="grid grid-cols-3 gap-3">
                    {availableSlots.length === 0 ? (
                      <div className="col-span-3 py-8 text-center text-muted-foreground">
                        <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>No available slots for this date</p>
                        <p className="text-sm mt-1">Try selecting a different date</p>
                      </div>
                    ) : (
                      availableSlots.map((slotISO, index) => {
                        const slotDate = new Date(slotISO);
                        const timeStr = slotDate.toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: false
                        }).replace(':', '');
                        const displayTime = timeStr.match(/.{1,2}/g)?.join(':') || slotISO;
                        
                        return (
                          <motion.button
                            key={index}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSelectedTime(displayTime)}
                            className={`p-4 rounded-2xl border-2 transition-all font-medium relative ${
                              selectedTime === displayTime
                                ? 'border-primary bg-primary text-primary-foreground shadow-lg'
                                : 'border-border bg-card hover:border-primary/50 hover:bg-primary/5'
                            }`}
                          >
                            {selectedTime === displayTime && (
                              <CheckCircle2 className="absolute top-1 right-1 w-4 h-4" />
                            )}
                            <div className="text-sm">{displayTime}</div>
                          </motion.button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Step 4: Confirm & Pay */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              {/* Booking Summary */}
              <div className="bg-card border border-border rounded-2xl p-5 mb-4 shadow-sm">
                <h4 className="mb-4 flex items-center text-muted-foreground text-sm uppercase tracking-wide">
                  <Info className="w-4 h-4 mr-2" />
                  Booking Summary
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-start pb-3 border-b border-border">
                    <div className="text-sm text-muted-foreground">Service</div>
                    <div className="font-medium text-right">{selectedService?.name}</div>
                  </div>
                  <div className="flex justify-between items-start pb-3 border-b border-border">
                    <div className="text-sm text-muted-foreground">Barber</div>
                    <div className="font-medium text-right">{selectedBarber?.name}</div>
                  </div>
                  <div className="flex justify-between items-start pb-3 border-b border-border">
                    <div className="text-sm text-muted-foreground">Date</div>
                    <div className="font-medium text-right">
                      {selectedDate?.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </div>
                  </div>
                  <div className="flex justify-between items-start pb-3 border-b border-border">
                    <div className="text-sm text-muted-foreground">Time</div>
                    <div className="font-medium text-right">{selectedTime}</div>
                  </div>
                  <div className="flex justify-between items-start">
                    <div className="text-sm text-muted-foreground">Duration</div>
                    <div className="font-medium text-right">{selectedService?.duration} min</div>
                  </div>
                </div>
              </div>

              {/* Payment Breakdown */}
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 border-2 border-primary/20 rounded-2xl p-5 mb-4">
                <h4 className="mb-4 flex items-center text-sm uppercase tracking-wide">
                  <svg className="w-5 h-5 text-primary mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Payment Breakdown
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="text-sm">Service Price</div>
                    <div className="font-medium text-lg">${selectedService?.price}</div>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-primary/20">
                    <div className="text-sm flex items-center">
                      Booking Fee
                      <div className="ml-2 w-4 h-4 bg-primary/20 rounded-full flex items-center justify-center">
                        <Info className="w-3 h-3 text-primary" />
                      </div>
                    </div>
                    <div className="text-sm font-medium">${bookingFee}</div>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="font-medium">Pay Now (Online)</div>
                    <div className="text-2xl font-medium text-primary">${bookingFee}</div>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-primary/20">
                    <div className="text-sm text-muted-foreground">Pay at Salon</div>
                    <div className="text-sm font-medium">${selectedService?.price}</div>
                  </div>
                </div>
              </div>

              {/* Important Info */}
              <div className="bg-warning/10 border border-warning/20 rounded-2xl p-4 mb-4">
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-warning mr-3 flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <div className="font-medium text-warning mb-1">Important</div>
                    <p className="text-muted-foreground">
                      The ${bookingFee} booking fee secures your appointment. You can cancel up to 2 hours before for a full refund. Pay the remaining ${selectedService?.price} at the salon after your service.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

       {/* Error Display */}
       {error && (
         <div className="px-6 pt-4">
           <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4">
             <div className="flex items-center">
               <AlertCircle className="w-5 h-5 text-destructive mr-3 flex-shrink-0" />
               <div className="text-sm text-destructive">{error}</div>
             </div>
           </div>
         </div>
       )}

       {/* Fixed CTA Button */}
       <div className="p-6 border-t border-border bg-card">
         <motion.button
           whileTap={{ scale: 0.98 }}
           disabled={!canProceed() || isBooking}
           onClick={handleNext}
           className="w-full py-4 bg-primary text-primary-foreground rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-lg disabled:shadow-none flex items-center justify-center"
         >
           {isBooking ? (
             <>
               <Loader2 className="w-5 h-5 mr-2 animate-spin" />
               Processing...
             </>
           ) : step === 4 ? (
             `Confirm Booking`
           ) : (
             'Continue'
           )}
         </motion.button>
       </div>
    </div>
  );
}
