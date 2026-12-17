import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  Info,
  ShieldAlert,
} from 'lucide-react';
import PageContainer from '../../../components/common/PageContainer';
import RescueConfirmation from '../components/RescueConfirmation';
import RescueReportForm from '../components/RescueReportForm';
import {
  HOW_IT_WORKS_STEPS,
  SAFETY_GUIDELINES,
} from '../data/rescueConstants';

export default function RescuePage() {
  const [activeView, setActiveView] = useState('landing');
  const [latestSubmission, setLatestSubmission] = useState(null);
  const [formSessionKey, setFormSessionKey] = useState(0);

  function openReportForm() {
    setActiveView('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSubmitted(confirmation) {
    setLatestSubmission(confirmation);
    setActiveView('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleReturnToLanding() {
    setActiveView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSubmitAnother() {
    setLatestSubmission(null);
    setFormSessionKey((prev) => prev + 1);
    setActiveView('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (activeView === 'report') {
    return (
      <section className="py-10 sm:py-14">
        <PageContainer>
          <RescueReportForm
            key={formSessionKey}
            onSubmitted={handleSubmitted}
            onBackToRescue={handleReturnToLanding}
          />
        </PageContainer>
      </section>
    );
  }

  if (activeView === 'confirmation' && latestSubmission) {
    return (
      <section className="py-10 sm:py-14">
        <PageContainer>
          <RescueConfirmation
            submission={latestSubmission}
            onReturnToRescue={handleReturnToLanding}
            onSubmitAnother={handleSubmitAnother}
          />
        </PageContainer>
      </section>
    );
  }

  return (
    <div className="py-10 sm:py-14">
      <PageContainer className="space-y-10">
        <section className="rounded-2xl border border-sage/25 bg-amber/10 px-5 py-4 text-sm text-ink">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-pine" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong>Platform in active development:</strong> This Milestone 1 rescue experience
              demonstrates frontend reporting only. Submitting a request does not alert real NGOs,
              shelters, or emergency responders.
            </p>
          </div>
        </section>

        <section className="rounded-3xl border border-sage/25 bg-white p-8 shadow-sm sm:p-12">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-tint px-3.5 py-1 text-xs font-semibold text-pine">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Animal Rescue Module · Every paw deserves a second chance</span>
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-pine sm:text-5xl">
              Every Life Matters
            </h1>

            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
              When an animal is injured, trapped, or in distress, quick and clear information
              helps rescuers prepare safely. Use the guided rescue report form to record the
              animal&apos;s condition, urgency, photos, and location.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={openReportForm}
                className="inline-flex items-center gap-2 rounded-xl bg-pine px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-pine-dark focus:outline-none focus:ring-2 focus:ring-amber focus:ring-offset-2"
              >
                <span>Report an Animal</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="text-xs font-medium text-muted">
                Simulated workflow · GPS or manual location · Client-side photo preview
              </span>
            </div>
          </div>
        </section>

        <section aria-labelledby="how-pawrescue-works">
          <div className="mb-5">
            <h2 id="how-pawrescue-works" className="text-2xl font-bold text-pine">
              How PawRescue Works
            </h2>
            <p className="mt-1 text-sm text-muted">
              A structured three-step reporting experience designed for clarity under pressure.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <article
                key={item.step}
                className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm"
              >
                <span className="inline-flex rounded-lg bg-sage-tint px-2.5 py-1 font-mono text-xs font-bold text-pine">
                  Step {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2.5 text-pine">
              <ClipboardList className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-xl font-bold">Emergency Reporting Guidance</h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted">
              <li>
                <strong className="text-ink">Observe details first:</strong> Note species, visible
                injuries, whether the animal can walk, and nearby hazards such as traffic.
              </li>
              <li>
                <strong className="text-ink">Provide clear landmarks:</strong> Specific street
                names and nearby landmarks help rescue teams find the spot faster.
              </li>
              <li>
                <strong className="text-ink">Real emergencies today:</strong> Until live NGO
                integration launches, contact your local municipal animal helpline or veterinary
                emergency clinic for urgent real-world incidents.
              </li>
            </ul>
          </article>

          <article className="rounded-2xl border border-amber-dark/40 bg-amber/10 p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2.5 text-ink">
              <AlertTriangle className="h-5 w-5 text-amber-dark" aria-hidden="true" />
              <h2 className="text-xl font-bold text-pine">Personal Safety Notice</h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink">
              {SAFETY_GUIDELINES.map((guideline) => (
                <li key={guideline} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-pine" />
                  <span>{guideline}</span>
                </li>
              ))}
            </ul>
          </article>
        </section>
      </PageContainer>
    </div>
  );
}
