import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Pressable, View } from 'react-native';
import { Theme, createStyles, fixedColor } from '@/constants/theme';

/** Web: Escape closes the dialog. */
export function useEscapeToClose(onClose: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, enabled]);
}

/**
 * Desktop website: a sheet opens as a centred dialog (max 560 wide) over a
 * dimmed page — top bar included, so it is rendered into document.body —
 * instead of sliding up from the bottom. Escape or a click on the backdrop
 * closes it; focus moves into the dialog when it opens.
 * Only rendered on desktops — phones keep their sheets.
 */
export function DesktopDialog({
  children,
  onClose,
  label,
  width = 560,
  fill = false,
}: {
  children: React.ReactNode;
  onClose: () => void;
  /** Accessible name of the dialog, e.g. "Check-in". */
  label: string;
  width?: number;
  /** Give the dialog a fixed height (for content that scrolls inside). */
  fill?: boolean;
}) {
  useEscapeToClose(onClose);
  const box = useRef<React.ElementRef<typeof View>>(null);
  useEffect(() => {
    (box.current as unknown as { focus?: () => void } | null)?.focus?.();
  }, []);

  const overlay = (
    <View style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={`Close ${label}`} />
      <View
        ref={box}
        role="dialog"
        aria-modal
        aria-label={label}
        tabIndex={-1}
        style={[styles.dialog, { maxWidth: width }, fill && styles.fill]}
      >
        {children}
      </View>
    </View>
  );
  return typeof document === 'undefined' ? overlay : createPortal(overlay, document.body);
}

const styles = createStyles(() => ({
  overlay: {
    ...({ position: 'fixed' } as object),
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Theme.space.lg,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: fixedColor('rgba(43, 20, 40, 0.52)'),
  },
  dialog: {
    width: '100%',
    maxHeight: '100%',
    backgroundColor: Theme.colors.background,
    borderRadius: Theme.radius.xl,
    overflow: 'hidden',
    ...({ boxShadow: '0 24px 60px rgba(43, 20, 40, 0.28)' } as object),
  },
  fill: { height: '100%', maxHeight: 820 },
}));
