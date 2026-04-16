import { useParams, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, MapPin, Star, Clock, ChevronRight } from 'lucide-react';
import { mockSalons } from '../../data/mockData';

export function SalonDetail() {
  const { salonId } = useParams();
  const navigate = useNavigate();
  const salon = mockSalons.find(s => s.id === salonId);

  if (!salon) {
    return <div>Salon not found</div>;
  }

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Hero Image with Back Button */}
      <div className="relative">
        <img
          src={salon.image}
          alt={salon.name}
          className="w-full h-64 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <button
          onClick={() => navigate(-1)}
          className="absolute top-6 left-6 w-11 h-11 bg-white/95 backdrop-blur rounded-2xl flex items-center justify-center shadow-lg hover:bg-white active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        
        {/* Salon Name and Rating Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <h1 className="mb-2 text-white">{salon.name}</h1>
          <div className="flex items-center space-x-4">
            <div className="flex items-center bg-white/20 backdrop-blur px-3 py-1.5 rounded-xl">
              <Star className="w-4 h-4 fill-warning text-warning mr-1.5" />
              <span className="font-medium">{salon.rating}</span>
              <span className="text-white/80 ml-1">({salon.reviewCount})</span>
            </div>
            <div className="flex items-center text-sm">
              <MapPin className="w-4 h-4 mr-1.5" />
              {salon.distance} km away
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-24">
        {/* Location & Hours Card */}
        <div className="p-6">
          <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
            <div className="flex items-start mb-3">
              <MapPin className="w-5 h-5 text-primary mr-3 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="text-sm text-muted-foreground mb-1">Address</div>
                <div className="text-sm font-medium">{salon.address}</div>
              </div>
            </div>
            <div className="flex items-center pt-3 border-t border-border">
              <Clock className="w-5 h-5 text-primary mr-3 flex-shrink-0" />
              <div className="flex-1">
                <div className="text-sm text-muted-foreground mb-1">Hours</div>
                <div className="text-sm font-medium">
                  {salon.openTime} - {salon.closeTime}
                </div>
              </div>
              <div className="text-xs text-success bg-success/10 px-2 py-1 rounded-lg">
                Open Now
              </div>
            </div>
          </div>
        </div>

        {/* Services Section */}
        <div className="px-6 pb-6">
          <h3 className="mb-4 text-sm text-muted-foreground uppercase tracking-wide">Services</h3>
          <div className="space-y-3">
            {salon.services.map((service) => (
              <motion.div
                key={service.id}
                whileHover={{ scale: 1.01 }}
                className="flex justify-between items-center p-4 bg-card rounded-2xl border border-border shadow-sm"
              >
                <div className="flex-1">
                  <div className="font-medium mb-1.5">{service.name}</div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="w-3.5 h-3.5 mr-1" />
                    {service.duration} min
                  </div>
                </div>
                <div className="text-lg font-medium text-primary">${service.price}</div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Barbers Section */}
        <div className="px-6 pb-6">
          <h3 className="mb-4 text-sm text-muted-foreground uppercase tracking-wide">Our Barbers</h3>
          <div className="space-y-3">
            {salon.barbers.map((barber) => (
              <motion.div
                key={barber.id}
                whileHover={{ scale: 1.01 }}
                className="flex items-center p-4 bg-card rounded-2xl border border-border shadow-sm"
              >
                <img
                  src={barber.image}
                  alt={barber.name}
                  className="w-16 h-16 rounded-2xl object-cover mr-4"
                />
                <div className="flex-1">
                  <div className="font-medium mb-1.5">{barber.name}</div>
                  <div className="flex items-center text-sm mb-1.5">
                    <Star className="w-3.5 h-3.5 fill-warning text-warning mr-1" />
                    <span className="font-medium">{barber.rating}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {barber.specialties.join(', ')}
                  </div>
                </div>
                {barber.available && (
                  <div className="flex items-center text-xs text-success bg-success/10 px-3 py-1.5 rounded-xl font-medium">
                    <div className="w-2 h-2 rounded-full bg-success mr-1.5"></div>
                    Available
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Fixed Book Button */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent border-t border-border max-w-md mx-auto">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate(`/customer/booking/${salon.id}`)}
          className="w-full py-4 bg-primary text-primary-foreground rounded-2xl shadow-lg hover:bg-primary/90 transition-colors font-medium flex items-center justify-center"
        >
          Book Appointment
          <ChevronRight className="w-5 h-5 ml-2" />
        </motion.button>
      </div>
    </div>
  );
}