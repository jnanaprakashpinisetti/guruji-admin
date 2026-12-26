import React, { useMemo, useState } from "react";
import {
  Button,
  Checkbox,
  FormField,
  Input,
  Select,
  PhotoCapture,
} from "../../../components/componentRegistry";
import { INDIA_STATES, getDistrictsByState } from "../../../data/locations";

const blank = {
  title: "",
  firstName: "",
  lastName: "",
  cell: "",
  whatsapp: "",
  sameAsMobile: true,
  email: "",
  darshana: "Sarva Darshana",
  dob: "",
  noOfPersons: "1",
  gender: "",
  state: "",
  district: "",
  mandal: "",
  city: "",
  photoFile: null,
};
export default function DevoteeForm({
  initial = {},
  onSubmit,
  onCancel,
  submitting,
}) {
  const [values, setValues] = useState({
    ...blank,
    ...initial,
    cell: initial.cell || initial.mobileNumber || "",
    whatsapp: initial.whatsapp || initial.whatsappNumber || "",
    sameAsMobile:
      initial.sameAsMobile ??
      (initial.whatsapp ||
        initial.whatsappNumber ||
        initial.cell ||
        initial.mobileNumber) === (initial.cell || initial.mobileNumber),
  });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const districts = useMemo(
    () => getDistrictsByState(values.state),
    [values.state]
  );
  const set = (key, value) => {
    setValues((old) => ({ ...old, [key]: value }));
    setFieldErrors((old) => { const next = { ...old }; delete next[key]; return next; });
  };
  const today = new Date().toISOString().slice(0, 10);
  const minDobDate = new Date();
  minDobDate.setFullYear(minDobDate.getFullYear() - 90);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const nextErrors = {};
    if (!values.firstName.trim()) nextErrors.firstName = "First name is required.";
    if (!/^[6-9]\d{9}$/.test(values.cell || "")) nextErrors.cell = "Enter a valid 10-digit mobile number.";
    if (!values.city.trim()) nextErrors.city = "City / Place is required.";
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) nextErrors.email = "Enter a valid email address.";
    if (values.dob && (values.dob < minDobDate.toISOString().slice(0,10) || values.dob > today)) nextErrors.dob = "Date of birth must be within the last 90 years.";
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    try {
      await onSubmit({
        ...values,
        whatsapp: values.sameAsMobile ? values.cell : values.whatsapp,
      });
    } catch (e) {
      const message = e.message || "Unable to save devotee.";
      if (/mobile/i.test(message)) setFieldErrors((old) => ({ ...old, cell: message }));
      else if (/email/i.test(message)) setFieldErrors((old) => ({ ...old, email: message }));
      else setError(message);
    }
  };
  return (
    <form className="devotee-form" onSubmit={submit}>
      <div className="devotee-form__section">
        <h3>Personal Information</h3>
        <div className="devotee-form__grid">
          {/* <FormField label="Title"><Select value={values.title} onChange={(e) => set("title", e.target.value)} placeholder="Select" options={["Mr.", "Mrs.", "Ms.", "Kum.", "Dr."]} /></FormField> */}
          <FormField label="First Name" required error={fieldErrors.firstName}>
            <Input
              value={values.firstName}
              onChange={(e) => set("firstName", e.target.value)}
              placeholder="First name"
            />
          </FormField>
          <FormField label="Last Name">
            <Input
              value={values.lastName}
              onChange={(e) => set("lastName", e.target.value)}
              placeholder="Last name"
            />
          </FormField>
          <FormField label="Gender" required>
            <Select
              value={values.gender}
              onChange={(e) => set("gender", e.target.value)}
              placeholder="Select gender"
              options={["Male", "Female", "Other"]}
            />
          </FormField>
          <FormField label="Date of Birth" error={fieldErrors.dob}>
            <Input
              type="date"
              min={minDobDate.toISOString().slice(0, 10)}
              max={today}
              value={values.dob}
              onChange={(e) => set("dob", e.target.value)}
            />
          </FormField>
          <FormField label="WhatsApp Number">
            <Input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              disabled={values.sameAsMobile}
              value={values.sameAsMobile ? values.cell : values.whatsapp}
              onChange={(e) =>
                set("whatsapp", e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              placeholder="WhatsApp number"
            />
            <Checkbox
              checked={values.sameAsMobile}
              onChange={(e) => set("sameAsMobile", e.target.checked)}
              label="Same as mobile number"
            />
          </FormField>
          <FormField label="Email" error={fieldErrors.email}>
            <Input
              type="email"
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="Email address"
            />
          </FormField>
          <FormField label="Darshana">
            <Select value={values.darshana} onChange={(e) => set("darshana", e.target.value)} options={["Sarva Darshana","Special Darshana","VIP Darshana","Mouna Darshana"]}/>
          </FormField>
          <FormField label="No. of Persons">
            <Input
              type="number"
              min="1"
              max="99"
              value={values.noOfPersons}
              onChange={(e) => set("noOfPersons", e.target.value)}
            />
          </FormField>
          {/* <FormField label="Mobile Number" required><Input type="tel" inputMode="numeric" maxLength={10} value={values.cell} disabled onChange={(e) => set("cell", e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit mobile number" /></FormField> */}
        </div>
      </div>
      <div className="devotee-form__section">
        <h3>Address Information</h3>
        <div className="devotee-form__grid">
          <FormField label="State">
            <Select
              value={values.state}
              onChange={(e) => {
                set("state", e.target.value);
                set("district", "");
              }}
              placeholder="Select state"
              options={INDIA_STATES} searchable
            />
          </FormField>
          <FormField label="District">
            <Select
              value={values.district}
              onChange={(e) => set("district", e.target.value)}
              placeholder="Select district"
              options={districts} searchable
            />
          </FormField>
          <FormField label="Mandal">
            <Input
              value={values.mandal}
              onChange={(e) => set("mandal", e.target.value)}
              placeholder="Mandal"
            />
          </FormField>
          <FormField label="City / Place" required error={fieldErrors.city}>
            <Input
              value={values.city}
              onChange={(e) => set("city", e.target.value)}
              placeholder="City / Place"
            />
          </FormField>
          <FormField
            label="Photo (optional, max 75 KB)"
            hint="Optional image. TODO: Make upload required after Firebase Storage is enabled."
          >
            <PhotoCapture value={values.photoFile} onChange={(file) => set("photoFile", file)} label="Upload Photo" />
          </FormField>
        </div>
      </div>
      {error && (
        <div className="devotee-inline-error" role="alert">
          {error}
        </div>
      )}
      <div className="devotee-form__actions">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting} disabled={submitting}>
          Save Devotee
        </Button>
      </div>
    </form>
  );
}
