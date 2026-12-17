import { ArrowDown, HeartHandshake, ShieldCheck, Stethoscope } from 'lucide-react';
import PageContainer from '../../../components/common/PageContainer';

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Verified Eligibility',
    text: 'Every listed animal has been assessed and cleared for adoption by a partner shelter.',
  },
  {
    icon: Stethoscope,
    title: 'Transparent Records',
    text: 'Health, vaccination, and sterilization statuses are shown honestly with no guesswork.',
  },
  {
    icon: HeartHandshake,
    title: 'Compassionate Matching',
    text: 'Filter by care requirements, age, and shelter location to find the right home fit.',
  },
];

export default function AdoptionHero({ totalAvailableCount }) {
  return (
    <section className="border-b border-sage/20 bg-gradient-to-b from-sage-tint/70 to-cream py-10 sm:py-14">
      <PageContainer>
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sage/30 bg-white px-3.5 py-1 text-xs font-semibold text-pine">
            <HeartHandshake className="h-3.5 w-3.5 text-amber-dark" aria-hidden="true" />
            Animal Adoption Module
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-pine sm:text-4xl lg:text-5xl">
            Find a loving companion ready for a second chance.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            Browse verified adoption listings from partner NGOs and PawRescue rehabilitation
            fosters. Every profile shares verified medical, temperament, and care needs upfront so
            you can adopt responsibly.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#adoption-listings"
              className="inline-flex items-center gap-2 rounded-xl bg-pine px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
            >
              Browse Available Animals
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>

            {typeof totalAvailableCount === 'number' && totalAvailableCount > 0 && (
              <span className="inline-flex items-center rounded-xl border border-sage/30 bg-white px-4 py-3 text-sm font-medium text-ink">
                {totalAvailableCount} eligible companion{totalAvailableCount === 1 ? '' : 's'}{' '}
                currently listed
              </span>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {HIGHLIGHTS.map((item) => {
            const HighlightIcon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-2xl border border-sage/20 bg-white/90 p-4 shadow-xs"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-tint text-pine">
                  <HighlightIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-pine">{item.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{item.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </PageContainer>
    </section>
  );
}
