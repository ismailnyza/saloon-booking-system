export type UserType = 'customer' | 'owner';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: UserType;
  salonId?: string;
  barberStatus?: string; // "active", "unavailable", "on_leave"
}

export interface Salon {
  id: string;
  name: string;
  address: string;
  rating: number;
  reviewCount: number;
  distance: number;
  image: string;
  services: Service[];
  barbers: Barber[];
  openTime: string;
  closeTime: string;
}

export interface Service {
  id: string;
  name: string;
  duration: number;
  price: number;
}

export interface Barber {
  id: string;
  name: string;
  image: string;
  rating: number;
  specialties: string[];
  available: boolean;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export interface Booking {
  id: string;
  salonId: string;
  salonName: string;
  barberId: string;
  barberName: string;
  serviceId: string;
  serviceName: string;
  date: string;
  time: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  price: number;
  bookingFee: number;
  customerId: string;
  customerName: string;
  customerPhone: string;
}
