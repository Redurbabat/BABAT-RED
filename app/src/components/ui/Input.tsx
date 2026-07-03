import type React from 'react';
import { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, icon, iconRight, className = '', ...props }, ref) => {
    return (
      <div className="design-input-wrapper">
        {label && <label className="design-input-label">{label}</label>}
        <div className={`design-input-container ${error ? 'error' : ''}`}>
          {icon && <span className="design-input-icon">{icon}</span>}
          <input ref={ref} className={`design-input ${className}`.trim()} {...props} />
          {iconRight && <span className="design-input-icon-right">{iconRight}</span>}
        </div>
        {error && <span className="design-input-error">{error}</span>}
        {helperText && !error && <span className="design-input-helper">{helperText}</span>}
      </div>
    );
  },
);

Input.displayName = 'Input';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
  options?: Array<{ value: string | number; label: string }>;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, icon, options, children, className = '', ...props }, ref) => {
    return (
      <div className="design-select-wrapper">
        {label && <label className="design-select-label">{label}</label>}
        <div className={`design-select-container ${error ? 'error' : ''}`}>
          {icon && <span className="design-select-icon">{icon}</span>}
          <select ref={ref} className={`design-select ${className}`.trim()} {...props}>
            {options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
            {children}
          </select>
        </div>
        {error && <span className="design-select-error">{error}</span>}
        {helperText && !error && <span className="design-select-helper">{helperText}</span>}
      </div>
    );
  },
);

Select.displayName = 'Select';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, className = '', ...props }, ref) => {
    return (
      <div className="design-textarea-wrapper">
        {label && <label className="design-textarea-label">{label}</label>}
        <div className={`design-textarea-container ${error ? 'error' : ''}`}>
          <textarea ref={ref} className={`design-textarea ${className}`.trim()} {...props} />
        </div>
        {error && <span className="design-textarea-error">{error}</span>}
        {helperText && !error && <span className="design-textarea-helper">{helperText}</span>}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="design-checkbox-wrapper">
        <div className={`design-checkbox-container ${error ? 'error' : ''}`}>
          <input
            ref={ref}
            type="checkbox"
            className={`design-checkbox ${className}`.trim()}
            {...props}
          />
          {label && <label className="design-checkbox-label">{label}</label>}
        </div>
        {error && <span className="design-checkbox-error">{error}</span>}
      </div>
    );
  },
);

Checkbox.displayName = 'Checkbox';

interface ToggleProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Toggle = forwardRef<HTMLInputElement, ToggleProps>(
  ({ label, className = '', ...props }, ref) => {
    return (
      <div className="design-toggle-wrapper">
        <label className="design-toggle-container">
          <input
            ref={ref}
            type="checkbox"
            className={`design-toggle ${className}`.trim()}
            {...props}
          />
          <span className="design-toggle-slider" />
          {label && <span className="design-toggle-label">{label}</span>}
        </label>
      </div>
    );
  },
);

Toggle.displayName = 'Toggle';
