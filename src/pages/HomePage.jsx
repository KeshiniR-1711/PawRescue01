import { Link } from 'react-router-dom';
import { HeartHandshake, ShieldAlert } from 'lucide-react';
import PageContainer from '../components/common/PageContainer';
import { ROUTES } from '../routes/routePaths';

const MODULES = [
  {
    title: 'Animal Rescue Module',
    description:
      'Dedicated workspace for reporting injured animals, location details, and rescue dispatch coordination.',
    owner: 'Keshini',
    branch: 'feature/rescue-module',
    to: ROUTES.RESCUE,
    cta: 'Open Rescue Module',
    icon: ShieldAlert,
  },
  {
    title: 'Animal Adoption Module',
    description:
      'Reserved workspace for rescued animal profiles, adoption listings, and adopter applications.',
    owner: 'Vijay',
    branch: 'feature/adoption-module',
    to: ROUTES.ADOPTION,
    cta: 'Open Adoption Module',
    icon: HeartHandshake,
  },
];

export default function HomePage() {
  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <PageContainer>
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full bg-sage-tint px-3.5 py-1 text-xs font-semibold text-pine">
            Shared Project Foundation
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-pine sm:text-5xl">
            Every paw deserves a second chance.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            PawRescue is a collaborative platform uniting emergency animal rescue reporting
            and compassionate adoption workflows in one modular React application.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={ROUTES.RESCUE}
              className="inline-flex items-center rounded-xl bg-pine px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-pine-dark"
            >
              Go to Rescue
            </Link>
            <Link
              to={ROUTES.ADOPTION}
              className="inline-flex items-center rounded-xl border border-sage/40 bg-white px-5 py-3 text-sm font-semibold text-pine transition-colors hover:bg-sage-tint"
            >
              Go to Adoption
            </Link>
          </div>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {MODULES.map((item) => {
            const ModuleIcon = item.icon;
            return (
              <article
                key={item.title}
                className="flex flex-col justify-between rounded-2xl border border-sage/25 bg-white p-6 shadow-sm sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sage-tint text-pine">
                      <ModuleIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-ink">
                      Lead: {item.owner}
                    </span>
                  </div>

                  <h2 className="mt-5 text-xl font-bold text-pine">{item.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-sage/15 pt-4">
                  <code className="text-xs font-medium text-muted">{item.branch}</code>
                  <Link
                    to={item.to}
                    className="text-sm font-semibold text-pine transition-colors hover:text-amber-dark"
                  >
                    {item.cta} &rarr;
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </PageContainer>
    </section>
  );
}
