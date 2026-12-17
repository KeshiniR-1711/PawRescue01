import { Route, Routes } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import AdoptionPage from '../features/adoption/pages/AdoptionPage';
import RescuePage from '../features/rescue/pages/RescuePage';
import HomePage from '../pages/HomePage';
import NotFoundPage from '../pages/NotFoundPage';
import { ROUTES } from './routePaths';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path={ROUTES.HOME} element={<HomePage />} />
        <Route path={ROUTES.RESCUE} element={<RescuePage />} />
        <Route path={ROUTES.ADOPTION} element={<AdoptionPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
