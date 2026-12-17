import { cn } from '../../utils/cn';

/**
 * Shared centered page container for consistent horizontal rhythm.
 */
export default function PageContainer({ children, className }) {
  return (
    <div className={cn('mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8', className)}>
      {children}
    </div>
  );
}
