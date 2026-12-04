import { z } from 'zod';

export const MembershipApplicationSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  studentId: z.string().trim().min(2, 'Student ID is required').max(60),
  department: z.string().trim().min(2, 'Department is required').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z.string().trim().min(6, 'Please enter a valid phone number').max(40),
  academicTerm: z.string().trim().min(2, 'Semester / academic year is required').max(60),
  areasOfInterest: z.array(z.string().trim().max(100)).max(12).default([]),
  previousExperience: z.string().trim().max(1500).optional().default(''),
  motivation: z
    .string()
    .trim()
    .min(10, 'Please share a brief reason for joining (at least 10 characters)')
    .max(2000),
  consentAccepted: z.literal(true, {
    message: 'Consent confirmation is required to submit.',
  }),
  // Honeypot anti-spam field — must remain empty
  website: z.string().max(0).optional().default(''),
  turnstileToken: z.string().optional().default(''),
});

export const ContactMessageSchema = z.object({
  senderName: z.string().trim().min(2, 'Your name is required').max(120),
  senderEmail: z.string().trim().email('Please enter a valid email address').max(160),
  subject: z.string().trim().min(2, 'Subject is required').max(200),
  message: z.string().trim().min(5, 'Message must be at least 5 characters').max(3000),
  website: z.string().max(0).optional().default(''),
  turnstileToken: z.string().optional().default(''),
});

export const EventRegistrationSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  studentId: z.string().trim().min(2, 'Student ID is required').max(60),
  department: z.string().trim().min(2, 'Department is required').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z.string().trim().min(6, 'Phone number is required').max(40),
  website: z.string().max(0).optional().default(''),
});

export type MembershipApplicationInput = z.infer<typeof MembershipApplicationSchema>;
export type ContactMessageInput = z.infer<typeof ContactMessageSchema>;
export type EventRegistrationInput = z.infer<typeof EventRegistrationSchema>;
