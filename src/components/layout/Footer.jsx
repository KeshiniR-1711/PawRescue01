import { Link } from 'react-router-dom';
import { PawPrint } from 'lucide-react';
import { NAV_LINKS } from '../../routes/routePaths';
import PageContainer from '../common/PageContainer';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-sage/20 bg-white">
      <PageContainer className="py-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-tint text-pine">
              <PawPrint className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-pine">PawRescue</p>
              <p className="mt-0.5 text-xs text-muted">
                Collaborative platform for animal rescue coordination and adoption.
              </p>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-5 text-sm">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="font-medium text-muted transition-colors hover:text-pine"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-6 border-t border-sage/15 pt-4 text-xs text-muted">
          <p>&copy; {currentYear} PawRescue Team (Keshini &amp; Vijay). Shared frontend foundation.</p>
        </div>
      </PageContainer>
    </footer>
  );
}
