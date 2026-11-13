import {
  Button,
} from "@/components/ui";
import React from 'react';

interface AuthSubmitButtonProps {
  /** Disables button when true */
  disabled?: boolean;
  /** Show loading spinner when true */
  isSubmitting?: boolean;
  /** Button label */
  children: React.ReactNode;
  /** Additional CSS classes */
  className?: string;
}

export const AuthSubmitButton: React.FC<AuthSubmitButtonProps> = ({
  disabled = false,
  isSubmitting = false,
  children,
  className = '',
}) => {
  return (
    <Button
      type="submit"
      disabled={disabled}
      isLoading={isSubmitting}
      className={`w-full py-2 px-4 shadow-sm text-sm font-medium ${className}`}
    >
      {children}
    </Button>
  );
};

