import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, PawPrint, X } from 'lucide-react';
import { NAV_LINKS, ROUTES } from '../../routes/routePaths';
import { cn } from '../../utils/cn';
import PageContainer from '../common/PageContainer';

function navLinkClasses({ isActive }) {
  return cn(
    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-sage-tint text-pine font-semibold'
      : 'text-muted hover:bg-sage-tint/60 hover:text-pine',
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-sage/20 bg-white/95 backdrop-blur">
      <PageContainer>
        <div className="flex h-16 items-center justify-between">
          <Link
            to={ROUTES.HOME}
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-pine"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-pine text-white">
              <PawPrint className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>PawRescue</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === ROUTES.HOME}
                className={navLinkClasses}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sage/30 text-pine transition-colors hover:bg-sage-tint md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileOpen && (
          <nav
            id="mobile-nav-menu"
            aria-label="Mobile navigation"
            className="flex flex-col gap-1 border-t border-sage/20 py-3 md:hidden"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === ROUTES.HOME}
                onClick={() => setMobileOpen(false)}
                className={navLinkClasses}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </PageContainer>
    </header>
  );
}
