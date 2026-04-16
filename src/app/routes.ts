import { createBrowserRouter } from 'react-router';
import { CustomerHome } from './components/customer/CustomerHome';
import { SalonDetail } from './components/customer/SalonDetail';
import { BookingFlow } from './components/customer/BookingFlow';
import { BookingConfirmation } from './components/customer/BookingConfirmation';
import { MyBookings } from './components/customer/MyBookings';
import { Settings } from './components/customer/Settings';
import { OwnerDashboard } from './components/owner/OwnerDashboard';
import { OwnerCalendar } from './components/owner/OwnerCalendar';
import { OwnerBarbers } from './components/owner/OwnerBarbers';
import { WelcomeScreen } from './components/onboarding/WelcomeScreen';
import { PhoneInput } from './components/onboarding/PhoneInput';
import { OTPVerification } from './components/onboarding/OTPVerification';
import { UserTypeSelection } from './components/onboarding/UserTypeSelection';
import { NameInput } from './components/onboarding/NameInput';
import { OwnerWelcome } from './components/owner-onboarding/OwnerWelcome';
import { SalonDetails } from './components/owner-onboarding/SalonDetails';
import { WorkingHours } from './components/owner-onboarding/WorkingHours';
import { AddBarbers } from './components/owner-onboarding/AddBarbers';
import { AddServices } from './components/owner-onboarding/AddServices';
import { OwnerCompletion } from './components/owner-onboarding/OwnerCompletion';
import { RootLayout } from './components/layout/RootLayout';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    children: [
      { index: true, Component: WelcomeScreen },
      { path: 'onboarding/phone', Component: PhoneInput },
      { path: 'onboarding/otp', Component: OTPVerification },
      { path: 'onboarding/user-type', Component: UserTypeSelection },
      { path: 'onboarding/name', Component: NameInput },
      { path: 'owner-onboarding/welcome', Component: OwnerWelcome },
      { path: 'owner-onboarding/salon-details', Component: SalonDetails },
      { path: 'owner-onboarding/working-hours', Component: WorkingHours },
      { path: 'owner-onboarding/add-barbers', Component: AddBarbers },
      { path: 'owner-onboarding/add-services', Component: AddServices },
      { path: 'owner-onboarding/completion', Component: OwnerCompletion },
      { path: 'customer/home', Component: CustomerHome },
      { path: 'customer/salon/:salonId', Component: SalonDetail },
      { path: 'customer/booking/:salonId', Component: BookingFlow },
      { path: 'customer/confirmation/:bookingId', Component: BookingConfirmation },
      { path: 'customer/my-bookings', Component: MyBookings },
      { path: 'customer/settings', Component: Settings },
      { path: 'owner/dashboard', Component: OwnerDashboard },
      { path: 'owner/calendar', Component: OwnerCalendar },
      { path: 'owner/barbers', Component: OwnerBarbers },
    ],
  },
]);