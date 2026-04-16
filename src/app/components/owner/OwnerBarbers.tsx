import { useNavigate } from 'react-router';
import { ArrowLeft, Calendar, Users, Star, ToggleLeft, ToggleRight } from 'lucide-react';
import { motion } from 'motion/react';
import { mockSalons } from '../../data/mockData';
import { useState } from 'react';

export function OwnerBarbers() {
  const navigate = useNavigate();
  const salon = mockSalons[0];
  const [barberAvailability, setBarberAvailability] = useState(
    salon.barbers.reduce((acc, barber) => {
      acc[barber.id] = barber.available;
      return acc;
    }, {} as Record<string, boolean>)
  );

  const toggleAvailability = (barberId: string) => {
    setBarberAvailability(prev => ({
      ...prev,
      [barberId]: !prev[barberId],
    }));
  };

  return (
    <div className="flex-1 flex flex-col bg-background">
      <div className="px-6 pt-6 pb-4 bg-card border-b border-border">
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate('/owner/dashboard')}
            className="mr-4 w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2>Manage Barbers</h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          {salon.barbers.map((barber, index) => (
            <motion.div
              key={barber.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-card border border-border rounded-2xl p-5"
            >
              <div className="flex items-start mb-4">
                <img
                  src={barber.image}
                  alt={barber.name}
                  className="w-16 h-16 rounded-xl object-cover mr-4"
                />
                <div className="flex-1">
                  <h4 className="mb-1">{barber.name}</h4>
                  <div className="flex items-center text-sm mb-2">
                    <Star className="w-3.5 h-3.5 fill-warning text-warning mr-1" />
                    <span className="font-medium">{barber.rating}</span>
                    <span className="text-muted-foreground ml-1">rating</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {barber.specialties.join(' • ')}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted rounded-xl">
                  <span className="text-sm">Available Today</span>
                  <button
                    onClick={() => toggleAvailability(barber.id)}
                    className="transition-colors"
                  >
                    {barberAvailability[barber.id] ? (
                      <ToggleRight className="w-10 h-10 text-success" />
                    ) : (
                      <ToggleLeft className="w-10 h-10 text-muted-foreground" />
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button className="py-2.5 border border-border rounded-xl text-sm hover:bg-muted transition-colors">
                    View Schedule
                  </button>
                  <button className="py-2.5 border border-border rounded-xl text-sm hover:bg-muted transition-colors">
                    Edit Details
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="w-full mt-6 py-4 border-2 border-dashed border-border rounded-2xl text-muted-foreground hover:border-primary hover:text-primary transition-colors"
        >
          + Add New Barber
        </motion.button>
      </div>

      <div className="p-4 border-t border-border bg-card">
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => navigate('/owner/dashboard')}
            className="flex flex-col items-center py-3 text-muted-foreground"
          >
            <Calendar className="w-5 h-5 mb-1" />
            <span className="text-xs">Dashboard</span>
          </button>
          <button
            onClick={() => navigate('/owner/calendar')}
            className="flex flex-col items-center py-3 text-muted-foreground"
          >
            <Calendar className="w-5 h-5 mb-1" />
            <span className="text-xs">Calendar</span>
          </button>
          <button
            onClick={() => navigate('/owner/barbers')}
            className="flex flex-col items-center py-3 text-primary"
          >
            <Users className="w-5 h-5 mb-1" />
            <span className="text-xs">Barbers</span>
          </button>
        </div>
      </div>
    </div>
  );
}
