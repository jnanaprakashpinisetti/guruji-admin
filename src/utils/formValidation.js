/**
 * Small reusable schema validator for FormBuilder forms.
 * Supported rules: required, minLength, maxLength, min, max, pattern, email, custom.
 */
export function validateForm(values, fields) {
  const errors = {};
  for (const field of fields) {
    const value = values[field.name];
    const empty = value == null || (typeof value === "string" && !value.trim());
    if (field.required && empty) { errors[field.name] = `${field.label || field.name} is required.`; continue; }
    if (empty) continue;
    if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) errors[field.name] = "Enter a valid email address.";
    else if (field.minLength != null && String(value).length < field.minLength) errors[field.name] = `Enter at least ${field.minLength} characters.`;
    else if (field.maxLength != null && String(value).length > field.maxLength) errors[field.name] = `Use no more than ${field.maxLength} characters.`;
    else if (field.min != null && Number(value) < Number(field.min)) errors[field.name] = `Value must be at least ${field.min}.`;
    else if (field.max != null && Number(value) > Number(field.max)) errors[field.name] = `Value must be no more than ${field.max}.`;
    else if (field.pattern && !(new RegExp(field.pattern).test(String(value)))) errors[field.name] = field.patternMessage || "Invalid format.";
    else if (field.validate) { const message = field.validate(value, values); if (message) errors[field.name] = message; }
  }
  return errors;
}
