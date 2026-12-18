import { Building2, Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';

export default function ProfileNgoCard({ ngo }) {
  return (
    <section
      aria-labelledby="ngo-card-heading"
      className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-tint text-pine">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              Current NGO / Shelter
            </p>
            <h2 id="ngo-card-heading" className="text-base font-bold text-pine">
              {ngo.name}
            </h2>
          </div>
        </div>

        <span
          className={
            ngo.verified
              ? 'inline-flex items-center gap-1 rounded-full bg-sage-tint px-2.5 py-1 text-xs font-semibold text-pine'
              : 'inline-flex items-center rounded-full bg-cream px-2.5 py-1 text-xs font-semibold text-muted'
          }
        >
          {ngo.verified && <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
          {ngo.verified ? 'Verified Partner' : 'Verification Pending'}
        </span>
      </div>

      {ngo.summary && (
        <p className="mt-3 text-sm leading-relaxed text-muted">{ngo.summary}</p>
      )}

      <dl className="mt-4 space-y-2.5 border-t border-sage/15 pt-4 text-xs text-ink">
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
          <div>
            <dt className="sr-only">Location</dt>
            <dd>
              <span className="font-semibold">
                {ngo.city}, {ngo.state}
              </span>
              {ngo.address && <span className="block text-muted">{ngo.address}</span>}
            </dd>
          </div>
        </div>

        {ngo.visitingHours && (
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
            <dt className="sr-only">Visiting Hours</dt>
            <dd>{ngo.visitingHours}</dd>
          </div>
        )}

        {ngo.contactEmail && (
          <div className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
            <dt className="sr-only">Email</dt>
            <dd>{ngo.contactEmail}</dd>
          </div>
        )}

        {ngo.contactPhone && (
          <div className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
            <dt className="sr-only">Phone</dt>
            <dd>{ngo.contactPhone}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
