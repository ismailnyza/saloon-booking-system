import { Salon, Service, Barber, Booking, User } from '../types';

// Default values for fields not provided by backend
const DEFAULT_SALON_IMAGE = 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&h=300&fit=crop';
const DEFAULT_BARBER_IMAGE = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop';
const DEFAULT_RATING = 4.5;
const DEFAULT_REVIEW_COUNT = 100;

export function mapBackendSalonToFrontend(backendSalon: any, services: any[] = [], barbers: any[] = []): Salon {
  // Parse opening hours to extract open/close times
  const { openTime, closeTime } = parseOpeningHours(backendSalon.opening_hours);

  return {
    id: backendSalon.id.toString(),
    name: backendSalon.name,
    address: `${backendSalon.address}, ${backendSalon.city}`,
    rating: DEFAULT_RATING,
    reviewCount: DEFAULT_REVIEW_COUNT,
    distance: backendSalon.distance_km || 0,
    image: DEFAULT_SALON_IMAGE,
    services: services.map(mapBackendServiceToFrontend),
    barbers: barbers.map(mapBackendBarberToFrontend),
    openTime,
    closeTime,
  };
}

export function mapBackendServiceToFrontend(backendService: any): Service {
  return {
    id: backendService.id.toString(),
    name: backendService.name,
    duration: (backendService.slot_units || 2) * 15, // Convert slot units to minutes (15 min per slot)
    price: backendService.price_cents / 100, // Convert cents to dollars/currency units
  };
}

export function mapBackendBarberToFrontend(backendBarber: any): Barber {
  return {
    id: backendBarber.user_id.toString(),
    name: backendBarber.profile?.name || 'Barber',
    image: DEFAULT_BARBER_IMAGE,
    rating: DEFAULT_RATING,
    specialties: ['Haircut', 'Styling'], // Default specialties
    available: true, // Will need to check availability separately
  };
}

export function mapBackendAppointmentToBooking(backendAppointment: any): Booking {
  const slotStart = new Date(backendAppointment.slot_start);
  const slotEnd = new Date(backendAppointment.slot_end);
  
  // Convert status
  let status: 'upcoming' | 'completed' | 'cancelled' = 'upcoming';
  if (backendAppointment.status === 'completed') {
    status = 'completed';
  } else if (backendAppointment.status.includes('cancelled')) {
    status = 'cancelled';
  }

  return {
    id: backendAppointment.id.toString(),
    salonId: backendAppointment.salon_id.toString(),
    salonName: backendAppointment.salon_name || 'Salon',
    barberId: backendAppointment.barber_user_id?.toString() || '',
    barberName: 'Barber', // Would need to fetch barber details
    serviceId: backendAppointment.service_id.toString(),
    serviceName: backendAppointment.service_name || 'Service',
    date: slotStart.toISOString().split('T')[0],
    time: formatTime(slotStart),
    status,
    price: backendAppointment.price_cents / 100,
    bookingFee: 0, // Not supported by backend yet
    customerId: backendAppointment.booked_by_user_id?.toString() || '',
    customerName: 'Customer', // Would need to fetch customer details
    customerPhone: '', // Would need to fetch customer details
  };
}

export function mapBackendUserToFrontend(backendUser: any): User {
  return {
    id: backendUser.id.toString(),
    name: backendUser.profile?.name || '',
    email: backendUser.profile?.email || '',
    phone: backendUser.phone,
    type: backendUser.role === 'owner' ? 'owner' : 'customer',
    salonId: undefined, // Not provided by backend
    barberStatus: backendUser.barber_status,
  };
}

// Helper functions
function parseOpeningHours(openingHours: string): { openTime: string; closeTime: string } {
  // Simple parsing - in real app, would need more robust parsing
  // Example format: "Mon-Sat 09:00-21:00, Sun 10:00-18:00"
  const defaultOpen = '09:00';
  const defaultClose = '21:00';
  
  try {
    // Extract first time range
    const timeMatch = openingHours.match(/(\d{1,2}:\d{2})-(\d{1,2}:\d{2})/);
    if (timeMatch) {
      return {
        openTime: timeMatch[1],
        closeTime: timeMatch[2],
      };
    }
  } catch {
    // Fallback to defaults
  }
  
  return {
    openTime: defaultOpen,
    closeTime: defaultClose,
  };
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).replace(':', '');
}

// Utility function to generate unique idempotency key
export function generateIdempotencyKey(prefix: string = 'appt'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}