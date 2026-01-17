import { Link } from '@/i18n/navigation';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-app flex flex-col items-center justify-center p-6">
      <h1 className="text-6xl font-mono text-accent mb-4">404</h1>
      <p className="text-secondary mb-8">Page not found</p>
      <Link 
        href="/"
        className="px-6 py-3 bg-surface border border-border rounded-md text-primary hover:border-secondary transition-colors"
      >
        Go home
      </Link>
    </div>
  );
}
