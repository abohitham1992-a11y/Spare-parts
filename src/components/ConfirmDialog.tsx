import { useI18n } from '@/i18n/I18nContext';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, message, onConfirm, onCancel }: ConfirmDialogProps) {
  const { t, tr } = useI18n();
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[55] bg-brand-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-up"
      onClick={onCancel}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-full bg-rose-100 grid place-items-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6 text-rose-600" />
        </div>
        <p className="text-sm text-brand-800 mb-6">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            {t(tr.common.cancel)}
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 transition-colors"
          >
            {t(tr.common.delete)}
          </button>
        </div>
      </div>
    </div>
  );
}
