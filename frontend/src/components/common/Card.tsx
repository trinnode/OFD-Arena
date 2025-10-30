import React, { type ReactNode } from "react";

interface CardProps {
  // Card content
  children: ReactNode;
  // Optional title
  title?: string;
  // Optional description
  description?: string;
  // Make card hoverable
  hoverable?: boolean;
  // Custom className
  className?: string;
}

// Reusable card component
export const Card: React.FC<CardProps> = ({
  children,
  title,
  description,
  hoverable = false,
  className = "",
}) => {
  const cardClass = hoverable ? "card-hover" : "card";

  return (
    <div className={`${cardClass} ${className}`}>
      {title && (
        <div className="mb-4 pb-4 border-b border-primary-500/20">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          {description && (
            <p className="text-sm text-gray-400 mt-1">{description}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
};
