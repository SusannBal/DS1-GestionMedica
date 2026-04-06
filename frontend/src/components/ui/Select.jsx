import React from 'react';

const Select = React.forwardRef(({ label, error, options = [], className = '', ...props }, ref) => {
  return (
    <div className={`w-full ${className}`}>
      {label && <label className="field-label">{label}</label>}
      <select
        ref={ref}
        className={`field-input ${error ? 'field-input-error' : ''}`}
        {...props}
      >
        <option value="">Seleccionar...</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
});

Select.displayName = 'Select';

export default Select;
