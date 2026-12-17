import { Link } from 'react-router-dom';
import PageContainer from '../components/common/PageContainer';
import { ROUTES } from '../routes/routePaths';

export default function NotFoundPage() {
  return (
    <section className="py-16">
      <PageContainer>
        <div className="mx-auto max-w-md rounded-2xl border border-sage/25 bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-dark">404</p>
          <h1 className="mt-2 text-2xl font-bold text-pine">Page not found</h1>
          <p className="mt-2 text-sm text-muted">
            The route you requested does not match an existing PawRescue page.
          </p>
          <Link
            to={ROUTES.HOME}
            className="mt-6 inline-flex items-center rounded-xl bg-pine px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pine-dark"
          >
            Return Home
          </Link>
        </div>
      </PageContainer>
    </section>
  );
}
