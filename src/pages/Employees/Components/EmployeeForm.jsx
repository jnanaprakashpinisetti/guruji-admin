import React, { useEffect, useMemo, useState } from "react";
import professions from "../../../data/professions.json";
import { INDIA_STATES, getDistrictsByState } from "../../../data/locations";
import {
  Button,
  Checkbox,
  FormField,
  Input,
  Select,
  Textarea,
  PhotoCapture,
} from "../../../components/componentRegistry";

const SECTIONS = [
  "Department",
  "Basic Info",
  "Permanent Address",
  "Present Address",
  "Personal Info",
  "Qualification & Skills",
  "Health Details",
  "Emergency 1",
  "Emergency 2",
  "Emergency 3",
  "Bank & Pay",
  "Salary Profile",
];
const emptyAddress = () => ({
  address: "",
  street: "",
  landmark: "",
  village: "",
  mandal: "",
  state: "",
  district: "",
  pinCode: "",
});
const blank = {
  department: "",
  role: "",
  employeeId: "",
  joiningDate: "",
  supervisorId: "",
  supervisorName: "",
  firstName: "",
  lastName: "",
  gender: "",
  dob: "",
  mobile1: "",
  mobile2: "",
  aadhar: "",
  localId: "",
  permanentAddress: emptyAddress(),
  presentAddress: emptyAddress(),
  sameAddress: false,
  maritalStatus: "",
  spouseName: "",
  spouseContact: "",
  child1: "",
  child2: "",
  qualification: "",
  college: "",
  primarySkill: "",
  otherSkill: "",
  experience: "",
  healthIssues: [],
  bloodGroup: "",
  height: "",
  weight: "",
  otherHealthIssues: "",
  emergency1: {
    name: "",
    relation: "",
    address: "",
    village: "",
    state: "",
    district: "",
    mobile: "",
  },
  emergency2: {
    name: "",
    relation: "",
    address: "",
    village: "",
    state: "",
    district: "",
    mobile: "",
  },
  emergency3: {
    name: "",
    relation: "",
    address: "",
    village: "",
    state: "",
    district: "",
    mobile: "",
  },
  bank: {
    accountNo: "",
    bankName: "",
    branchName: "",
    ifsc: "",
    phonePeNumber: "",
    phonePeName: "",
    googlePayNumber: "",
    googlePayName: "",
  },
  basicSalary: "",
  allowance: "",
  about: "",
  photoFile: null,
  idProofFile: null,
};
const ageOf = (dob) => {
  if (!dob) return "";
  const b = new Date(`${dob}T00:00:00`),
    n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (
    n.getMonth() < b.getMonth() ||
    (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())
  )
    a--;
  return a;
};
const digits = (v) => String(v || "").replace(/\D/g, "");
const verhoeff = (value) => {
  const d = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
    [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
    [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
    [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
    [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
    [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
  ];
  const p = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
  ];
  let c = 0;
  digits(value)
    .split("")
    .reverse()
    .forEach((x, i) => {
      c = d[c][p[i % 8][Number(x)]];
    });
  return c === 0;
};
function Field({ label, children, required, error }) {
  return (
    <FormField label={label} required={required} error={error}>
      {children}
    </FormField>
  );
}
function TextInput({ value, onChange, type = "text", ...props }) {
  return (
    <Input type={type} value={value ?? ""} onChange={onChange} {...props} />
  );
}
function AddressFields({ value, onChange, prefix, errors }) {
  const districts = useMemo(
    () => getDistrictsByState(value.state),
    [value.state]
  );
  const set = (k, v) =>
    onChange({ ...value, [k]: v, ...(k === "state" ? { district: "" } : {}) });
  return (
    <div className="employee-form-grid">
      <Field
        label="Address / D. No"
        required
        error={errors?.[`${prefix}.address`]}
      >
        <TextInput
          value={value.address}
          onChange={(e) => set("address", e.target.value)}
        />
      </Field>
      <Field label="Street Name" required error={errors?.[`${prefix}.street`]}>
        <TextInput
          value={value.street}
          onChange={(e) => set("street", e.target.value)}
        />
      </Field>
      <Field label="Land Mark">
        <TextInput
          value={value.landmark}
          onChange={(e) => set("landmark", e.target.value)}
        />
      </Field>
      <Field
        label="Village / Town"
        required
        error={errors?.[`${prefix}.village`]}
      >
        <TextInput
          value={value.village}
          onChange={(e) => set("village", e.target.value)}
        />
      </Field>
      <Field label="Mandal" required error={errors?.[`${prefix}.mandal`]}>
        <TextInput
          value={value.mandal}
          onChange={(e) => set("mandal", e.target.value)}
        />
      </Field>
      <Field
        label="State"
        required
        error={errors?.[`${prefix}.state`]}
      >
        <Select
          searchable
          value={value.state}
          options={INDIA_STATES}
          onChange={(e) => set("state", e.target.value)}
          placeholder="Select state"
        />
      </Field>
      <Field
        label="District"
        required
        error={errors?.[`${prefix}.district`]}
      >
        <Select
          searchable
          value={value.district}
          options={districts}
          onChange={(e) => set("district", e.target.value)}
          placeholder="Select district"
        />
      </Field>
      <Field label="PIN Code" required error={errors?.[`${prefix}.pinCode`]}>
        <TextInput
          value={value.pinCode}
          maxLength={6}
          inputMode="numeric"
          onChange={(e) => set("pinCode", digits(e.target.value).slice(0, 6))}
        />
      </Field>
    </div>
  );
}
function EmergencyFields({ value, onChange, number, errors = {} }) {
  const districts = useMemo(
    () => getDistrictsByState(value.state),
    [value.state]
  );
  const set = (k, v) =>
    onChange({ ...value, [k]: v, ...(k === "state" ? { district: "" } : {}) });
  return (
    <div className="employee-form-grid">
      <Field
        label="Contact Name"
        required
        error={errors?.[`emergency${number}.name`]}
      >
        <TextInput
          value={value.name}
          onChange={(e) => set("name", e.target.value)}
        />
      </Field>
      <Field
        label="Relation"
        required
        error={errors?.[`emergency${number}.relation`]}
      >
        <TextInput
          value={value.relation}
          onChange={(e) => set("relation", e.target.value)}
        />
      </Field>
      <Field label="D.No / Street">
        <TextInput
          value={value.address}
          onChange={(e) => set("address", e.target.value)}
        />
      </Field>
      <Field label="Village / Town">
        <TextInput
          value={value.village}
          onChange={(e) => set("village", e.target.value)}
        />
      </Field>
      <Field
        label="State"
        required
        error={errors?.[`emergency${number}.state`]}
      >
        <Select
          searchable
          value={value.state}
          options={INDIA_STATES}
          onChange={(e) => set("state", e.target.value)}
        />
      </Field>
      <Field
        label="District"
        required
        error={errors?.[`emergency${number}.district`]}
      >
        <Select
          searchable
          value={value.district}
          options={districts}
          onChange={(e) => set("district", e.target.value)}
        />
      </Field>
      <Field
        label="Mobile"
        required
        error={errors?.[`emergency${number}.mobile`]}
      >
        <TextInput
          type="tel"
          value={value.mobile}
          maxLength={10}
          onChange={(e) => set("mobile", digits(e.target.value).slice(0, 10))}
        />
      </Field>
    </div>
  );
}
export default function EmployeeForm({
  initial = {},
  supervisors = [],
  users = [], // TODO: Parent page should load active users from Guruji-1982/Admin/Users and pass them here.
  onSubmit,
  onCancel,
  submitting = false,
  mode = "create",
}) {
  const [v, setV] = useState(() => ({
    ...blank,
    ...initial,
    permanentAddress: {
      ...blank.permanentAddress,
      ...initial.permanentAddress,
    },
    presentAddress: { ...blank.presentAddress, ...initial.presentAddress },
    bank: { ...blank.bank, ...initial.bank },
    emergency1: { ...blank.emergency1, ...initial.emergency1 },
    emergency2: { ...blank.emergency2, ...initial.emergency2 },
    emergency3: { ...blank.emergency3, ...initial.emergency3 },
    healthIssues: initial.healthIssues || [],
  }));
  const [step, setStep] = useState(0),
    [errors, setErrors] = useState({}),
    [error, setError] = useState("");
  const set = (key, value) => setV((old) => ({ ...old, [key]: value }));
  const setAddress = (key, value) => set(key, value);
  const age = ageOf(v.dob);
  // TODO: Move user loading to the Employees page/data service and pass the
  // active Admin/Users records through the users prop.
  // TODO: Restrict supervisor choices by approved reporting roles when the
  // organisation finalises its reporting hierarchy. Current list includes all active, unexpired users.
  // Support both employee records and Admin/Users records. User schemas may
  // expose the identifier/name under different keys depending on the module.
  const supervisorRecords = useMemo(() => {
    const records = [...(Array.isArray(supervisors) ? supervisors : []),
      ...(Array.isArray(users) ? users : [])];
    const seen = new Set();
    return records.filter((record) => {
      if (!record || typeof record !== "object") return false;
      const id = record.staffId || record.employeeId || record.userId ||
        record.idNo || record.uid || record.id;
      if (!id || String(id) === String(initial.employeeId || "")) return false;
      const key = String(id);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [supervisors, users, initial.employeeId]);

  const getSupervisorId = (record) =>
    String(record.staffId || record.employeeId || record.userId ||
      record.idNo || record.uid || record.id || "");
  const getSupervisorName = (record) => {
    const profile = record.profile || record.userDetails || record.employeeDetails || {};
    const first = record.firstName || profile.firstName || "";
    const last = record.lastName || profile.lastName || "";
    return (record.displayName || record.name || record.fullName ||
      profile.displayName || profile.name || profile.fullName ||
      `${first} ${last}`.trim() || record.email || getSupervisorId(record));
  };
  const supervisorOptions = supervisorRecords.map((record) => ({
    value: getSupervisorId(record),
    label: `${getSupervisorId(record)} · ${getSupervisorName(record)}`,
  }));

  // Resolve the supervisor name when user records arrive asynchronously.
  useEffect(() => {
    if (!v.supervisorId || v.supervisorName) return;
    const selected = supervisorRecords.find(
      (record) => getSupervisorId(record) === String(v.supervisorId)
    );
    if (selected) set("supervisorName", getSupervisorName(selected));
  }, [supervisorRecords, v.supervisorId, v.supervisorName]);
  const validate = () => {
    const e = {};
    if (!v.department) e.department = "Select department.";
    if (!v.role.trim()) e.role = "Enter role.";
    if (!v.joiningDate) e.joiningDate = "Select joining date.";
    if (!v.supervisorId) e.supervisorId = "Select supervisor.";
    if (!v.supervisorName) e.supervisorName = "Supervisor name is required.";
    if (!v.firstName.trim()) e.firstName = "First name is required.";
    if (!v.gender) e.gender = "Select gender.";
    if (!v.dob || age < 18 || age > 60)
      e.dob = "Employee age must be between 18 and 60.";
    if (!/^[6-9]\d{9}$/.test(v.mobile1))
      e.mobile1 = "Enter a valid mobile number.";
    // if (!/^\d{12}$/.test(digits(v.aadhar)) || !verhoeff(v.aadhar))
    //   e.aadhar = "Enter a valid 12-digit Aadhaar number.";
    ["permanentAddress", "presentAddress"].forEach((k) => {
      const a = v[k];
      ["address", "street", "village", "mandal", "state", "district"].forEach(
        (f) => {
          if (!String(a[f] || "").trim()) e[`${k}.${f}`] = `${f} is required.`;
        }
      );
      if (!/^\d{6}$/.test(a.pinCode))
        e[`${k}.pinCode`] = "Enter a valid 6-digit PIN.";
    });
    if (!v.maritalStatus) e.maritalStatus = "Select marital status.";
    if (!v.qualification.trim()) e.qualification = "Enter qualification.";
    if (!v.college.trim()) e.college = "Enter school / college.";
    if (!v.primarySkill) e.primarySkill = "Select primary skill.";
    if (v.primarySkill === "Others" && !v.otherSkill.trim())
      e.otherSkill = "Enter other skill.";
    if (!v.experience.trim()) e.experience = "Enter work experience.";
    if (!v.bloodGroup) e.bloodGroup = "Select blood group.";
    ["emergency1", "emergency2"].forEach((k) => {
      const a = v[k];
      ["name", "relation", "state", "district"].forEach((f) => {
        if (!String(a[f] || "").trim()) e[`${k}.${f}`] = `${f} is required.`;
      });
      if (!/^[6-9]\d{9}$/.test(a.mobile))
        e[`${k}.mobile`] = "Enter valid mobile.";
    });
    const emergency3HasData = Object.values(v.emergency3).some((x) =>
      String(x || "").trim()
    );
    if (emergency3HasData) {
      const a = v.emergency3;
      ["name", "relation", "state", "district"].forEach((f) => {
        if (!String(a[f] || "").trim())
          e[`emergency3.${f}`] = `${f} is required.`;
      });
      if (!/^[6-9]\d{9}$/.test(a.mobile))
        e["emergency3.mobile"] = "Enter valid mobile.";
    }
    if (!/^\d{1,5}$/.test(v.basicSalary))
      e.basicSalary = "Enter salary (maximum 5 digits).";
    if (v.allowance && !/^\d{1,4}$/.test(v.allowance))
      e.allowance = "Maximum 4 digits.";
    // TODO: Re-enable mandatory photo collection when the required storage plan is available.
    if (v.photoFile && !["image/jpeg", "image/png"].includes(v.photoFile.type))
      e.photoFile = "Photo must be a JPG or PNG image.";
    // TODO: Add configurable ID-proof size/type policies and secure Storage upload workflow.
    if (v.idProofFile && v.idProofFile.size >= 150 * 1024)
      e.idProofFile = "ID proof must be below 150 KB.";
    if (
      v.idProofFile &&
      !["application/pdf", "image/jpeg"].includes(v.idProofFile.type)
    )
      e.idProofFile = "ID proof must be a PDF or JPG file.";
    setErrors(e);
    if (Object.keys(e).length) {
      const key = Object.keys(e)[0];
      const section = key.startsWith("permanentAddress")
        ? 2
        : key.startsWith("presentAddress")
        ? 3
        : key.startsWith("emergency1")
        ? 7
        : key.startsWith("emergency2")
        ? 8
        : key.startsWith("emergency3")
        ? 9
        : [
            "department",
            "role",
            "joiningDate",
            "supervisorId",
            "supervisorName",
          ].includes(key)
        ? 0
        : [
            "maritalStatus",
            "spouseName",
            "spouseContact",
            "child1",
            "child2",
          ].includes(key)
        ? 4
        : [
            "qualification",
            "college",
            "primarySkill",
            "otherSkill",
            "experience",
          ].includes(key)
        ? 5
        : ["bloodGroup"].includes(key)
        ? 6
        : ["basicSalary", "allowance"].includes(key)
        ? 11
        : 1;
      setStep(section);
    }
    return Object.keys(e).length === 0;
  };
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validate()) {
      return;
    }
    try {
      await onSubmit({ ...v, age: Number(age) });
    } catch (x) {
      setError(x.message || "Unable to save employee.");
    }
  };
  const toggleHealth = (item, checked) =>
    set(
      "healthIssues",
      checked
        ? [...v.healthIssues, item]
        : v.healthIssues.filter((x) => x !== item)
    );
  const updateSupervisor = (id) => {
    const selected = supervisorRecords.find(
      (record) => getSupervisorId(record) === String(id)
    );
    setV((old) => ({
      ...old,
      supervisorId: id,
      supervisorName: selected ? getSupervisorName(selected) : "",
    }));
  };
  const sectionContent = [
    <div className="employee-form-grid">
      <Field label="Department" required error={errors.department}>
        <Select
          value={v.department}
          onChange={(e) => set("department", e.target.value)}
          options={["Service", "Accounts", "Operations", "Management"]}
        />
      </Field>
      <Field label="Role" required error={errors.role}>
        <TextInput
          value={v.role}
          onChange={(e) => set("role", e.target.value)}
        />
      </Field>
      <Field label="Employee ID">
        <TextInput value={v.employeeId || "EMP-XX (Auto generated)"} disabled />
      </Field>
      <Field label="Joining Date" required error={errors.joiningDate}>
        <TextInput
          type="date"
          value={v.joiningDate}
          onChange={(e) => set("joiningDate", e.target.value)}
        />
      </Field>
      {/* <Field label="Supervisor ID" required error={errors.supervisorId}> */}
      <Field label="Supervisor ID"  error={errors.supervisorId}>
        <Select
          searchable
          value={v.supervisorId}
          options={supervisorOptions}
          onChange={(e) => updateSupervisor(e.target.value)}
          placeholder="Search employee ID"
        />
      </Field>
      {/* <Field label="Supervisor Name" required error={errors.supervisorName}> */}
      <Field label="Supervisor Name"  error={errors.supervisorName}>
        <TextInput value={v.supervisorName} disabled />
      </Field>
    </div>,
    <div className="employee-form-grid">
      <Field
        label="Employee Photo (Optional — JPG/PNG)"
        // required
        error={errors.photoFile}
      >
        <PhotoCapture
          value={v.photoFile}
          onChange={(file) => set("photoFile", file)}
          accept="image/jpeg,image/png"
          maxSizeMB={10}
          label="Upload Photo"
        />
        {initial.photo?.url && (
          <a href={initial.photo.url} target="_blank" rel="noreferrer">
            View current photo
          </a>
        )}
      </Field>
      <Field
        label="ID Proof (Optional — PDF/JPG)"
        // required
        error={errors.idProofFile}
      >
        <input
          type="file"
          accept="application/pdf,image/jpeg"
          className="form-control"
          onChange={(e) => set("idProofFile", e.target.files?.[0] || null)}
        />
        {initial.idProof?.url && (
          <a href={initial.idProof.url} target="_blank" rel="noreferrer">
            View current ID proof
          </a>
        )}
      </Field>
      <Field label="First Name" required error={errors.firstName}>
        <TextInput
          value={v.firstName}
          onChange={(e) => set("firstName", e.target.value)}
        />
      </Field>
      <Field label="Last Name">
        <TextInput
          value={v.lastName}
          onChange={(e) => set("lastName", e.target.value)}
        />
      </Field>
      <Field label="Gender" required error={errors.gender}>
        <Select
          value={v.gender}
          onChange={(e) => set("gender", e.target.value)}
          options={["Male", "Female", "Others"]}
        />
      </Field>
      <Field label="Date of Birth (18–60 years)" required error={errors.dob}>
        <TextInput
          type="date"
          min={(() => {
            const d = new Date();
            d.setFullYear(d.getFullYear() - 60);
            return d.toISOString().slice(0, 10);
          })()}
          max={(() => {
            const d = new Date();
            d.setFullYear(d.getFullYear() - 18);
            return d.toISOString().slice(0, 10);
          })()}
          value={v.dob}
          onChange={(e) => set("dob", e.target.value)}
        />
      </Field>
      <Field label="Years" required>
        <TextInput value={age} disabled placeholder="Calculated from DOB" />
      </Field>
      <Field label="Mobile No-1" required>
        <TextInput
          type="tel"
          maxLength={10}
          value={v.mobile1}
          onChange={(e) => set("mobile1", digits(e.target.value).slice(0, 10))}
        />
      </Field>
      <Field label="Mobile No-2">
        <TextInput
          type="tel"
          maxLength={10}
          value={v.mobile2}
          onChange={(e) => set("mobile2", digits(e.target.value).slice(0, 10))}
        />
      </Field>
      <Field label="Aadhaar No"  error={errors.aadhar}>
        <TextInput
          inputMode="numeric"
          maxLength={12}
          value={v.aadhar}
          onChange={(e) => set("aadhar", digits(e.target.value).slice(0, 12))}
        />
      </Field>
      <Field label="Local ID">
        <TextInput
          value={v.localId}
          onChange={(e) => set("localId", e.target.value)}
        />
      </Field>
    </div>,
    <AddressFields
      value={v.permanentAddress}
      onChange={(a) =>
        setV((old) => ({
          ...old,
          permanentAddress: a,
          presentAddress: old.sameAddress
            ? { ...a }
            : { ...old.presentAddress },
        }))
      }
      prefix="permanentAddress"
      errors={errors}
    />,
    <>
      <Checkbox
        checked={v.sameAddress}
        onChange={(e) =>
          setV((old) => ({
            ...old,
            sameAddress: e.target.checked,
            presentAddress: e.target.checked
              ? { ...old.permanentAddress }
              : { ...old.presentAddress },
          }))
        }
        label="Same as Permanent Address"
      />
      <AddressFields
        value={v.presentAddress}
        onChange={(a) => setAddress("presentAddress", a)}
        prefix="presentAddress"
        errors={errors}
      />
    </>,
    <div className="employee-form-grid">
      <Field label="Marital Status" required error={errors.maritalStatus}>
        <Select
          value={v.maritalStatus}
          onChange={(e) => set("maritalStatus", e.target.value)}
          options={["Married", "Unmarried", "Single"]}
        />
      </Field>
      {v.maritalStatus === "Married" && (
        <>
          <Field label="Wife / Husband Name">
            <TextInput
              value={v.spouseName}
              onChange={(e) => set("spouseName", e.target.value)}
            />
          </Field>
          <Field label="Contact Number">
            <TextInput
              type="tel"
              maxLength={10}
              value={v.spouseContact}
              onChange={(e) =>
                set("spouseContact", digits(e.target.value).slice(0, 10))
              }
            />
          </Field>
          <Field label="Children Name -1">
            <TextInput
              value={v.child1}
              onChange={(e) => set("child1", e.target.value)}
            />
          </Field>
          <Field label="Children Name -2">
            <TextInput
              value={v.child2}
              onChange={(e) => set("child2", e.target.value)}
            />
          </Field>
        </>
      )}
    </div>,
    <div className="employee-form-grid">
      <Field label="Qualification" required error={errors.qualification}>
        <TextInput
          value={v.qualification}
          onChange={(e) => set("qualification", e.target.value)}
        />
      </Field>
      <Field label="School / College" required error={errors.college}>
        <TextInput
          value={v.college}
          onChange={(e) => set("college", e.target.value)}
        />
      </Field>
      <Field label="Primary Skills" required error={errors.primarySkill}>
        <Select
          searchable
          value={v.primarySkill}
          options={professions}
          onChange={(e) => set("primarySkill", e.target.value)}
        />
      </Field>
      {v.primarySkill === "Others" && (
        <Field label="Other Skill" required error={errors.otherSkill}>
          <TextInput
            value={v.otherSkill}
            onChange={(e) => set("otherSkill", e.target.value)}
          />
        </Field>
      )}
      <Field label="Work Experience" required error={errors.experience}>
        <Textarea
          value={v.experience}
          onChange={(e) => set("experience", e.target.value)}
          rows={3}
        />
      </Field>
    </div>,
    <div className="employee-form-grid">
      <Field label="Health Issues">
        <div className="employee-check-grid">
          {[
            "B.P",
            "Sugar",
            "Thyroid",
            "Skin Allergy",
            "Fits",
            "Sight",
            "Deaf",
            "Dumb",
          ].map((x) => (
            <Checkbox
              key={x}
              checked={v.healthIssues.includes(x)}
              onChange={(e) => toggleHealth(x, e.target.checked)}
              label={x}
            />
          ))}
        </div>
      </Field>
      <Field label="Blood Group" required error={errors.bloodGroup}>
        <Select
          value={v.bloodGroup}
          onChange={(e) => set("bloodGroup", e.target.value)}
          options={["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]}
        />
      </Field>
      <Field label="Height">
        <TextInput
          value={v.height}
          onChange={(e) => set("height", e.target.value)}
        />
      </Field>
      <Field label="Weight">
        <TextInput
          value={v.weight}
          onChange={(e) => set("weight", e.target.value)}
        />
      </Field>
      <Field label="Other Issues">
        <Textarea
          value={v.otherHealthIssues}
          onChange={(e) => set("otherHealthIssues", e.target.value)}
          rows={3}
        />
      </Field>
    </div>,
    <EmergencyFields
      value={v.emergency1}
      onChange={(x) => set("emergency1", x)}
      number={1}
      errors={errors}
    />,
    <EmergencyFields
      value={v.emergency2}
      onChange={(x) => set("emergency2", x)}
      number={2}
      errors={errors}
    />,
    <EmergencyFields
      value={v.emergency3}
      onChange={(x) => set("emergency3", x)}
      number={3}
      errors={errors}
    />,
    <div className="employee-form-grid">
      {[
        "accountNo",
        "bankName",
        "branchName",
        "ifsc",
        "phonePeNumber",
        "phonePeName",
        "googlePayNumber",
        "googlePayName",
      ].map((key) => (
        <Field
          key={key}
          label={
            {
              accountNo: "Account No",
              bankName: "Bank Name",
              branchName: "Branch Name",
              ifsc: "IFSC Code",
              phonePeNumber: "PhonePe Number",
              phonePeName: "PhonePe Name",
              googlePayNumber: "Google Pay Number",
              googlePayName: "Google Pay Name",
            }[key]
          }
        >
          <TextInput
            type={key.toLowerCase().includes("number") ? "tel" : "text"}
            value={v.bank[key]}
            onChange={(e) =>
              set("bank", {
                ...v.bank,
                [key]: key.toLowerCase().includes("number")
                  ? digits(e.target.value).slice(0, 10)
                  : e.target.value,
              })
            }
          />
        </Field>
      ))}
    </div>,
    <div className="employee-form-grid">
      <Field label="Basic Salary" required error={errors.basicSalary}>
        <TextInput
          type="number"
          min="0"
          max="99999"
          value={v.basicSalary}
          onChange={(e) => set("basicSalary", e.target.value.slice(0, 5))}
        />
      </Field>
      <Field label="Allowance" error={errors.allowance}>
        <TextInput
          type="number"
          min="0"
          max="9999"
          value={v.allowance}
          onChange={(e) => set("allowance", e.target.value.slice(0, 4))}
        />
      </Field>
      <Field label="About Employee">
        <Textarea
          value={v.about}
          onChange={(e) => set("about", e.target.value)}
          rows={4}
        />
      </Field>
    </div>,
  ];
  return (
    <form className="employee-form" onSubmit={submit}>
      <div className="employee-form-layout">
        <nav className="employee-form-steps">
          {SECTIONS.map((label, i) => (
            <button
              type="button"
              key={label}
              className={step === i ? "is-active" : ""}
              onClick={() => setStep(i)}
            >
              {i + 1}. {label}
            </button>
          ))}
        </nav>
        <section className="employee-form-panel">
          <header>
            <h3>{SECTIONS[step]}</h3>
            <span>
              Step {step + 1} of {SECTIONS.length}
            </span>
          </header>
          {sectionContent[step]}
          {error && <p className="admin-error">{error}</p>}
          <footer>
            <Button
              type="button"
              variant="secondary"
              disabled={step === 0}
              onClick={() => setStep((x) => Math.max(0, x - 1))}
            >
              Previous
            </Button>
            {step < SECTIONS.length - 1 ? (
              <Button
                type="button"
                onClick={() =>
                  setStep((x) => Math.min(SECTIONS.length - 1, x + 1))
                }
              >
                Continue
              </Button>
            ) : (
              <Button type="submit" loading={submitting}>
                {mode === "edit" ? "Update Employee" : "Save Employee"}
              </Button>
            )}
          </footer>
        </section>
      </div>
      <div className="employee-form-actions">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
