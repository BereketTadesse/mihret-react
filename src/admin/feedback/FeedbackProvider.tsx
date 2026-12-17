import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button, Icon, Modal } from '../components/ui';
import { FeedbackContext, type ConfirmOptions, type Feedback } from './feedbackContext';

type Toast = { id: number; message: string; tone: 'success' | 'error' };

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [dialog, setDialog] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);
  const nextId = useRef(0);

  const toast = useCallback<Feedback['toast']>((message, tone = 'success') => {
    const id = ++nextId.current;
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const confirm = useCallback<Feedback['confirm']>((opts) => {
    setDialog(opts);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = useCallback((result: boolean) => {
    resolver.current?.(result);
    resolver.current = null;
    setDialog(null);
  }, []);

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}

      <Modal
        open={Boolean(dialog)}
        onClose={() => close(false)}
        title={dialog?.title ?? ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => close(false)}>
              Cancel
            </Button>
            <Button variant={dialog?.danger ? 'danger' : 'primary'} onClick={() => close(true)} autoFocus>
              {dialog?.confirmLabel ?? 'Confirm'}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-on-surface-variant">{dialog?.message}</p>
      </Modal>

      <div className="pointer-events-none fixed bottom-6 left-1/2 z-[200] flex w-[min(92vw,380px)] -translate-x-1/2 flex-col gap-2 md:left-auto md:right-6 md:translate-x-0">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="pointer-events-auto flex items-center gap-3 rounded-xl border border-outline-variant/20 bg-inverse-surface px-4 py-3 text-sm font-medium text-surface shadow-2xl"
              role="status"
            >
              <Icon
                name={t.tone === 'success' ? 'check_circle' : 'error'}
                filled
                className={t.tone === 'success' ? 'text-emerald-400' : 'text-red-400'}
              />
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </FeedbackContext.Provider>
  );
}
