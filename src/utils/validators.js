export const isRequired = value => value !== null && value !== undefined && String(value).trim().length > 0;
export const isEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
export const isPhone = value => /^[+]?[-\s\d()]{8,16}$/.test(String(value || "").trim());
export const minLength = (value, min) => String(value ?? "").length >= min;
export const maxLength = (value, max) => String(value ?? "").length <= max;
export const isPositiveNumber = value => Number.isFinite(Number(value)) && Number(value) > 0;
export const isNonNegativeNumber = value => Number.isFinite(Number(value)) && Number(value) >= 0;
export const isValidDate = value => !Number.isNaN(new Date(value).getTime());
export const isStrongPassword = value => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/.test(String(value || ""));
export function validate(values, rules) {
  return Object.entries(rules).reduce((errors, [field, fieldRules]) => {
    for (const rule of fieldRules) {
      const valid = rule.test ? rule.test(values[field], values) : true;
      if (!valid) { errors[field] = rule.message || "Invalid value."; break; }
    }
    return errors;
  }, {});
}
