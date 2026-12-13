import React, { useEffect, useRef } from 'react';

// In-app replacement for window.confirm: keeps the cafe styling, names the
// affected item, closes on Escape or overlay click, and starts focus on the
// safe choice (Cancel) so Enter never deletes by accident.
const ConfirmDialog = ({
    open,
    title,
    children,
    confirmLabel = 'Delete',
    cancelLabel = 'Cancel',
    busyLabel = 'Deleting…',
    busy = false,
    onConfirm,
    onCancel,
}) => {
    const cancelRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const previouslyFocused = document.activeElement;
        cancelRef.current?.focus();

        const onKeyDown = (e) => {
            if (e.key === 'Escape' && !busy) onCancel();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
                previouslyFocused.focus();
            }
        };
    }, [open, busy, onCancel]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-body"
        >
            <div
                className="absolute inset-0 bg-gray-900 bg-opacity-50"
                aria-hidden="true"
                onClick={busy ? undefined : onCancel}
            ></div>
            <div className="relative w-full max-w-sm bg-white rounded-lg shadow-xl p-6">
                <h2 id="confirm-dialog-title" className="text-lg font-semibold text-gray-900">
                    {title}
                </h2>
                <div id="confirm-dialog-body" className="mt-2 text-sm text-gray-600">
                    {children}
                </div>
                <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={onCancel}
                        disabled={busy}
                        className="px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:opacity-50"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={busy}
                        className="px-4 py-2 rounded-md bg-red-600 text-white font-medium hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                    >
                        {busy ? busyLabel : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;
