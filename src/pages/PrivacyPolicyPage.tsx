import { PageHero } from '@/components/PageHero';
import { SeoHead } from '@/components/SeoHead';
import { useSiteData } from '@/hooks/useSiteData';
import { formatPhoneHref } from '@/lib/utils';

export function PrivacyPolicyPage() {
  const { settings } = useSiteData();

  return (
    <>
      <SeoHead
        title={`Privacy Policy | ${settings.business_name}`}
        description={`Privacy policy describing how ${settings.business_name} collects, protects, and uses appointment and enquiry details.`}
        canonicalPath="/privacy-policy"
      />

      <PageHero
        eyebrow="Legal & Privacy"
        title="Privacy Policy"
        subtitle={`How ${settings.business_name} respects and protects your personal information.`}
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="luxury-card break-words rounded-2xl p-6 sm:p-10 space-y-8 text-sm leading-relaxed text-[#302520]/85 sm:text-base">
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#302520]">
                1. Information We Collect
              </h2>
              <p className="mt-3">
                When you submit an appointment request or contact enquiry through our website, we
                collect only the details you voluntarily provide—such as your name, mobile number,
                optional email address, event date, event venue/location, selected service, and
                notes regarding your makeover preferences.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-medium text-[#302520]">
                2. How We Use Your Information
              </h2>
              <p className="mt-3">
                Your contact and event details are used solely to review schedule availability,
                respond to your enquiry, prepare bespoke makeup consultations, and coordinate your
                confirmed appointments with {settings.business_name}.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-medium text-[#302520]">
                3. Data Security &amp; Access Control
              </h2>
              <p className="mt-3">
                Booking requests and customer enquiries are stored securely in our protected database
                with Row Level Security enabled. Public website visitors cannot read other
                clients&apos; booking records or enquiry submissions; access is strictly restricted
                to authorized studio administrators.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-medium text-[#302520]">
                4. Third-Party Links &amp; Maps
              </h2>
              <p className="mt-3">
                Our website links to Google Maps for studio directions and reviews, and may link to
                social platforms configured by the studio. Those external services operate under
                their own privacy policies.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-medium text-[#302520]">
                5. Requests &amp; Studio Contact
              </h2>
              <p className="mt-3">
                If you would like to update or remove an appointment request or enquiry you
                submitted, please contact {settings.business_name} at{' '}
                <a
                  href={formatPhoneHref(settings.contact_number)}
                  className="font-medium text-[#302520] underline hover:text-[#B98278]"
                >
                  {settings.contact_number}
                </a>
                {settings.email ? (
                  <>
                    {' '}
                    or email{' '}
                    <a
                      href={`mailto:${settings.email}`}
                      className="font-medium text-[#302520] underline hover:text-[#B98278]"
                    >
                      {settings.email}
                    </a>
                  </>
                ) : null}
                , or visit us at {settings.address_line}.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
