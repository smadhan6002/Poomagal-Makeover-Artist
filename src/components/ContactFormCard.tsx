import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Loader2, Phone, Send } from 'lucide-react';
import { useSiteData } from '@/hooks/useSiteData';
import { isSupabaseConfigured } from '@/lib/supabase';
import { formatPhoneHref } from '@/lib/utils';
import { contactFormSchema, type ContactFormValues } from '@/lib/validation';
import { submitContactEnquiry } from '@/services/publicService';

interface ContactFormCardProps {
  heading?: string;
  subheading?: string;
}

export function ContactFormCard({
  heading = 'Send an Enquiry',
  subheading = 'Have a question about bridal draping, trial availability, or venue travel in Coimbatore? Leave us a note below.',
}: ContactFormCardProps) {
  const { settings } = useSiteData();
  const [submitState, setSubmitState] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      customer_name: '',
      phone_number: '',
      email: '',
      message: '',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitState('idle');
    setErrorMessage('');

    if (!isSupabaseConfigured) {
      setSubmitState('error');
      setErrorMessage(
        'Online enquiry storage is awaiting Supabase backend configuration. Please call our studio directly so we can assist you right away.'
      );
      return;
    }

    try {
      await submitContactEnquiry(values);
      setSubmitState('success');
      reset();
    } catch (err) {
      setSubmitState('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to submit your enquiry right now. Please try calling us directly.'
      );
    }
  };

  return (
    <div className="luxury-card rounded-2xl p-6 sm:p-8">
      <h3 className="font-serif text-2xl font-medium text-[#302520] sm:text-3xl">{heading}</h3>
      <p className="mt-2 text-sm leading-relaxed text-[#302520]/75">{subheading}</p>

      {!isSupabaseConfigured && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#C5A16B]/50 bg-[#F8F5F0] p-4 text-xs leading-relaxed text-[#302520]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A16B]" />
          <div>
            <p className="font-medium">Database connection pending configuration</p>
            <p className="mt-1 text-[#302520]/75">
              Connect Supabase credentials in your environment variables to store web enquiries. You
              can reach the studio anytime at{' '}
              <a
                href={formatPhoneHref(settings.contact_number)}
                className="font-semibold underline hover:text-[#B98278]"
              >
                {settings.contact_number}
              </a>
              .
            </p>
          </div>
        </div>
      )}

      {submitState === 'success' && (
        <div
          role="status"
          className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/90 p-4 text-sm text-emerald-950"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div>
            <p className="font-medium">Enquiry Received</p>
            <p className="mt-1 text-xs leading-relaxed text-emerald-900">
              Thank you for writing to {settings.business_name}. Your message has been saved and our
              studio team will reach out to you shortly.
            </p>
          </div>
        </div>
      )}

      {submitState === 'error' && errorMessage && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-950"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
          <div className="flex-1">
            <p className="font-medium">Could not send enquiry</p>
            <p className="mt-1 text-xs leading-relaxed text-rose-900">{errorMessage}</p>
            <a
              href={formatPhoneHref(settings.contact_number)}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#302520] underline"
            >
              <Phone className="h-3.5 w-3.5" />
              Call {settings.contact_number}
            </a>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
          >
            Customer Name <span className="text-[#B98278]">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            placeholder="Your full name"
            {...register('customer_name')}
            className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] placeholder:text-[#302520]/40 focus:border-[#C5A16B] focus:bg-white focus:outline-none"
          />
          {errors.customer_name && (
            <p className="mt-1.5 text-xs text-rose-700">{errors.customer_name.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-phone"
              className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
            >
              Phone Number <span className="text-[#B98278]">*</span>
            </label>
            <input
              id="contact-phone"
              type="tel"
              placeholder="e.g., 98765 43210"
              {...register('phone_number')}
              className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] placeholder:text-[#302520]/40 focus:border-[#C5A16B] focus:bg-white focus:outline-none"
            />
            {errors.phone_number && (
              <p className="mt-1.5 text-xs text-rose-700">{errors.phone_number.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
            >
              Email <span className="text-[#302520]/45">(Optional)</span>
            </label>
            <input
              id="contact-email"
              type="email"
              placeholder="you@example.com"
              {...register('email')}
              className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] placeholder:text-[#302520]/40 focus:border-[#C5A16B] focus:bg-white focus:outline-none"
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-rose-700">{errors.email.message}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
          >
            Message <span className="text-[#B98278]">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={4}
            placeholder="Share your occasion, preferred date, or questions..."
            {...register('message')}
            className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] placeholder:text-[#302520]/40 focus:border-[#C5A16B] focus:bg-white focus:outline-none"
          />
          {errors.message && (
            <p className="mt-1.5 text-xs text-rose-700">{errors.message.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#302520] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5F0] hover:bg-[#B98278] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Sending Enquiry...</span>
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" />
              <span>Send Enquiry</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
