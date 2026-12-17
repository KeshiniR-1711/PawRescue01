import { HeartHandshake } from 'lucide-react';
import ModulePlaceholder from '../../../components/common/ModulePlaceholder';

export default function AdoptionPage() {
  return (
    <ModulePlaceholder
      badge="Adoption Module Placeholder"
      title="Animal Adoption Module"
      description="This placeholder reserves the entry point for the Animal Adoption module. Adoption listings and application features will be implemented independently by Vijay."
      owner="Vijay"
      branch="feature/adoption-module"
      directory="src/features/adoption/"
      icon={HeartHandshake}
    />
  );
}
