import { useRef, type ReactNode } from 'react';

type Props = {
  /** Read by screen readers when the dialog opens. */
  label: string;
  /** Called after Escape, a click on the background, or when the browser closes the dialog. */
  onClose: () => void;
  children: ReactNode;
};

// showModal makes the page behind inert and keeps the keyboard inside. Closing
// before React removes the element gives the focus back to the button that
// opened it.
function openModal(dialog: HTMLDialogElement) {
  dialog.showModal();
  return () => dialog.close();
}

/** Shows a dialog panel over the page. Render it only while it is open. */
export default function Dialog({ label, onClose, children }: Props) {
  // A click counts only if it also began on the background, so selecting text
  // and letting go outside the panel does not close it.
  const pressedOutside = useRef(false);

  return (
    <dialog
      ref={openModal}
      aria-label={label}
      onClose={(event) => {
        // In development React opens it twice, so the first close is ignored.
        if (!event.currentTarget.open) onClose();
      }}
      // The background belongs to the dialog element, the panel is its child.
      onPointerDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedOutside.current && event.target === event.currentTarget)
          event.currentTarget.close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] bg-transparent p-2 backdrop:bg-ink/40"
    >
      {children}
    </dialog>
  );
}
