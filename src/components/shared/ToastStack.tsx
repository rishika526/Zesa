'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';

export function ToastStack() {
  const toasts = useWorkspaceStore((s) => s.toasts);
  const dismissToast = useWorkspaceStore((s) => s.dismissToast);

  return (
    <div
      className="no-print pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const Icon =
            toast.variant === 'success'
              ? CheckCircle2
              : toast.variant === 'warning'
              ? AlertCircle
              : Info;

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-[#42342D] bg-[var(--accent-cocoa)] px-4 py-3 text-[#FFFDF9]"
            >
              <Icon
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  toast.variant === 'success'
                    ? 'text-[#A9D5B8]'
                    : toast.variant === 'warning'
                    ? 'text-[#F3C1A2]'
                    : 'text-[#E7C6B6]'
                }`}
                strokeWidth={1.6}
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium leading-snug">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-[11px] text-[#D8CCC2]">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded-md p-0.5 text-[#C5B7AC] hover:text-[#FFFDF9] cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
