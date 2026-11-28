import React from 'react';
import { PackageOpen } from 'lucide-react';
import { Button } from './Button';

export const EmptyState = ({
  icon: Icon = PackageOpen,
  title = 'No items found',
  description = 'Try adjusting your search criteria or filters to explore more pieces.',
  actionText,
  onAction,
  actionIcon,
  className = '',
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-12 text-center bg-white border border-dashed border-surface-border rounded-2xl ${className}`}>
      <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 border border-brand-200/70 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8" />
      </div>
      <h4 className="font-serif text-xl font-semibold text-slateText-main">{title}</h4>
      <p className="text-sm text-slateText-muted max-w-sm mt-1.5 mb-6 leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <Button variant="primary" icon={actionIcon} onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
};
