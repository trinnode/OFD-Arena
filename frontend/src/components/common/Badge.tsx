import React from "react";

type BadgeVariant = "success" | "warning" | "error" | "info";

interface BadgeProps {
  // Badge text
  children: React.ReactNode;
  // Badge style variant
  variant?: BadgeVariant;
  // Custom className
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  success: "badge-success",
  warning: "badge-warning",
  error: "badge-error",
  info: "badge-info",
};

// Badge component for tags and labels
export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "info",
  className = "",
}) => {
  return (
    <span className={`${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
};
