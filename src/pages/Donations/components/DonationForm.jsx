import React, { useMemo, useState } from "react";
import { Button, Checkbox, DatePicker, FormField, Input, RadioGroup, Select } from "../../../components/componentRegistry";
import { INDIA_STATES, getDistrictsByState } from "../../../data/locations";
import defaultDonorImage from "../../../assets/user_icon.svg";
import SearchableSelect from "./SearchableSelect";

const PAYMENT_OPTIONS = ["Cash", "UPI", "Online", "Bank Transfer", "Cheque", "Other"];
const TITLES = ["Mr.", "Mrs.", "Kum."];
const DONATION_TYPES = [
  { value: "One Time", label: "One Time" },
  { value: "Monthly", label: "Monthly" },
  { value: "Yearly", label: "Yearly" },
];
const emptyValues = {
  donationType: "One Time", title: "", firstName: "", lastName: "", mobileNumber: "",
  whatsappNumber: "", sameAsMobile: false, alternativeNumber: "", email: "", dob: "",
  state: "", district: "", mandal: "", city: "", amount: "", paymentThrough: "",
  monthlyReminderDay: "", nextDonationDate: "", eightyGRequested: false, panNumber: "",
};

function dateOnly(date) {
  const y = date.getFullYear(); const m = String(date.getMonth() + 1).padStart(2, "0"); const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function validate(values, minDob, maxDob) {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = "First name is required.";
  if (!/^[6-9]\d{9}$/.test(values.mobileNumber.trim())) errors.mobileNumber = "Enter a valid 10-digit Indian mobile number.";
  if (values.whatsappNumber.trim() && !/^[6-9]\d{9}$/.test(values.whatsappNumber.trim())) errors.whatsappNumber = "Enter a valid 10-digit WhatsApp number.";
  if (values.alternativeNumber.trim() && !/^[6-9]\d{9}$/.test(values.alternativeNumber.trim())) errors.alternativeNumber = "Enter a valid 10-digit mobile number.";
  if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Enter a valid email address.";
  if (!values.dob) errors.dob = "Date of birth is required.";
  else if (values.dob < minDob || values.dob > maxDob) errors.dob = "DOB must be within the last 90 years and cannot be in the future.";
  if (!values.city.trim()) errors.city = "City / Place is required.";
  if (!values.amount || !Number.isFinite(Number(values.amount)) || Number(values.amount) <= 0) errors.amount = "Enter an amount greater than zero.";
  if (!values.paymentThrough) errors.paymentThrough = "Select a payment method.";
  if (values.donationType === "Monthly" && (!values.monthlyReminderDay || Number(values.monthlyReminderDay) < 1 || Number(values.monthlyReminderDay) > 31)) errors.monthlyReminderDay = "Select a reminder day.";
  if (values.donationType === "Yearly" && (!values.nextDonationDate || values.nextDonationDate <= dateOnly(new Date()))) errors.nextDonationDate = "Select a future donation date.";
  if (values.eightyGRequested && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(values.panNumber.trim().toUpperCase())) errors.panNumber = "Enter a valid PAN (e.g. ABCDE1234F).";
  return errors;
}

export default function DonationForm({ onSubmit, onCancel, submitting = false }) {
  const [values, setValues] = useState(emptyValues);
  const today = useMemo(() => dateOnly(new Date()), []);
  const minDob = useMemo(() => { const date = new Date(); date.setFullYear(date.getFullYear() - 90); return dateOnly(date); }, []);
  const districts = useMemo(() => getDistrictsByState(values.state), [values.state]);
  const errors = useMemo(() => validate(values, minDob, today), [values, minDob, today]);
  const set = (field, value) => setValues((old) => ({ ...old, [field]: value }));
  const fieldError = (name) => errors[name] || "";
  const submit = async (event) => {
    event.preventDefault();
    if (Object.keys(errors).length) return;
    try { await onSubmit(values); } catch { /* The page-level toast reports the Firebase error; preserve form values. */ }
  };

  return (
    <form className="donation-form" onSubmit={submit} noValidate>
      <section className="donation-form__section">
        <h3>Donation Schedule</h3>
        <FormField label="Donation Type" required>
          <RadioGroup name="donationType" value={values.donationType} onChange={(value) => set("donationType", value)} options={DONATION_TYPES} />
        </FormField>
        {values.donationType === "Monthly" && (
          <FormField id="monthlyReminderDay" label="Every Month Reminder Day" required error={fieldError("monthlyReminderDay")}>
            <Select id="monthlyReminderDay" value={values.monthlyReminderDay} onChange={(e) => set("monthlyReminderDay", e.target.value)} placeholder="Select day" options={Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), label: `Day ${i + 1}` }))} />
            <small className="admin-help">For months with fewer days, use the last calendar day of that month.</small>
          </FormField>
        )}
        {values.donationType === "Yearly" && (
          <div className="donation-form__grid">
            <FormField id="nextDonationDate" label="Next Future Donation Date" required error={fieldError("nextDonationDate")}>
              <DatePicker id="nextDonationDate" min={dateOnly(new Date(Date.now() + 86400000))} value={values.nextDonationDate} onChange={(value) => set("nextDonationDate", value)} />
            </FormField>
            <FormField label="Donation Year">
              <Input value={values.nextDonationDate ? values.nextDonationDate.slice(0, 4) : ""} readOnly placeholder="Auto-filled from date" />
            </FormField>
          </div>
        )}
      </section>

      <section className="donation-form__section">
        <h3>Donor Personal Information</h3>
        <div className="donation-form__grid donation-form__grid--three">
          <FormField id="title" label="Title">
            <Select id="title" value={values.title} onChange={(e) => set("title", e.target.value)} placeholder="Select title" options={TITLES} />
          </FormField>
          <FormField id="firstName" label="First Name" required error={fieldError("firstName")}>
            <Input id="firstName" value={values.firstName} onChange={(e) => set("firstName", e.target.value)} placeholder="Enter first name" invalid={Boolean(fieldError("firstName"))} />
          </FormField>
          <FormField id="lastName" label="Last Name">
            <Input id="lastName" value={values.lastName} onChange={(e) => set("lastName", e.target.value)} placeholder="Enter last name" />
          </FormField>
          <FormField id="mobileNumber" label="Mobile Number" required error={fieldError("mobileNumber")}>
            <Input id="mobileNumber" type="tel" inputMode="numeric" maxLength={10} value={values.mobileNumber} onChange={(e) => set("mobileNumber", e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit mobile number" invalid={Boolean(fieldError("mobileNumber"))} />
          </FormField>
          <FormField id="whatsappNumber" label="WhatsApp Number" error={fieldError("whatsappNumber")}>
            <Input id="whatsappNumber" type="tel" inputMode="numeric" maxLength={10} value={values.sameAsMobile ? values.mobileNumber : values.whatsappNumber} disabled={values.sameAsMobile} onChange={(e) => set("whatsappNumber", e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="Optional" invalid={Boolean(fieldError("whatsappNumber"))} />
            <Checkbox checked={values.sameAsMobile} onChange={(e) => setValues((old) => ({ ...old, sameAsMobile: e.target.checked, whatsappNumber: e.target.checked ? old.mobileNumber : "" }))} label="Same as Mobile Number" />
          </FormField>
          <FormField id="alternativeNumber" label="Alternative Number" error={fieldError("alternativeNumber")}>
            <Input id="alternativeNumber" type="tel" inputMode="numeric" maxLength={10} value={values.alternativeNumber} onChange={(e) => set("alternativeNumber", e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="Optional" invalid={Boolean(fieldError("alternativeNumber"))} />
          </FormField>
          <FormField id="email" label="Email ID" error={fieldError("email")}>
            <Input id="email" type="email" value={values.email} onChange={(e) => set("email", e.target.value)} placeholder="name@example.com" invalid={Boolean(fieldError("email"))} />
          </FormField>
          <FormField id="dob" label="Date of Birth" required error={fieldError("dob")}>
            <DatePicker id="dob" min={minDob} max={today} value={values.dob} onChange={(value) => set("dob", value)} />
          </FormField>
        </div>
      </section>

      <section className="donation-form__section">
        <h3>Address Information</h3>
        <div className="donation-form__grid donation-form__grid--two">
          <FormField id="state" label="State">
            <SearchableSelect id="state" value={values.state} options={INDIA_STATES} onChange={(value) => setValues((old) => ({ ...old, state: value, district: "" }))} placeholder="Search state..." />
          </FormField>
          <FormField id="district" label="District">
            <SearchableSelect id="district" value={values.district} options={districts} disabled={!values.state} onChange={(value) => set("district", value)} placeholder={values.state ? "Search district..." : "Select state first"} />
          </FormField>
          <FormField id="mandal" label="Mandal">
            <Input id="mandal" value={values.mandal} onChange={(e) => set("mandal", e.target.value)} placeholder="Enter mandal" />
          </FormField>
          <FormField id="city" label="City / Place" required error={fieldError("city")}>
            <Input id="city" value={values.city} onChange={(e) => set("city", e.target.value)} placeholder="Enter city or place" invalid={Boolean(fieldError("city"))} />
          </FormField>
        </div>
      </section>

      <section className="donation-form__section">
        <h3>Donation Details</h3>
        <div className="donation-form__grid donation-form__grid--two">
          <FormField id="amount" label="Donation Amount (₹)" required error={fieldError("amount")}>
            <Input id="amount" type="number" min="0.01" step="0.01" value={values.amount} onChange={(e) => set("amount", e.target.value)} placeholder="Enter amount" invalid={Boolean(fieldError("amount"))} />
          </FormField>
          <FormField id="paymentThrough" label="Payment Through" required error={fieldError("paymentThrough")}>
            <Select id="paymentThrough" value={values.paymentThrough} onChange={(e) => set("paymentThrough", e.target.value)} placeholder="Select payment method" options={PAYMENT_OPTIONS} />
          </FormField>
        </div>
      </section>

      <section className="donation-form__section">
        <h3>Donor Photograph</h3>
        <div className="donation-photo-preview">
          <img src={defaultDonorImage} alt="Default donor profile" />
          <div><strong>Default profile image</strong><p className="mb-0">Photo upload and Firebase Storage are deferred as specified. Donors will use this default image for now.</p></div>
        </div>
      </section>

      <section className="donation-form__section">
        <h3>80G Certificate</h3>
        <Checkbox checked={values.eightyGRequested} onChange={(e) => setValues((old) => ({ ...old, eightyGRequested: e.target.checked, panNumber: e.target.checked ? old.panNumber : "" }))} label="I would like to receive an 80G Certificate" />
        {values.eightyGRequested && (
          <div className="donation-form__pan">
            <FormField id="panNumber" label="PAN Card Number" required error={fieldError("panNumber")}>
              <Input id="panNumber" value={values.panNumber} maxLength={10} onChange={(e) => set("panNumber", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} placeholder="ABCDE1234F" invalid={Boolean(fieldError("panNumber"))} />
              <small className="admin-help">PAN is stored with the donor record and should be protected by Firebase security rules.</small>
            </FormField>
          </div>
        )}
      </section>

      <div className="donation-form__actions">
        <Button variant="secondary" type="button" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" type="submit" loading={submitting} disabled={submitting || Object.keys(errors).length > 0}>Save Donation</Button>
      </div>
    </form>
  );
}
