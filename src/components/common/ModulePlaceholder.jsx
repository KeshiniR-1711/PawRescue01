import { Link } from 'react-router-dom';
import PageContainer from './PageContainer';

/**
 * Shared placeholder layout for feature modules awaiting active development.
 */
export default function ModulePlaceholder({
  badge,
  title,
  description,
  owner,
  branch,
  directory,
  icon: Icon,
}) {
  return (
    <section className="py-12 sm:py-16">
      <PageContainer>
        <div className="mx-auto max-w-2xl rounded-2xl border border-sage/25 bg-white p-8 shadow-sm sm:p-10">
          <div className="flex items-center gap-3">
            {Icon && (
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sage-tint text-pine">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
            <span className="inline-flex items-center rounded-full bg-sage-tint px-3 py-1 text-xs font-semibold text-pine">
              {badge}
            </span>
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-pine sm:text-3xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            {description}
          </p>

          <dl className="mt-6 grid gap-3 rounded-xl bg-cream/70 p-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Module Owner
              </dt>
              <dd className="mt-1 font-semibold text-ink">{owner}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Target Branch
              </dt>
              <dd className="mt-1 font-mono text-xs font-semibold text-pine">{branch}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Feature Directory
              </dt>
              <dd className="mt-1 font-mono text-xs font-semibold text-pine">{directory}</dd>
            </div>
          </dl>

          <div className="mt-8">
            <Link
              to="/"
              className="inline-flex items-center rounded-xl bg-pine px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pine-dark"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
