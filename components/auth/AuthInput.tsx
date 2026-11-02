import React from 'react';
import { FieldError, UseFormRegister } from 'react-hook-form';

interface AuthInputProps {
  /** The field name used by React Hook Form */
  name: string;
  /** Human‑readable label */
  label: string;
  /** Input type, defaults to "text" */
  type?: React.HTMLInputTypeAttribute;
  /** RHF register function */
  register: UseFormRegister<any>;
  /** Validation error for this field */
  error?: FieldError;
  /** Optional placeholder */
  placeholder?: string;
  /** Additional CSS classes */
  className?: string;
  /** Disabled state */
  disabled?: boolean;
}

export const AuthInput: React.FC<AuthInputProps> = ({
  name,
  label,
  type = 'text',
  register,
  error,
  placeholder,
  className = '',
  disabled = false,
}) => {
  return (
    <div className={`mb-4 ${className}`}>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        id={name}
        type={type}
        placeholder={placeholder}
        disabled={disabled}
        {...register(name)}
        className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 ${error ? 'border-red-500' : ''}`}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600" role="alert">
          {error.message}
        </p>
      )}
    </div>
  );
};
