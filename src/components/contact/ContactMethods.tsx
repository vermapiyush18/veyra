import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { SiteSettings } from '@/lib/types';
import { safeExternalUrl, whatsappUrl } from '@/lib/utils';

export function ContactMethods({ settings }: { settings: SiteSettings }) {
  const email = settings.email.trim();
  const phone = settings.phone.trim();
  const phoneHref = phone.replace(/[^+\d]/g, '');
  const address = settings.address.trim();
  const whatsappNumber = settings.whatsapp_number.trim();
  const whatsappHref = whatsappUrl(whatsappNumber);
  const socials = [
    { label: 'LinkedIn', href: safeExternalUrl(settings.social_linkedin) },
    { label: 'Instagram', href: safeExternalUrl(settings.social_instagram) },
    { label: 'GitHub', href: safeExternalUrl(settings.social_github) },
    { label: 'X', href: safeExternalUrl(settings.social_x) },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));

  const hasMethods = Boolean(email || phone || address || whatsappHref || socials.length > 0);

  if (!hasMethods) {
    return (
      <div className="surface-card p-7 md:p-9">
        <p className="eyebrow mb-6">Direct contact</p>
        <h2 className="font-display text-2xl text-white">Direct contact details have not been published yet</h2>
        <p className="mt-4 text-sm leading-relaxed text-chrome-400">
          No email address, phone number, WhatsApp number, address or social link has been configured for the studio. The
          inquiry form is the intended route for reaching us.
        </p>
      </div>
    );
  }

  return (
    <div className="surface-card p-7 md:p-9">
      <p className="eyebrow mb-6">Direct contact</p>
      <h2 className="font-display text-2xl text-white">Published contact methods</h2>
      <p className="mt-3 text-sm leading-relaxed text-chrome-400">Only contact details configured by the studio are listed.</p>

      <ul className="mt-8 space-y-6">
        {email && (
          <li className="flex gap-4">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-electric-300" aria-hidden />
            <div className="min-w-0">
              <p className="field-label mb-1">Email</p>
              <a href={`mailto:${email}`} className="break-all text-sm text-chrome-100 transition-colors hover:text-white">{email}</a>
            </div>
          </li>
        )}

        {whatsappHref && (
          <li className="flex gap-4">
            <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-electric-300" aria-hidden />
            <div className="min-w-0">
              <p className="field-label mb-1">WhatsApp</p>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all text-sm text-chrome-100 transition-colors hover:text-white"
              >
                {whatsappNumber}
              </a>
            </div>
          </li>
        )}

        {phone && (
          <li className="flex gap-4">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-electric-300" aria-hidden />
            <div className="min-w-0">
              <p className="field-label mb-1">Phone</p>
              {phoneHref ? (
                <a href={`tel:${phoneHref}`} className="break-all text-sm text-chrome-100 transition-colors hover:text-white">{phone}</a>
              ) : (
                <span className="break-all text-sm text-chrome-100">{phone}</span>
              )}
            </div>
          </li>
        )}

        {address && (
          <li className="flex gap-4">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-electric-300" aria-hidden />
            <div className="min-w-0">
              <p className="field-label mb-1">Address</p>
              <p className="max-w-xs text-sm leading-relaxed text-chrome-300">{address}</p>
            </div>
          </li>
        )}
      </ul>

      {socials.length > 0 && (
        <div className="mt-9 border-t border-white/[0.08] pt-7">
          <p className="field-label mb-4">Social</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-3">
            {socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-chrome-300 transition-colors hover:text-white"
                >
                  {social.label}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
