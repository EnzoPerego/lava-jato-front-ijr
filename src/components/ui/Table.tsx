import type { TableHTMLAttributes } from "react";
import "./Table.css";

export function Table({ className = "", ...rest }: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="ui-table-wrapper">
      <table className={`ui-table ${className}`} {...rest} />
    </div>
  );
}
