import { ShieldCheck } from 'lucide-react';
import { TEXT_LIMITS } from '../data/rescueConstants';
import { getFieldControlClasses } from '../utils/rescueValidation';
import FormField from './FormField';

export default function ReporterDetailsSection({ reporterContact, errors, onContactChange }) {
  return (
    <fieldset className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm sm:p-8">
      <legend className="px-2 text-lg font-bold text-pine">
        Section E · Reporter Information
      </legend>

      <div className="mt-1 flex items-start gap-2.5 rounded-xl border border-amber/40 bg-amber/10 px-4 py-3 text-xs leading-relaxed text-ink">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-pine" aria-hidden="true" />
        <p>
          In production, contact details help rescue coordinators clarify directions or reach
          the animal safely.{' '}
          <strong>For this demo, please enter fictional contact details only</strong>—no
          personal information is saved to browser storage or sent to a server.
        </p>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <FormField
          id="rescue-reporter-name"
          label="Reporter Name"
          required
          error={errors.reporterName}
        >
          <input
            id="rescue-reporter-name"
            type="text"
            name="reporterName"
            maxLength={TEXT_LIMITS.reporterNameMax}
            value={reporterContact.name}
            onChange={(event) => onContactChange('name', event.target.value)}
            placeholder="e.g., Alex Morgan (demo)"
            aria-invalid={Boolean(errors.reporterName)}
            aria-describedby={errors.reporterName ? 'rescue-reporter-name-error' : undefined}
            className={getFieldControlClasses(Boolean(errors.reporterName))}
          />
        </FormField>

        <FormField
          id="rescue-reporter-phone"
          label="Contact Number"
          required
          error={errors.reporterPhone}
        >
          <input
            id="rescue-reporter-phone"
            type="tel"
            name="reporterPhone"
            value={reporterContact.phone}
            onChange={(event) => onContactChange('phone', event.target.value)}
            placeholder="e.g., 555-0199-000"
            aria-invalid={Boolean(errors.reporterPhone)}
            aria-describedby={errors.reporterPhone ? 'rescue-reporter-phone-error' : undefined}
            className={getFieldControlClasses(Boolean(errors.reporterPhone))}
          />
        </FormField>

        <div className="sm:col-span-2">
          <FormField
            id="rescue-reporter-email"
            label="Email Address"
            hint="Optional. Enter a fictional email if testing email validation."
            error={errors.reporterEmail}
          >
            <input
              id="rescue-reporter-email"
              type="email"
              name="reporterEmail"
              value={reporterContact.email}
              onChange={(event) => onContactChange('email', event.target.value)}
              placeholder="e.g., alex.demo@example.test"
              aria-invalid={Boolean(errors.reporterEmail)}
              aria-describedby={
                errors.reporterEmail
                  ? 'rescue-reporter-email-error'
                  : 'rescue-reporter-email-hint'
              }
              className={getFieldControlClasses(Boolean(errors.reporterEmail))}
            />
          </FormField>
        </div>
      </div>
    </fieldset>
  );
}
