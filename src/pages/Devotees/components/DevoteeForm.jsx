import React, { useMemo, useState } from "react";
import {
  Button,
  Checkbox,
  FormField,
  Input,
  Select,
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
  const districts = useMemo(
    () => getDistrictsByState(values.state),
    [values.state]
  );
  const set = (key, value) => setValues((old) => ({ ...old, [key]: value }));
  const today = new Date().toISOString().slice(0, 10);
  const minDobDate = new Date();
  minDobDate.setFullYear(minDobDate.getFullYear() - 90);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (
      !values.firstName.trim() ||
      !/^[6-9]\d{9}$/.test(values.cell) ||
      !values.city.trim()
    ) {
      setError(
        "Enter First Name, a valid 10-digit mobile number and City / Place."
      );
      return;
    }
    if (
      values.dob &&
      (values.dob < minDobDate.toISOString().slice(0, 10) || values.dob > today)
    ) {
      setError("Date of birth must be within the last 90 years.");
      return;
    }
    try {
      await onSubmit({
        ...values,
        whatsapp: values.sameAsMobile ? values.cell : values.whatsapp,
      });
    } catch (e) {
      setError(e.message || "Unable to save devotee.");
    }
  };
  return (
    <form className="devotee-form" onSubmit={submit}>
      <div className="devotee-form__section">
        <h3>Personal Information</h3>
        <div className="devotee-form__grid">
          {/* <FormField label="Title"><Select value={values.title} onChange={(e) => set("title", e.target.value)} placeholder="Select" options={["Mr.", "Mrs.", "Ms.", "Kum.", "Dr."]} /></FormField> */}
          <FormField label="First Name" required>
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
          <FormField label="Date of Birth">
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
          <FormField label="Email">
            <Input
              type="email"
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="Email address"
            />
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
              options={INDIA_STATES}
            />
          </FormField>
          <FormField label="District">
            <Select
              value={values.district}
              onChange={(e) => set("district", e.target.value)}
              placeholder="Select district"
              options={districts}
            />
          </FormField>
          <FormField label="Mandal">
            <Input
              value={values.mandal}
              onChange={(e) => set("mandal", e.target.value)}
              placeholder="Mandal"
            />
          </FormField>
          <FormField label="City / Place" required>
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
            <div className="devotee-photo-input">
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => set("photoFile", e.target.files?.[0] || null)}
              />
              <Input
                type="file"
                accept="image/*"
                capture="user"
                aria-label="Take live photo"
                onChange={(e) => set("photoFile", e.target.files?.[0] || null)}
              />
            </div>
            {values.photoFile && <small>{values.photoFile.name}</small>}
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
