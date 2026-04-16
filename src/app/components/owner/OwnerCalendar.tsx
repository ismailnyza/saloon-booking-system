import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Calendar, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { mockOwnerBookings } from '../../data/mockData';

export function OwnerCalendar() {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date(2026, 3, 2));
  const [selectedDate, setSelectedDate] = useState(new Date(2026, 3, 2));

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getBookingsForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    return mockOwnerBookings.filter(b => b.date === dateString && b.status === 'upcoming');
  };

  const days = getDaysInMonth(currentDate);
  const selectedDateBookings = getBookingsForDate(selectedDate);

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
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
          <h2>Calendar</h2>
        </div>

        <div className="flex items-center justify-between mb-4">
          <button
            onClick={previousMonth}
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h3>
            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h3>
          <button
            onClick={nextMonth}
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
            <div key={day} className="text-center text-xs text-muted-foreground py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} />;
            }

            const isSelected = selectedDate.toDateString() === day.toDateString();
            const isToday = new Date().toDateString() === day.toDateString();
            const bookingsCount = getBookingsForDate(day).length;

            return (
              <button
                key={index}
                onClick={() => setSelectedDate(day)}
                className={`aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all ${
                  isSelected
                    ? 'bg-primary text-primary-foreground'
                    : isToday
                    ? 'bg-secondary text-secondary-foreground border border-primary'
                    : 'hover:bg-muted'
                }`}
              >
                <span className="text-sm">{day.getDate()}</span>
                {bookingsCount > 0 && (
                  <div className={`w-1 h-1 rounded-full mt-1 ${
                    isSelected ? 'bg-primary-foreground' : 'bg-primary'
                  }`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-4">
          <h3>
            {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </h3>
          <div className="text-sm text-muted-foreground">
            {selectedDateBookings.length} {selectedDateBookings.length === 1 ? 'appointment' : 'appointments'}
          </div>
        </div>

        {selectedDateBookings.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">No appointments on this day</p>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedDateBookings.map((booking, index) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-card border border-border rounded-2xl p-4"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-medium mb-1">{booking.customerName}</div>
                    <div className="text-sm text-muted-foreground">{booking.serviceName}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-primary">{booking.time}</div>
                    <div className="text-sm text-muted-foreground">${booking.price}</div>
                  </div>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Users className="w-4 h-4 mr-1.5" />
                  {booking.barberName}
                </div>
              </motion.div>
            ))}
          </div>
        )}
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
            className="flex flex-col items-center py-3 text-primary"
          >
            <Calendar className="w-5 h-5 mb-1" />
            <span className="text-xs">Calendar</span>
          </button>
          <button
            onClick={() => navigate('/owner/barbers')}
            className="flex flex-col items-center py-3 text-muted-foreground"
          >
            <Users className="w-5 h-5 mb-1" />
            <span className="text-xs">Barbers</span>
          </button>
        </div>
      </div>
    </div>
  );
}
