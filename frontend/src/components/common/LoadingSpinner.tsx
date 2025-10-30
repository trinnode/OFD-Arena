import React from "react";

interface LoadingSpinnerProps {
  // Size of spinner
  size?: "sm" | "md" | "lg" | "xl";
  // Optional text below spinner
  text?: string;
  // Variant style
  variant?: "primary" | "neon" | "pulse";
}

const sizeClasses = {
  sm: "w-6 h-6",
  md: "w-12 h-12",
  lg: "w-16 h-16",
  xl: "w-24 h-24",
};

/// Gaming-themed loading spinner with neon effects
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = "md",
  text,
  variant = "neon",
}) => {
  if (variant === "neon") {
    return (
      <div className="flex flex-col items-center justify-center space-y-4">
        {/* Neon ring spinner */}
        <div className="relative">
          {/* Outer glow */}
          <div
            className={`${sizeClasses[size]} absolute inset-0 rounded-full bg-gradient-to-r from-primary-500 to-purple-500 blur-lg opacity-50 animate-pulse-fast`}
          ></div>

          {/* Spinning ring */}
          <div
            className={`${sizeClasses[size]} relative border-4 border-transparent bg-gradient-to-r from-primary-500 via-purple-500 to-primary-500 rounded-full animate-spin bg-clip-padding`}
            style={{
              background:
                "conic-gradient(from 90deg, #f97316, #a855f7, #f97316)",
              WebkitMask:
                "radial-gradient(farthest-side, transparent calc(100% - 4px), #fff 0)",
              mask: "radial-gradient(farthest-side, transparent calc(100% - 4px), #fff 0)",
            }}
          ></div>

          {/* Center dot */}
          <div
            className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 ${
              size === "sm"
                ? "w-2 h-2"
                : size === "md"
                ? "w-3 h-3"
                : size === "lg"
                ? "w-4 h-4"
                : "w-6 h-6"
            } rounded-full bg-gradient-to-r from-primary-500 to-purple-500 animate-pulse`}
          ></div>
        </div>

        {/* Loading text */}
        {text && (
          <span className="font-game text-xs text-primary-400 neon-text animate-pulse">
            {text}
          </span>
        )}
      </div>
    );
  }

  if (variant === "pulse") {
    return (
      <div className="flex flex-col items-center justify-center space-y-4">
        {/* Pulsing circles */}
        <div className="relative flex items-center justify-center">
          <div
            className={`${sizeClasses[size]} absolute rounded-full bg-primary-500/30 animate-ping`}
          ></div>
          <div
            className={`${sizeClasses[size]} absolute rounded-full bg-purple-500/20 animate-ping`}
            style={{ animationDelay: "0.2s" }}
          ></div>
          <div
            className={`${sizeClasses[size]} rounded-full bg-gradient-to-r from-primary-500 to-purple-500 animate-pulse`}
          ></div>
        </div>

        {text && (
          <span className="font-game text-xs text-gray-300 animate-pulse">
            {text}
          </span>
        )}
      </div>
    );
  }

  // Default primary variant
  return (
    <div className="flex flex-col items-center justify-center space-y-3">
      <div className="relative">
        <div
          className={`${sizeClasses[size]} border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin shadow-neon-orange`}
        ></div>
      </div>
      {text && (
        <span className="text-sm text-gray-400 font-game text-xs">{text}</span>
      )}
    </div>
  );
};
