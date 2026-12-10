import { z } from 'zod';

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'] as const;

export const studentFormSchema = z.object({
  studentName: z.string().trim().min(2, 'Student name must be at least 2 characters'),
  fatherName: z.string().trim().min(2, "Father's name must be at least 2 characters"),
  motherName: z.string().trim().optional().default(''),
  className: z.string().trim().min(1, 'Class is required'),
  section: z.string().trim().min(1, 'Section is required'),
  rollNumber: z.string().trim().min(1, 'Roll number is required'),
  admissionNumber: z.string().trim().min(1, 'Admission number is required'),
  dob: z.string().trim().min(4, 'Date of birth is required'),
  bloodGroup: z.string().trim().optional().default('B+'),
  mobile: z.string().trim().optional().default(''),
  address: z.string().trim().optional().default(''),
});

export type StudentFormValues = z.infer<typeof studentFormSchema>;
