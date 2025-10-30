import React from "react";

interface GameModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

/// @notice Modal wrapper for game components
export const GameModal: React.FC<GameModalProps> = ({
  isOpen,
  onClose,
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/90 backdrop-blur-md"
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative w-full max-w-7xl max-h-[95vh] overflow-auto rounded-2xl bg-dark-100 border-2 border-primary-500/50 shadow-neon-lg animate-scale-in">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-game text-xs rounded-lg transition-all duration-300 shadow-neon hover:shadow-neon-lg transform hover:scale-105"
          aria-label="Close game modal"
        >
          <span className="flex items-center gap-2">
            <span>✕</span>
            <span>CLOSE</span>
          </span>
        </button>

        {/* Game Content */}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};
