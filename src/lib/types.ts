export type PublicBarber = {
  id: string;
  name: string;
  specialization: string;
  experience: number;
  phone: string;
  telegram: string | null;
  bio: string | null;
  workDays: number[];
  workStart: number;
  workEnd: number;
  serviceIds: string[];
};

export type PublicService = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  duration: number;
};

export type BookingResult = {
  id: string;
  barberName: string;
  barberPhone: string;
  serviceName: string;
  price: number;
  duration: number;
  date: string;
  start: number;
  clientName: string;
};
