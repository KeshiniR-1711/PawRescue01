import { Route, Routes } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { AdoptionPage, AnimalProfilePage } from '../features/adoption';
import { ReportAnimalPage, RescuePage } from '../features/rescue';
import HomePage from '../pages/HomePage';
import NotFoundPage from '../pages/NotFoundPage';
import { ROUTES } from './routePaths';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path={ROUTES.HOME} element={<HomePage />} />
        <Route path={ROUTES.RESCUE} element={<RescuePage />} />
        <Route path={ROUTES.RESCUE_REPORT} element={<ReportAnimalPage />} />
        <Route path={ROUTES.ADOPTION} element={<AdoptionPage />} />
        <Route path={ROUTES.ADOPTION_DETAIL} element={<AnimalProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
