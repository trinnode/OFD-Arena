import React, { type ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /// Optional variant for styling
  variant?: "primary" | "secondary" | "danger";
  /// Show loading state
  loading?: boolean;
  /// Show full width
  fullWidth?: boolean;
  /// Custom size
  size?: "sm" | "md" | "lg";
}

/// @notice Reusable button component
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      loading = false,
      variant = "primary",
      fullWidth = false,
      size = "md",
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseClasses =
      "font-semibold transition-all rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-dark-100";

    const variantClasses = {
      primary: "btn-primary",
      secondary: "btn-secondary",
      danger:
        "px-6 py-3 rounded-lg font-semibold bg-red-600 hover:bg-red-700 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed",
    };

    const sizeClasses = {
      sm: "px-3 py-1 text-sm",
      md: "px-6 py-3 text-base",
      lg: "px-8 py-4 text-lg",
    };

    const widthClass = fullWidth ? "w-full" : "";

    return (
      <button
        ref={ref}
        className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="spinner w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="12" cy="12" r="10" />
            </svg>
            Loading...
          </span>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
