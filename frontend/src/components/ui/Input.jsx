import React from 'react';

const Input = React.forwardRef(({ label, error, className = '', ...props }, ref) => {
  return (
    <div className={`w-full ${className}`}>
      {label && <label className="field-label">{label}</label>}
      <input
        ref={ref}
        className={`field-input ${error ? 'field-input-error' : ''}`}
        {...props}
      />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
