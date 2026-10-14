import type { ReactNode } from 'react';

type GameDialogProps = {
  title: string;
  /** Omit to make the dialog non-dismissible (no close button and no overlay click). */
  onClose?: () => void;
  children: ReactNode;
};

/** Shared modal shell: dimmed overlay, ribbon title, and an optional close button. Pointer and touch only. */
export function GameDialog({ title, onClose, children }: GameDialogProps) {
  return (
    <div className="dialog-overlay" onClick={onClose}>
      <section
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={event => event.stopPropagation()}
      >
        <div className="ribbon">
          <h2 className="ribbon-title">{title}</h2>
        </div>
        {onClose && (
          <button type="button" className="dialog-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        )}
        <div className="dialog-body">{children}</div>
      </section>
    </div>
  );
}
