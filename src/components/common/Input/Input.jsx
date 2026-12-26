import React from "react";
import DatePicker from "../DatePicker/DatePicker";

const Input = React.forwardRef(function Input(
  { size, className = "", invalid = false, type, value, onChange, ...props },
  ref
) {
  if (type === "date") {
    return <DatePicker id={props.id} value={value} onChange={onChange} className={className}
      min={props.min} max={props.max} disabled={props.disabled} name={props.name}
      required={props.required} onInvalid={props.onInvalid} invalid={invalid}
      aria-invalid={invalid || props["aria-invalid"] || undefined}/>;
  }
  return (
    <input ref={ref} type={type}
      className={["admin-control", size && `admin-control--${size}`, invalid && "is-invalid", className].filter(Boolean).join(" ")}
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      value={value} onChange={onChange} {...props}/>
  );
});
export default Input;
