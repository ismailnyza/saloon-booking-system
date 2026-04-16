const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export interface ApiError {
  error: string;
}

export class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || API_BASE_URL;
    this.loadToken();
  }

  private loadToken() {
    this.token = localStorage.getItem('auth_token');
  }

  private saveToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}`;
      try {
        const errorData: ApiError = await response.json();
        errorMessage = errorData.error || errorMessage;
      } catch {
        // Ignore JSON parsing errors
      }
      throw new Error(errorMessage);
    }

    // Some endpoints return empty responses
    if (response.status === 204 || response.headers.get('content-length') === '0') {
      return {} as T;
    }

    return response.json();
  }

  // Auth endpoints
  async registerPhone(phone: string) {
    return this.request<{ message: string; user: any }>('/auth/register-phone', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });
  }

  async loginPhone(phone: string) {
    const result = await this.request<{ message: string; token: string; user: any }>('/auth/login-phone', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });
    if (result.token) {
      this.saveToken(result.token);
    }
    return result;
  }

  async getMe() {
    return this.request<any>('/me');
  }

  async createProfile(profile: { name: string; email?: string; city?: string }) {
    return this.request<{ message: string; user: any }>('/account/create-profile', {
      method: 'POST',
      body: JSON.stringify(profile),
    });
  }

  // Public endpoints
  async getPublicSalons(city?: string, area?: string, lat?: number, lng?: number) {
    const params = new URLSearchParams();
    if (city) params.append('city', city);
    if (area) params.append('area', area);
    if (lat) params.append('lat', lat.toString());
    if (lng) params.append('lng', lng.toString());
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<{ salons: any[] }>(`/salons${query}`);
  }

  async getSalon(id: string | number) {
    return this.request<any>(`/salons/${id}`);
  }

  async getSalonServices(salonId: string | number) {
    return this.request<{ services: any[] }>(`/salons/${salonId}/services`);
  }

  async getSalonBarbers(salonId: string | number) {
    return this.request<{ salon_id: number; barbers: any[] }>(`/salons/${salonId}/barbers`);
  }

  async getBarberServices(salonId: string | number, barberUserId: string | number) {
    return this.request<{ services: any[] }>(`/salons/${salonId}/barbers/${barberUserId}/services`);
  }

  async getAvailableSlots(
    salonId: string | number,
    barberUserId: string | number,
    date: string,
    serviceId: string | number
  ) {
    const params = new URLSearchParams({
      date,
      service_id: serviceId.toString(),
    });
    return this.request<{
      salon_id: number;
      barber_user_id: number;
      date: string;
      slot_duration: string;
      available_slots: string[];
    }>(`/salons/${salonId}/barbers/${barberUserId}/slots?${params.toString()}`);
  }

  // Customer booking endpoints
  async createAppointment(data: {
    salon_id: number;
    barber_user_id: number;
    service_id: number;
    slot_start: string;
    idempotency_key?: string;
  }) {
    const headers: HeadersInit = {};
    if (data.idempotency_key) {
      headers['Idempotency-Key'] = data.idempotency_key;
    }

    return this.request<{ message: string; appointment: any }>('/appointments', {
      method: 'POST',
      body: JSON.stringify(data),
      headers,
    });
  }

  async getMyAppointments() {
    return this.request<{ appointments: any[] }>('/appointments/mine');
  }

  async cancelAppointment(appointmentId: string | number, idempotencyKey?: string) {
    const headers: HeadersInit = {};
    if (idempotencyKey) {
      headers['Idempotency-Key'] = idempotencyKey;
    }

    return this.request<{ message: string; appointment: any }>(`/appointments/${appointmentId}/cancel`, {
      method: 'POST',
      headers,
    });
  }

  // Owner endpoints (simplified for now)
  async createSalon(data: any) {
    return this.request<{ message: string; salon: any }>('/owner/salons', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getOwnerSalons() {
    return this.request<{ salons: any[] }>('/owner/salons');
  }

  async getOwnerAppointments() {
    return this.request<{ appointments: any[] }>('/owner/appointments');
  }

  // New features
  async blockSlot(salonId: string | number, barberUserId: string | number, data: { slot_start: string; reason: string; type?: string }) {
    return this.request<{ message: string; blocked_slot: any }>(`/owner/salons/${salonId}/barbers/${barberUserId}/blocked-slots`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async unblockSlot(salonId: string | number, barberUserId: string | number, slotStart: string) {
    return this.request<{ message: string }>(`/owner/salons/${salonId}/barbers/${barberUserId}/blocked-slots/remove`, {
      method: 'POST',
      body: JSON.stringify({ slot_start: slotStart }),
    });
  }

  async updateBarberStatus(salonId: string | number, barberUserId: string | number, status: string) {
    return this.request<{ message: string; barber: any }>(`/owner/salons/${salonId}/barbers/${barberUserId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // Appointment status transitions
  async getAppointment(appointmentId: string | number) {
    return this.request<any>(`/appointments/${appointmentId}`);
  }

  async checkInAppointment(appointmentId: string | number) {
    return this.request<{ message: string; appointment: any }>(`/appointments/${appointmentId}/check-in`, {
      method: 'POST',
    });
  }

  async startAppointment(appointmentId: string | number) {
    return this.request<{ message: string; appointment: any }>(`/appointments/${appointmentId}/start`, {
      method: 'POST',
    });
  }

  async markNoShowAppointment(appointmentId: string | number) {
    return this.request<{ message: string; appointment: any }>(`/appointments/${appointmentId}/mark-no-show`, {
      method: 'POST',
    });
  }

  async completeAppointment(appointmentId: string | number) {
    return this.request<{ message: string; appointment: any }>(`/appointments/${appointmentId}/complete`, {
      method: 'POST',
    });
  }

  async reassignBarber(appointmentId: string | number, newBarberUserId: number) {
    return this.request<{ message: string; appointment: any }>(`/owner/appointments/${appointmentId}/reassign-barber`, {
      method: 'POST',
      body: JSON.stringify({ new_barber_user_id: newBarberUserId }),
    });
  }

  async forceRescheduleAppointment(appointmentId: string | number, newSlotStart: string, newBarberUserId: number) {
    return this.request<{ message: string; appointment: any }>(`/owner/appointments/${appointmentId}/force-reschedule`, {
      method: 'POST',
      body: JSON.stringify({ 
        new_slot_start: newSlotStart,
        new_barber_user_id: newBarberUserId 
      }),
    });
  }

  async getDayAgenda(date?: string, salonId?: number, barberUserId?: number, status?: string) {
    const params = new URLSearchParams();
    if (date) params.append('date', date);
    if (salonId) params.append('salon_id', salonId.toString());
    if (barberUserId) params.append('barber_user_id', barberUserId.toString());
    if (status) params.append('status', status);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<any>(`/agenda/day${query}`);
  }

  async getWeekAgenda(date?: string, salonId?: number, barberUserId?: number, status?: string) {
    const params = new URLSearchParams();
    if (date) params.append('date', date);
    if (salonId) params.append('salon_id', salonId.toString());
    if (barberUserId) params.append('barber_user_id', barberUserId.toString());
    if (status) params.append('status', status);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<any>(`/agenda/week${query}`);
  }

  async updateAppointmentNotes(appointmentId: string | number, notes: string) {
    return this.request<{ message: string; appointment: any }>(`/appointments/${appointmentId}/notes`, {
      method: 'PUT',
      body: JSON.stringify({ notes }),
    });
  }

  async getCustomerHistory(customerUserId: number, salonId?: number, barberUserId?: number, status?: string, limit?: number) {
    const params = new URLSearchParams();
    if (salonId) params.append('salon_id', salonId.toString());
    if (barberUserId) params.append('barber_user_id', barberUserId.toString());
    if (status) params.append('status', status);
    if (limit) params.append('limit', limit.toString());
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<any>(`/owner/customers/${customerUserId}/history${query}`);
  }

  async updateBarberProfile(bio?: string, specialties?: string, avatarUrl?: string) {
    return this.request<{ message: string; user: any }>(`/barber/profile`, {
      method: 'PUT',
      body: JSON.stringify({ bio, specialties, avatar_url: avatarUrl }),
    });
  }

  async getNextAvailableDates(salonId: number, serviceId: number, barberUserId?: number, days?: number, startDate?: string) {
    const params = new URLSearchParams();
    params.append('service_id', serviceId.toString());
    if (barberUserId) params.append('barber_user_id', barberUserId.toString());
    if (days) params.append('days', days.toString());
    if (startDate) params.append('start_date', startDate);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<any>(`/salons/${salonId}/next-available-dates${query}`);
  }

  async updateNotificationPreferences(notificationPrefs: string) {
    return this.request<{ message: string; user: any }>(`/account/notification-preferences`, {
      method: 'PUT',
      body: JSON.stringify({ notification_prefs: notificationPrefs }),
    });
  }

  async deactivateAccount() {
    return this.request<{ message: string }>(`/account/deactivate`, {
      method: 'POST',
    });
  }

  async deleteAccount() {
    return this.request<{ message: string }>(`/account/delete`, {
      method: 'POST',
    });
  }
}

export const api = new ApiClient();