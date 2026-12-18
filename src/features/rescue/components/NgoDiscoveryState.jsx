import { Component, Suspense } from 'react';
import { AlertCircle, Compass, Info, Loader2, MapPin, RefreshCw, SearchX } from 'lucide-react';

/**
 * Error boundary + Suspense wrapper for lazy-loaded Leaflet map components.
 * Provides clear recovery and fallback guidance if a map chunk fails to load.
 */
export class LazyMapBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, retryKey: 0 };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleRetry = () => {
    this.setState((prev) => ({ hasError: false, retryKey: prev.retryKey + 1 }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-amber-dark/45 bg-amber/15 p-4 text-xs text-ink"
        >
          <p className="font-semibold text-pine">
            {this.props.errorTitle || 'Map component could not be loaded right now.'}
          </p>
          <p className="mt-1 text-muted">
            {this.props.errorMessage ||
              'Please check your connection and retry, or continue using the manual or list controls.'}
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center gap-1.5 rounded-lg border border-pine bg-white px-3 py-1.5 font-semibold text-pine hover:bg-sage-tint"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry Loading Map</span>
            </button>
            {this.props.onFallback && (
              <button
                type="button"
                onClick={this.props.onFallback}
                className="font-semibold text-pine underline hover:text-pine-dark"
              >
                {this.props.fallbackLabel || 'Use fallback view'}
              </button>
            )}
          </div>
        </div>
      );
    }

    return (
      <Suspense key={this.state.retryKey} fallback={this.props.fallback}>
        {this.props.children}
      </Suspense>
    );
  }
}

export default function NgoDiscoveryState({
  status,
  eligibility,
  isInvalidated,
  searchRadiusKm,
  errorMessage,
  hasActiveFilters,
  onRetry,
  onResetFilters,
}) {
  if (status === 'loading') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-3 rounded-xl border border-sage/30 bg-sage-tint/50 p-5 text-sm text-pine"
      >
        <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden="true" />
        <div>
          <p className="font-semibold">Searching nearby simulated rescue organizations...</p>
          <p className="mt-0.5 text-xs text-muted">
            Matching species, rescue capabilities, and straight-line distance within{' '}
            {searchRadiusKm} km.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div
        role="alert"
        className="flex flex-col gap-3 rounded-xl border border-red-300 bg-red-50 p-5 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">Discovery search could not be completed</p>
            <p className="mt-0.5 text-xs text-red-800">{errorMessage}</p>
          </div>
        </div>
        {eligibility.isEligible && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-amber"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry Search</span>
          </button>
        )}
      </div>
    );
  }

  if (status === 'empty') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-sage/30 bg-cream/60 p-6 text-center"
      >
        <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sage-tint text-pine">
          <SearchX className="h-5 w-5" aria-hidden="true" />
        </span>
        <h3 className="mt-3 text-sm font-bold text-pine">
          No simulated NGOs matched within {searchRadiusKm} km
        </h3>
        <p className="mx-auto mt-1 max-w-lg text-xs leading-relaxed text-muted">
          No fictional organizations in the demonstration dataset matched this species, condition,
          and service radius within {searchRadiusKm} km straight-line distance. Try selecting a
          wider search radius above and clicking <strong>Find Nearby NGOs</strong> again, or
          continue submitting your rescue report directly.
        </p>
      </div>
    );
  }

  if (status === 'success' && hasActiveFilters) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center justify-between gap-3 rounded-xl border border-amber-dark/35 bg-amber/10 p-5 text-center sm:flex-row sm:text-left"
      >
        <div>
          <p className="text-sm font-bold text-ink">
            Organizations matched, but none satisfy your active filters
          </p>
          <p className="mt-0.5 text-xs text-muted">
            Reset emergency or availability filters to view all organizations found within{' '}
            {searchRadiusKm} km.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-pine bg-white px-4 py-2 text-xs font-semibold text-pine transition-colors hover:bg-sage-tint focus:outline-none focus:ring-2 focus:ring-amber"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Filters</span>
        </button>
      </div>
    );
  }

  if (!eligibility.isEligible) {
    const isManual = eligibility.reasonCode === 'manual_no_coordinates';
    const Icon = isManual ? MapPin : Info;

    return (
      <div className="rounded-xl border border-sage/30 bg-cream/60 p-4 text-xs leading-relaxed text-ink">
        <div className="flex items-start gap-2.5">
          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-pine" aria-hidden="true" />
          <div>
            <p className="font-semibold text-pine">
              {isManual
                ? 'Manual location active — distance-based NGO discovery unavailable'
                : 'Discovery prerequisites not yet complete'}
            </p>
            <p className="mt-1 text-muted">{eligibility.message}</p>
            {isManual && (
              <p className="mt-1 text-muted">
                Your manual address details are preserved and you can submit the rescue report
                without running NGO discovery.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (isInvalidated) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-amber-dark/40 bg-amber/10 p-4 text-xs leading-relaxed text-ink"
      >
        <p className="font-semibold text-pine">
          Search inputs changed — previous NGO results cleared
        </p>
        <p className="mt-1 text-muted">
          Report details, confirmed location, or search radius changed since your last search. Click{' '}
          <strong>Find Nearby NGOs</strong> to fetch updated matches.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-sage/25 bg-cream/50 p-4 text-xs leading-relaxed text-muted">
      <div className="flex items-start gap-2.5">
        <Compass className="mt-0.5 h-4 w-4 shrink-0 text-pine" aria-hidden="true" />
        <p>
          Ready to discover simulated rescue organizations matching your confirmed animal location,
          species, condition, and urgency. Click <strong>Find Nearby NGOs</strong> above, or skip
          this optional step and submit your report directly.
        </p>
      </div>
    </div>
  );
}
