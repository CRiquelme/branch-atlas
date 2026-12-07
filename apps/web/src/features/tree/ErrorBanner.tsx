import { X } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import type { ErrorBannerProps } from '../../types/index.js';

export function ErrorBanner({ error, onDismiss }: ErrorBannerProps) {
  return (
    <div className="error-banner" role="alert">
      {error}
      <Button onClick={onDismiss} aria-label={messages.closeError}>
        <X size={14} aria-hidden="true" />
      </Button>
    </div>
  );
}
