import { useId, type SelectHTMLAttributes } from "react";
import "./Input.css";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
}

export function Select({ label, id, className = "", children, ...rest }: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className="ui-field">
      <label className="ui-field__label" htmlFor={selectId}>
        {label}
      </label>
      <select id={selectId} className={`ui-select ${className}`} {...rest}>
        {children}
      </select>
    </div>
  );
}
