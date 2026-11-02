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
    <button
      type="submit"
      disabled={disabled || isSubmitting}
      className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${className}`}
    >
      {isSubmitting ? (
        <svg
          className="animate-spin h-5 w-5 text-white mr-2"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v8H4z"
          />
        </svg>
      ) : null}
      {children}
    </button>
  );
};

