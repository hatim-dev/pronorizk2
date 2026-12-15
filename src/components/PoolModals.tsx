import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/75 backdrop-blur-sm p-4"
      onClick={onCancel}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111827] p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#DC2626]/10 dark:bg-[#DC2626]/15 border border-[#DC2626]/30 dark:border-[#DC2626]/40 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-[#DC2626] dark:text-[#F87171]" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2
              id="confirm-dialog-title"
              className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              {title}
            </h2>
            <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1E293B] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#94A3B8] transition-colors"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-xs font-bold text-white transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface PoolNameModalProps {
  isOpen: boolean;
  mode: 'save' | 'duplicate';
  summaryText: string;
  initialName?: string;
  forbiddenExactName?: string;
  onConfirm: (name: string) => void;
  onClose: () => void;
}

export const PoolNameModal: React.FC<PoolNameModalProps> = ({
  isOpen,
  mode,
  summaryText,
  initialName = '',
  forbiddenExactName,
  onConfirm,
  onClose,
}) => {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName(initialName);
    setError(null);
    setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 40);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, initialName, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Veuillez saisir un nom pour ce pool.');
      inputRef.current?.focus();
      return;
    }
    if (
      mode === 'duplicate' &&
      forbiddenExactName &&
      trimmed.toLowerCase() === forbiddenExactName.trim().toLowerCase()
    ) {
      setError('Veuillez saisir un nom différent du pool d’origine.');
      inputRef.current?.focus();
      return;
    }
    onConfirm(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 dark:bg-black/75 backdrop-blur-sm p-4 pt-12 sm:pt-20"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pool-name-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111827] p-5 sm:p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2
              id="pool-name-modal-title"
              className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              {mode === 'save' ? 'Enregistrer le pool' : 'Dupliquer le pool'}
            </h2>
            <p className="mt-0.5 text-xs text-[#475569] dark:text-[#94A3B8]">{summaryText}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <label
            htmlFor="pool-name-input"
            className="block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] mb-2"
          >
            {mode === 'save' ? 'Nom du pool' : 'Nouveau nom du pool'}
          </label>
          <input
            ref={inputRef}
            id="pool-name-input"
            type="text"
            maxLength={45}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Ex : Samedi Ligue 1"
            className="w-full min-h-[46px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1A2234] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] placeholder-[#64748B]/70 dark:placeholder-[#94A3B8]/60 focus:outline-none focus:border-[#14A0FF]"
          />
          {error && (
            <p role="alert" className="mt-2 text-xs text-[#B45309] dark:text-[#FBBF24]">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1E293B] text-xs font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] transition-colors"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14A0FF] text-sm font-bold text-[#111827] hover:bg-[#38B2FF] transition-colors"
          >
            {mode === 'save' ? 'Enregistrer' : 'Créer la copie'}
          </button>
        </div>
      </form>
    </div>
  );
};
