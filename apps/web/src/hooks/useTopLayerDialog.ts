/**
 * useTopLayerDialog (SRP: manages native <dialog> showModal lifecycle, closedby="any" pointer fallback,
 * and discrete display/overlay exit animation fallback for Firefox/Safari).
 * Depends on: React. Excludes: domain content.
 */

import { useCallback, useEffect, useRef } from 'react';

let cachedDisplayTransitionSupport: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) return cachedDisplayTransitionSupport;
  if (typeof window === 'undefined' || !document.body) return false;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete')) {
    cachedDisplayTransitionSupport = false;
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

function isPointerOutside(e: PointerEvent, dialog: HTMLDialogElement): boolean {
  const r = dialog.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
}

export function useTopLayerDialog(open: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closingRef = useRef(false);

  const requestAnimatedClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open || closingRef.current) return;
    closingRef.current = true;

    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => window.setTimeout(r, 260))
        ]);
      }
      dialog.removeAttribute('data-closing');
    }

    if (dialog.open) {
      dialog.returnValue = '';
      dialog.close();
    }
    closingRef.current = false;
    onClose();
  }, [onClose]);

  // Synchronize React `open` state -> native showModal() / close()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      dialog.removeAttribute('data-closing');
      closingRef.current = false;
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open && !closingRef.current) {
      dialog.returnValue = '';
      dialog.close();
    }
  }, [open]);

  // Wire native cancel (Esc / back gesture), close, and closedby="any" fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      void requestAnimatedClose();
    };

    const handleClose = () => {
      dialog.returnValue = '';
      if (!closingRef.current && open) {
        onClose();
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);

    // Fallback light-dismiss only when native closedby is unavailable (e.g. Safari)
    let cleanupFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isPointerOutside(e, dialog);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isPointerOutside(e, dialog)) {
          void requestAnimatedClose();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      cleanupFallback?.();
    };
  }, [open, onClose, requestAnimatedClose]);

  return { dialogRef, requestAnimatedClose };
}
