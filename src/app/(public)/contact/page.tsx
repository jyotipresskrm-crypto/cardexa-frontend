'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { Card, Button, FieldLabel, inputClass, Badge } from '@/components/ui/Primitives';
import { useToast } from '@/components/ui/ToastProvider';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  pressName: z.string().min(2, 'Please enter your printing press or organization name'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().min(10, 'Enter a valid 10-digit mobile number'),
  message: z.string().min(10, 'Please describe your requirements (min 10 characters)'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = (data: ContactFormValues) => {
    setSubmitted(true);
    toast('Inquiry Submitted', {
      description: `Thank you ${data.name}. Our onboarding team will get back to you shortly.`,
      variant: 'success',
    });
    reset();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-2xl mb-10">
        <Badge variant="info">Support & Sales</Badge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          Talk to the CARDEXA Team
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          Need custom onboarding for your printing press, volume wallet slabs, or enterprise
          setup support? Reach out below.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 p-6 space-y-5 h-fit">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Email Support</h3>
              <p className="text-xs text-slate-600 mt-0.5">support@cardexa.com</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Press Onboarding Desk</h3>
              <p className="text-xs text-slate-600 mt-0.5">+91 98000 00000 (Mon–Sat, 10 AM – 7 PM IST)</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Headquarters</h3>
              <p className="text-xs text-slate-600 mt-0.5">Gomti Nagar, Lucknow, Uttar Pradesh, India</p>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-7 p-6">
          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900">Thank You — Message Received</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Your inquiry has been received. Our printing press onboarding team will reach out
                within one business day.
              </p>
              <Button variant="outline" onClick={() => setSubmitted(false)}>
                Send Another Inquiry
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <FieldLabel required>Your Name</FieldLabel>
                  <input {...register('name')} className={inputClass} placeholder="Aarav Sharma" />
                  {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
                </div>
                <div>
                  <FieldLabel required>Printing Press / Organization</FieldLabel>
                  <input {...register('pressName')} className={inputClass} placeholder="Sharma Digital Press" />
                  {errors.pressName && <p className="mt-1 text-xs text-red-600">{errors.pressName.message}</p>}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <FieldLabel required>Email</FieldLabel>
                  <input {...register('email')} type="email" className={inputClass} placeholder="you@press.in" />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
                </div>
                <div>
                  <FieldLabel required>Mobile Number</FieldLabel>
                  <input {...register('phone')} className={inputClass} placeholder="+91 98390 12345" />
                  {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
                </div>
              </div>
              <div>
                <FieldLabel required>How can we help?</FieldLabel>
                <textarea
                  {...register('message')}
                  rows={4}
                  className={inputClass}
                  placeholder="Tell us how many schools and student IDs you print per session..."
                />
                {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>}
              </div>
              <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
                <Send className="h-4 w-4" />
                Submit Inquiry
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
