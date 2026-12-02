"use client";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Sparkles, X } from "lucide-react";
import { accountAccessEnabled } from "@/lib/features";
export function GuestNotice({
  open,
  onDismiss,
  onOpen,
  onSignUp,
}: {
  open: boolean;
  onDismiss: () => void;
  onOpen: () => void;
  onSignUp: () => void;
}) {
  const reduced = useReducedMotion();
  const dismiss = useRef(onDismiss);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    dismiss.current = onDismiss;
  }, [onDismiss]);
  useEffect(() => {
    timer.current = setTimeout(() => dismiss.current(), 3500);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  const stopAutoClose = () => {
    if (timer.current) clearTimeout(timer.current);
  };
  const transition = { duration: reduced ? 0 : 0.18 };
  return (
    <AnimatePresence initial={false} mode="wait">
      {open ? (
        <motion.aside
          key="notice"
          className="guest-ribbon"
          aria-label="Guest adventure"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={transition}
          onFocusCapture={stopAutoClose}
        >
          <span className="guest-notice-icon" aria-hidden="true">
            <Sparkles size={24} />
          </span>
          <span className="guest-notice-copy">
            <strong>You&apos;re exploring as a guest</strong>
            <small>Progress stays in this browser.</small>
          </span>
          <button
            className="guest-signup"
            disabled={!accountAccessEnabled}
            onClick={onSignUp}
          >
            Sign up
          </button>
          <button
            className="guest-dismiss"
            aria-label="Dismiss guest notice"
            onClick={() => {
              stopAutoClose();
              onDismiss();
            }}
          >
            <X size={22} />
          </button>
        </motion.aside>
      ) : (
        <motion.button
          key="icon"
          className="guest-notice-reopen"
          aria-label="Open guest notice"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={transition}
          onClick={() => {
            stopAutoClose();
            onOpen();
          }}
        >
          <Sparkles size={24} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
