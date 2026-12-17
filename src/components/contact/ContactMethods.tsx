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
      <div className="h-card p-6 md:p-8">
        <h2 className="h-label">Direct contact</h2>
        <p className="mt-3 font-hearth-display text-xl text-hearth-ink">
          Direct contact details have not been published yet
        </p>
        <p className="mt-3 text-sm leading-relaxed text-hearth-muted">
          No email address, phone number, WhatsApp number, address or social link has been configured for the studio. The
          inquiry form is the intended route for reaching us.
        </p>
      </div>
    );
  }

  return (
    <div className="h-card p-6 md:p-8">
      <h2 className="h-label">Direct contact</h2>
      <p className="mt-3 font-hearth-display text-xl text-hearth-ink">Published contact methods</p>
      <p className="mt-2 text-sm leading-relaxed text-hearth-muted">
        Only contact details configured by the studio are listed.
      </p>

      <ul className="mt-7 space-y-5">
        {email && (
          <li className="flex gap-3.5">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-hearth-clay" aria-hidden />
            <div className="min-w-0">
              <p className="h-label mb-1">Email</p>
              <a href={`mailto:${email}`} className="h-link break-all text-sm">
                {email}
              </a>
            </div>
          </li>
        )}

        {whatsappHref && (
          <li className="flex gap-3.5">
            <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-hearth-clay" aria-hidden />
            <div className="min-w-0">
              <p className="h-label mb-1">WhatsApp</p>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="h-link break-all text-sm"
              >
                {whatsappNumber}
              </a>
            </div>
          </li>
        )}

        {phone && (
          <li className="flex gap-3.5">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-hearth-clay" aria-hidden />
            <div className="min-w-0">
              <p className="h-label mb-1">Phone</p>
              {phoneHref ? (
                <a href={`tel:${phoneHref}`} className="h-link break-all text-sm">
                  {phone}
                </a>
              ) : (
                <span className="break-all text-sm text-hearth-ink">{phone}</span>
              )}
            </div>
          </li>
        )}

        {address && (
          <li className="flex gap-3.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-hearth-clay" aria-hidden />
            <div className="min-w-0">
              <p className="h-label mb-1">Address</p>
              <p className="max-w-xs whitespace-pre-line text-sm leading-relaxed text-hearth-ink-2">{address}</p>
            </div>
          </li>
        )}
      </ul>

      {socials.length > 0 && (
        <div className="mt-7 border-t border-hearth-line pt-6">
          <p className="h-label mb-3">Social</p>
          <ul className="flex flex-wrap gap-2.5">
            {socials.map((social) => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noopener noreferrer" className="h-chip">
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
