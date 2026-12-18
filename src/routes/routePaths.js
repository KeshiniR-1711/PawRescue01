export const ROUTES = {
  HOME: '/',
  RESCUE: '/rescue',
  RESCUE_REPORT: '/rescue/report',
  ADOPTION: '/adoption',
  ADOPTION_DETAIL: '/adoption/:listingId',
};

export const NAV_LINKS = [
  { label: 'Home', to: ROUTES.HOME },
  { label: 'Rescue', to: ROUTES.RESCUE },
  { label: 'Adoption', to: ROUTES.ADOPTION },
];
