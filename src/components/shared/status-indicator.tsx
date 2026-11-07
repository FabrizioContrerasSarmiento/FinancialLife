import React from 'react';
import { CheckCircle2, XCircle, RefreshCw, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface StatusIndicatorProps {
  label: string;
  status: 'UP' | 'DOWN' | 'CHECKING' | 'ERROR';
  description?: string;
}

export function StatusIndicator({ label, status, description }: StatusIndicatorProps) {
  const getIcon = () => {
    switch (status) {
      case 'UP':
        return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
      case 'DOWN':
      case 'ERROR':
        return <XCircle className="w-5 h-5 text-rose-600" />;
      case 'CHECKING':
        return <RefreshCw className="w-5 h-5 text-amber-500 animate-spin" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-text-muted" />;
    }
  };

  const getBadgeVariant = () => {
    switch (status) {
      case 'UP':
        return 'success';
      case 'DOWN':
      case 'ERROR':
        return 'error';
      case 'CHECKING':
        return 'warning';
      default:
        return 'subtle';
    }
  };

  return (
    <div className="flex items-center justify-between p-4 border border-line-subtle bg-white text-dark">
      <div className="flex items-center gap-3">
        {getIcon()}
        <div>
          <h4 className="text-sm font-bold text-dark">{label}</h4>
          {description && <p className="text-xs text-text-secondary">{description}</p>}
        </div>
      </div>
      <Badge variant={getBadgeVariant()}>{status}</Badge>
    </div>
  );
}
