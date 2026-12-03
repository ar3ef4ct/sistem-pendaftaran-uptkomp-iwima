import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import api from "../../../lib/api";

const AUTO_CLOSE_DELAY_MS = 5000; // 5 seconds

const PopupPoster = ({ previewConfig = null, onClosePreview = null }) => {
  const [show, setShow] = useState(false);
  const [config, setConfig] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const autoCloseTimer = useRef(null);
  const countdownTimer = useRef(null);

  // handleClose defined before useEffect so it can be used inside
  const handleClose = useCallback(() => {
    clearTimeout(autoCloseTimer.current);
    clearInterval(countdownTimer.current);
    setShow(false);
    setCountdown(null);

    if (previewConfig && onClosePreview) {
      onClosePreview();
    }
  }, [previewConfig, onClosePreview]);

  useEffect(() => {
    // Preview mode — always show immediately, no auto-close
    if (previewConfig) {
      setConfig(previewConfig);
      setShow(true);
      return;
    }

    // Fetch config from API
    api.get("/public/popup")
      .then((res) => {
        const data = res.data?.data;
        if (data && data.active && data.image) {
          setConfig(data);
          setTimeout(() => setShow(true), 800);
        }
      })
      .catch((err) => console.error("Failed to load popup config", err));
  }, [previewConfig]);

  // Auto-close with countdown (only in normal/public mode, not preview)
  useEffect(() => {
    if (!show || previewConfig) return;

    setCountdown(AUTO_CLOSE_DELAY_MS / 1000);

    countdownTimer.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownTimer.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    autoCloseTimer.current = setTimeout(() => {
      handleClose();
    }, AUTO_CLOSE_DELAY_MS);

    return () => {
      clearTimeout(autoCloseTimer.current);
      clearInterval(countdownTimer.current);
    };
  }, [show, previewConfig, handleClose]);

  if (!config) return null;

  const imageElement = (
    <img
      src={config.image}
      alt="Pengumuman"
      className="w-full rounded-xl shadow-2xl object-contain max-h-[85vh] bg-transparent"
      style={{
        height: config.height !== "auto" ? config.height : "auto",
      }}
    />
  );

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
          />

          {/* Popup Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative z-10 flex flex-col items-center"
            style={{
              width: config.width !== "auto" ? config.width : "auto",
              maxWidth: "100%",
            }}
          >
            {/* Close Button with countdown */}
            <button
              onClick={handleClose}
              className="absolute -top-11 right-0 flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/90 hover:bg-red-500 text-white text-xs rounded-full transition-colors backdrop-blur font-semibold"
              aria-label="Close popup"
            >
              <X size={14} />
              {countdown !== null && countdown > 0 ? (
                <span>Tutup ({countdown}s)</span>
              ) : (
                <span>Tutup</span>
              )}
            </button>

            {/* Poster Image / Link */}
            {config.link ? (
              <a
                href={config.link}
                rel="noopener noreferrer"
                className="block w-full cursor-pointer"
                title="Klik untuk info lebih lanjut"
              >
                {imageElement}
              </a>
            ) : (
              imageElement
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default PopupPoster;
