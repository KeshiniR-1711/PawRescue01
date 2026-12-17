import { ShieldAlert } from 'lucide-react';
import ModulePlaceholder from '../../../components/common/ModulePlaceholder';

export default function RescuePage() {
  return (
    <ModulePlaceholder
      badge="Rescue Module Placeholder"
      title="Animal Rescue Module"
      description="This placeholder marks the entry point for the Animal Rescue module. Rescue reporting, location capture, and emergency case workflows will be built on the rescue feature branch."
      owner="Keshini"
      branch="feature/rescue-module"
      directory="src/features/rescue/"
      icon={ShieldAlert}
    />
  );
}
