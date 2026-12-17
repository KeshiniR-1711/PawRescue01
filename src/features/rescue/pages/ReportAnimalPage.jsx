import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageContainer from '../../../components/common/PageContainer';
import { ROUTES } from '../../../routes/routePaths';
import RescueConfirmation from '../components/RescueConfirmation';
import RescueReportForm from '../components/RescueReportForm';

/**
 * Dedicated reporting page prepared for future /rescue/report routing integration.
 */
export default function ReportAnimalPage() {
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [formSessionKey, setFormSessionKey] = useState(0);

  function handleSubmitAnother() {
    setSubmission(null);
    setFormSessionKey((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <section className="py-10 sm:py-14">
      <PageContainer>
        {submission ? (
          <RescueConfirmation
            submission={submission}
            onReturnToRescue={() => navigate(ROUTES.RESCUE)}
            onSubmitAnother={handleSubmitAnother}
          />
        ) : (
          <RescueReportForm
            key={formSessionKey}
            onSubmitted={setSubmission}
            onBackToRescue={() => navigate(ROUTES.RESCUE)}
          />
        )}
      </PageContainer>
    </section>
  );
}
