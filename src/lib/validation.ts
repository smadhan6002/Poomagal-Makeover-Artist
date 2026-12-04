import { z } from 'zod';

const PHONE_REGEX = /^[+\d][\d\s-]{7,18}$/;

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const bookingFormSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(120, 'Name must be under 120 characters.'),
  mobile_number: z
    .string()
    .trim()
    .regex(PHONE_REGEX, 'Please enter a valid 10-digit or international mobile number.')
    .refine(
      (val) => val.replace(/\D/g, '').length >= 10 && val.replace(/\D/g, '').length <= 15,
      'Mobile number must contain between 10 and 15 digits.'
    ),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .optional()
    .or(z.literal('')),
  service_id: z.string().optional().or(z.literal('')),
  service_name: z
    .string()
    .trim()
    .min(2, 'Please select or enter the makeup service you are enquiring about.'),
  event_type: z
    .string()
    .trim()
    .min(2, 'Please select or specify your event type.'),
  event_date: z
    .string()
    .trim()
    .min(1, 'Please select your event date.')
    .refine((date) => date >= getTodayIsoDate(), 'Event date cannot be in the past.'),
  event_location: z
    .string()
    .trim()
    .min(2, 'Please enter the event venue or area (e.g., RS Puram, Coimbatore).')
    .max(200, 'Location must be under 200 characters.'),
  additional_requirements: z
    .string()
    .trim()
    .max(1000, 'Requirements note must be under 1000 characters.')
    .optional()
    .or(z.literal('')),
});

export type BookingFormValues = z.infer<typeof bookingFormSchema>;

export const contactFormSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(120, 'Name must be under 120 characters.'),
  phone_number: z
    .string()
    .trim()
    .regex(PHONE_REGEX, 'Please enter a valid phone number.')
    .refine(
      (val) => val.replace(/\D/g, '').length >= 10 && val.replace(/\D/g, '').length <= 15,
      'Phone number must contain between 10 and 15 digits.'
    ),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .optional()
    .or(z.literal('')),
  message: z
    .string()
    .trim()
    .min(5, 'Please share a brief message (at least 5 characters).')
    .max(1500, 'Message must be under 1500 characters.'),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid admin email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export type AdminLoginValues = z.infer<typeof adminLoginSchema>;
