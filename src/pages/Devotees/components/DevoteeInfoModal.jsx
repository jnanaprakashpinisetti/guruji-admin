import React, { useEffect, useState } from "react";
import professions from "../../../data/professions.json";
import {
  Avatar,
  Button,
  Checkbox,
  FormField,
  Input,
  Modal,
  RadioGroup,
  Select,
  Tabs,
  PhotoCapture,
  SuccessModal,
} from "../../../components/componentRegistry";
import {
  addDarshana,
  addDevoteeComment,
  addDevoteeWish,
  addDonation,
  updateDonation80G,
  addStay,
  saveVolunteer,
  addDakshina,
  getAdminUserNames,
  readDevotee,
  devoteeName,
  getVisitCount,
  getVisits,
  updateDevoteeFlag,
} from "../../../services/devotees/devoteeService";
import { useAuth } from "../../../hooks/useAuth";
import { usePermissions } from "../../../hooks/usePermissions";
import { ROLES } from "../../../authorization/roles";
import Wishes from "./Wishes";
import { createDonationReceipt } from "../../components/DonationReceipt";
import { formatDate, formatDateTime, formatTime } from "../../../utils/dateFormat";

const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(n || 0));
function DonationPanel({ devotee, onChanged }) {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [confirmation, setConfirmation] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState("");
  const [requestedDonation, setRequestedDonation] = useState(null);
  const [v, setV] = useState({
    donationType: "One Time",
    amount: "",
    paymentType: "",
    donationFor: "",
    comments: "",
    eightyG: false,
    pan: "",
    receiptFile: null,
    reminderDate: "",
  });
  const donations = Object.values(devotee.donations || {}).sort(
    (a, b) => b.createdAtMs - a.createdAtMs
  );
  const save = async (e) => {
    e.preventDefault();
    setMessage("");
    const nextErrors = {};
    if (!Number.isInteger(Number(v.amount)) || Number(v.amount) < 10)
      nextErrors.amount = "Enter a valid donation amount (minimum ₹10).";
    if (!v.paymentType) nextErrors.paymentType = "Select payment type.";
    if (!v.donationFor) nextErrors.donationFor = "Select donation purpose.";
    if (v.donationType !== "One Time" && !v.reminderDate)
      nextErrors.reminderDate = "Select the next reminder date.";
    if (
      v.eightyG &&
      !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test((v.pan || "").toUpperCase())
    )
      nextErrors.pan = "Enter a valid PAN number.";
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      const item = requestedDonation
        ? await updateDonation80G(devotee, requestedDonation, v.pan, user)
        : await addDonation(devotee, v, user);
      setV({
        donationType: "One Time",
        amount: "",
        paymentType: "",
        donationFor: "",
        comments: "",
        eightyG: false,
        pan: "",
        receiptFile: null,
      });
      setShow(false);
      setRequestedDonation(null);
      setConfirmation(item);
      onChanged();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };
  const request80G = (donation) => {
    setRequestedDonation(donation);
    setV({
      donationType: donation.donationType || "One Time",
      amount: String(donation.amount || ""),
      paymentType: donation.paymentType || "",
      donationFor: donation.donationFor || "",
      comments: donation.comments || "",
      eightyG: false,
      pan: "",
      receiptFile: null,
      reminderDate: donation.reminderDate || "",
    });
    setFieldErrors({});
    setMessage("");
    setShow(true);
  };
  const todayKey = new Date().toISOString().slice(0, 10);
  return (
    <div className="devotee-tab-content">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <strong>{donations.length} donation(s)</strong>
          <div className="small text-muted">
            Total donated:{" "}
            {money(donations.reduce((s, d) => s + Number(d.amount || 0), 0))}
          </div>
        </div>
        {can("donations.create") && (
          <Button
            onClick={() => {
              setRequestedDonation(null);
              setShow((x) => !x);
            }}
          >
            <i className="bi bi-plus-lg me-1" /> Donate
          </Button>
        )}
      </div>
      {message && <div className="devotee-inline-message">{message}</div>}
      {show && (
        <form className="devotee-inline-form" onSubmit={save}>
          {requestedDonation && (
            <h4 className="h6">
              Request 80G certificate · {requestedDonation.id}
            </h4>
          )}
          <FormField label="Donation Type">
            <RadioGroup
              disabled={Boolean(requestedDonation)}
              value={v.donationType}
              onChange={(x) => {
                const d = new Date();
                if (x === "Monthly") d.setMonth(d.getMonth() + 1);
                if (x === "Yearly") d.setFullYear(d.getFullYear() + 1);
                setV({
                  ...v,
                  donationType: x,
                  reminderDate:
                    x === "One Time"
                      ? ""
                      : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
                          2,
                          "0"
                        )}-${String(d.getDate()).padStart(2, "0")}`,
                });
              }}
              options={["One Time", "Monthly", "Yearly"].map((x) => ({
                value: x,
                label: x,
              }))}
            />
          </FormField>
          <div className="devotee-form__grid">
            <FormField
              label="Donation Amount (₹)"
              required
              error={fieldErrors.amount}
            >
              <Input
                disabled={Boolean(requestedDonation)}
                type="number"
                min="10"
                max="99999999"
                value={v.amount}
                onChange={(e) => setV({ ...v, amount: e.target.value })}
              />
            </FormField>
            <FormField
              label="Payment Type"
              required
              error={fieldErrors.paymentType}
            >
              <Select
                disabled={Boolean(requestedDonation)}
                value={v.paymentType}
                onChange={(e) => setV({ ...v, paymentType: e.target.value })}
                placeholder="Select"
                options={["Cash", "UPI", "Online", "Check", "Others"]}
              />
            </FormField>
            <FormField
              label="Donation For"
              required
              error={fieldErrors.donationFor}
            >
              <Select
                disabled={Boolean(requestedDonation)}
                value={v.donationFor}
                onChange={(e) => setV({ ...v, donationFor: e.target.value })}
                placeholder="Select"
                options={["Donation", "Annadana", "Ashrama", "Services"]}
              />
            </FormField>
            {v.donationType !== "One Time" && (
              <FormField
                label="Next reminder date"
                required
                error={fieldErrors.reminderDate}
              >
                <Input
                  disabled={Boolean(requestedDonation)}
                  type="date"
                  min={todayKey}
                  value={v.reminderDate}
                  onChange={(e) => setV({ ...v, reminderDate: e.target.value })}
                />
              </FormField>
            )}
            {!requestedDonation && (
              <FormField label="Receipt (optional)">
                <PhotoCapture
                  value={v.receiptFile}
                  onChange={(file) => setV({ ...v, receiptFile: file })}
                  label="Upload Receipt"
                />
              </FormField>
            )}
          </div>
          {!requestedDonation && (
            <FormField label="Comments">
              <textarea
                className="admin-textarea"
                value={v.comments}
                onChange={(e) => setV({ ...v, comments: e.target.value })}
              />
            </FormField>
          )}
          <Checkbox
            checked={v.eightyG}
            onChange={(e) => setV({ ...v, eightyG: e.target.checked })}
            label="I would like to receive an 80G certificate"
          />
          {v.eightyG && (
            <FormField label="PAN Card Number" required error={fieldErrors.pan}>
              <Input
                maxLength={10}
                value={v.pan}
                onChange={(e) =>
                  setV({ ...v, pan: e.target.value.toUpperCase() })
                }
                placeholder="ABCDE1234F"
              />
            </FormField>
          )}
          <div className="d-flex justify-content-end gap-2 mt-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShow(false);
                setRequestedDonation(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              {requestedDonation ? "Submit 80G Request" : "Save Donation"}
            </Button>
          </div>
        </form>
      )}
      <Modal
        open={Boolean(confirmation)}
        onClose={() => setConfirmation(null)}
        title="Donation Confirmed"
        size="sm"
        className="admin-modal-white"
      >
        <div className="donation-confirmation">
          <i className="bi bi-check-circle-fill" />
          <h3>{devoteeName(devotee)}</h3>
          <strong>{confirmation ? money(confirmation.amount) : ""}</strong>
          <p>Donation received through {confirmation?.paymentType || ""}.</p>
          <Button onClick={() => setConfirmation(null)}>Done</Button>
        </div>
      </Modal>
      <Modal
        open={Boolean(receiptPreview)}
        onClose={() => setReceiptPreview("")}
        title="Donation Receipt"
        size="lg"
        className="admin-modal-white"
      >
        <img
          src={receiptPreview}
          alt="Donation receipt"
          className="devotee-receipt-preview"
        />
      </Modal>
      <div className="table-responsive">
        <table className="table admin-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Amount</th>
              <th>Payment</th>
              <th>Donation For</th>
              <th>Reminder</th>
              <th>Receipt</th>
              <th>80G Certificate</th>
            </tr>
          </thead>
          <tbody>
            {donations.map((d) => (
              <tr key={d.id}>
                <td>
                  {formatDate(d.createdAtMs)}
                  <small className="d-block text-muted">
                    Collecte By {d.createdBy?.name || "—"}  at {formatTime(d.createdAtMs)}
                  </small>
                </td>
                <td>{money(d.amount)}</td>
                <td>{d.paymentType}</td>
                <td>{d.donationFor}</td>
                <td>{d.reminderDate || "—"}</td>
                <td>
                  {d.receipt ? (
                    <button
                      className="btn btn-link btn-sm"
                      onClick={() => setReceiptPreview(d.receipt)}
                    >
                      View
                    </button>
                  ) : (
                    "—"
                  )}
                </td>
                <td>
                  {d.eightyG ? (
                    <Button
                      size="sm"
                      variant="warning"
                      onClick={() =>
                        createDonationReceipt(devotee, d, true).catch(() => {})
                      }
                    >
                      Share 80G
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => request80G(d)}
                    >
                      Req 80G
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function formatDDMMYY(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : `${String(date.getDate()).padStart(2, "0")}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}-${String(date.getFullYear()).slice(-2)}`;
}
function StayingPanel({ devotee, onChanged }) {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [selectedStay, setSelectedStay] = useState(null);
  const [v, setV] = useState({
    from: new Date().toISOString().slice(0, 10),
    to: "",
    persons: 1,
    members: [],
    comments: "",
  });
  const rows = Object.values(devotee.stays || {}).sort(
    (a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)
  );
  const setPersons = (count) =>
    setV((old) => ({
      ...old,
      persons: count,
      members: Array.from(
        { length: Math.max(0, count - 1) },
        (_, i) =>
          old.members[i] || { name: "", gender: "", age: "", relation: "" }
      ),
    }));
  const save = async (e) => {
    e.preventDefault();
    setError("");
    const errors = {};
    if (!v.from) errors.from = "Select the arrival date.";
    if (!v.to || v.to < v.from) errors.to = "Select a valid departure date.";
    if (!Number.isInteger(Number(v.persons)) || Number(v.persons) < 1)
      errors.persons = "Enter at least one person.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    setBusy(true);
    try {
      await addStay(devotee, v, user);
      setShow(false);
      setSuccess("Staying record saved successfully.");
      onChanged();
    } catch (x) {
      setError(x.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="devotee-tab-content">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <strong>{rows.length} staying record(s)</strong>
        {can("devotees-list.create") && (
          <Button onClick={() => setShow((x) => !x)}>
            <i className="bi bi-plus-lg me-1" />
            Add Staying
          </Button>
        )}
      </div>
      {show && (
        <form className="devotee-inline-form" onSubmit={save}>
          <div className="devotee-form__grid">
            <FormField
              label="No. of Persons"
              required
              error={fieldErrors.persons}
            >
              <Input
                type="number"
                min="1"
                max="20"
                value={v.persons}
                onChange={(e) =>
                  setPersons(
                    Math.max(1, Math.min(20, Number(e.target.value) || 1))
                  )
                }
              />
            </FormField>
            <FormField label="From" required error={fieldErrors.from}>
              <Input
                type="date"
                value={v.from}
                onChange={(e) => setV({ ...v, from: e.target.value })}
              />
            </FormField>
            <FormField label="To" required error={fieldErrors.to}>
              <Input
                type="date"
                min={v.from}
                value={v.to}
                onChange={(e) => setV({ ...v, to: e.target.value })}
              />
            </FormField>
          </div>
          {v.members.map((member, index) => (
            <div className="devotee-member-card border" key={index}>
              <h4>Person {index + 2}</h4>
              <div className="devotee-form__grid">
                <FormField label="Name">
                  <Input
                    value={member.name}
                    onChange={(e) =>
                      setV((old) => ({
                        ...old,
                        members: old.members.map((x, i) =>
                          i === index ? { ...x, name: e.target.value } : x
                        ),
                      }))
                    }
                  />
                </FormField>
                <FormField label="Gender">
                  <Select
                    value={member.gender}
                    onChange={(e) =>
                      setV((old) => ({
                        ...old,
                        members: old.members.map((x, i) =>
                          i === index ? { ...x, gender: e.target.value } : x
                        ),
                      }))
                    }
                    options={["Male", "Female", "Other"]}
                  />
                </FormField>
                <FormField label="Age">
                  <Input
                    type="number"
                    min="0"
                    value={member.age}
                    onChange={(e) =>
                      setV((old) => ({
                        ...old,
                        members: old.members.map((x, i) =>
                          i === index ? { ...x, age: e.target.value } : x
                        ),
                      }))
                    }
                  />
                </FormField>
                <FormField label="Relation">
                  <Input
                    value={member.relation}
                    onChange={(e) =>
                      setV((old) => ({
                        ...old,
                        members: old.members.map((x, i) =>
                          i === index ? { ...x, relation: e.target.value } : x
                        ),
                      }))
                    }
                  />
                </FormField>
              </div>
              <div className="d-flex justify-content-end mt-3">
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  onClick={() =>
                    setV((old) => ({
                      ...old,
                      persons: Math.max(1, old.persons - 1),
                      members: old.members.filter((_, i) => i !== index),
                    }))
                  }
                >
                  Delete Person
                </Button>
              </div>
            </div>
          ))}
          <FormField label="Comments">
            <textarea
              className="admin-textarea"
              value={v.comments}
              onChange={(e) => setV({ ...v, comments: e.target.value })}
            />
          </FormField>
          {error && <p className="text-danger">{error}</p>}
          <div className="d-flex justify-content-end gap-2 mt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShow(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              Save Staying
            </Button>
          </div>
        </form>
      )}
      <div className="table-responsive">
        <table className="table admin-table">
          <thead>
            <tr>
              <th>From</th>
              <th>To</th>
              <th>Total Days</th>
              <th>Total Persons</th>
              <th>Added By</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className="admin-table__clickable"
                onClick={() => setSelectedStay(row)}
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedStay(row);
                  }
                }}
              >
                <td>{formatDDMMYY(row.from)}</td>
                <td>{formatDDMMYY(row.to)}</td>
                <td>
                  {row.from && row.to
                    ? Math.max(
                        1,
                        Math.round(
                          (new Date(`${row.to}T00:00:00`) -
                            new Date(`${row.from}T00:00:00`)) /
                            86400000
                        ) + 1
                      )
                    : "—"}
                </td>
                <td>{row.persons || 1}</td>
                <td>
                  {row.createdBy?.name || "—"}
                  <small className="d-block text-muted">
                    {formatDateTime(row.createdAtMs)}
                  </small>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PersonRecordModal
        open={Boolean(selectedStay)}
        onClose={() => setSelectedStay(null)}
        title="Staying Details"
        devotee={devotee}
        record={selectedStay}
      />
      <SuccessModal
        open={Boolean(success)}
        title="Staying Saved"
        message={success}
        onClose={() => setSuccess("")}
      />
    </div>
  );
}
function DarshanaPanel({ devotee, onChanged }) {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [selectedDarshana, setSelectedDarshana] = useState(null);
  const [v, setV] = useState({
    darshanaType: "Sarva Darshana",
    persons: 1,
    members: [],
    staying: false,
    from: new Date().toISOString().slice(0, 10),
    to: "",
    comments: "",
  });
  const rows = Object.values(devotee.darshanas || {}).sort(
    (a, b) => b.createdAtMs - a.createdAtMs
  );
  const changeCount = (count) =>
    setV((old) => ({
      ...old,
      persons: count,
      members: Array.from(
        { length: Math.max(0, count - 1) },
        (_, i) =>
          old.members[i] || { name: "", gender: "", age: "", relation: "" }
      ),
    }));
  const updateMember = (index, key, value) =>
    setV((old) => ({
      ...old,
      members: old.members.map((m, i) =>
        i === index ? { ...m, [key]: value } : m
      ),
    }));
  const save = async (e) => {
    e.preventDefault();
    setError("");
    const errors = {};
    if (!v.darshanaType) errors.darshanaType = "Select Darshana type.";
    if (!Number.isInteger(Number(v.persons)) || Number(v.persons) < 1)
      errors.persons = "Enter at least one person.";
    if (v.staying && !v.to) errors.to = "Select the departure date.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    setBusy(true);
    try {
      await addDarshana(devotee, v, user);
      setShow(false);
      setSuccess("Darshana record saved successfully.");
      onChanged();
    } catch (x) {
      setError(x.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="devotee-tab-content">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <strong>{getVisitCount(devotee)} visits</strong>
          <div className="small text-muted">
            {getVisits(devotee)} persons in total
          </div>
        </div>
        {can("devotees-list.create") && (
          <Button onClick={() => setShow(!show)}>Add Darshana</Button>
        )}
      </div>
      {show && (
        <form className="devotee-inline-form" onSubmit={save}>
          <div className="devotee-form__grid">
            <FormField
              label="Darshana Type"
              required
              error={fieldErrors.darshanaType}
            >
              <Select
                value={v.darshanaType}
                onChange={(e) => setV({ ...v, darshanaType: e.target.value })}
                options={[
                  "Sarva Darshana",
                  "Special Darshana",
                  "VIP Darshana",
                  "Mouna Darshana",
                  "Lucky Draw",
                ]}
              />
            </FormField>
            <FormField
              label="No. of Persons"
              required
              error={fieldErrors.persons}
            >
              <Input
                type="number"
                min="1"
                max="20"
                value={v.persons}
                onChange={(e) =>
                  changeCount(
                    Math.max(1, Math.min(20, Number(e.target.value) || 1))
                  )
                }
              />
            </FormField>
          </div>
          {v.members.map((member, index) => (
            <div className="devotee-member-card border" key={index}>
              <h4>Additional Person {index + 2}</h4>
              <div className="devotee-form__grid">
                <FormField label="Name">
                  <Input
                    value={member.name}
                    onChange={(e) =>
                      updateMember(index, "name", e.target.value)
                    }
                  />
                </FormField>
                <FormField label="Gender">
                  <Select
                    value={member.gender}
                    onChange={(e) =>
                      updateMember(index, "gender", e.target.value)
                    }
                    placeholder="Select"
                    options={["Male", "Female", "Other"]}
                  />
                </FormField>
                <FormField label="Age">
                  <Input
                    type="number"
                    min="0"
                    max="120"
                    value={member.age}
                    onChange={(e) => updateMember(index, "age", e.target.value)}
                  />
                </FormField>
                <FormField label="Relation">
                  <Input
                    value={member.relation}
                    onChange={(e) =>
                      updateMember(index, "relation", e.target.value)
                    }
                    placeholder="Relation to devotee"
                  />
                </FormField>
              </div>
              <div className="d-flex justify-content-end mt-3">
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  onClick={() =>
                    setV((old) => ({
                      ...old,
                      persons: Math.max(1, old.persons - 1),
                      members: old.members.filter((_, i) => i !== index),
                    }))
                  }
                >
                  <i className="bi bi-trash me-1" />
                  Delete Person
                </Button>
              </div>
            </div>
          ))}
          <Checkbox
            checked={v.staying}
            onChange={(e) => setV({ ...v, staying: e.target.checked })}
            label="Staying required"
          />
          {v.staying && (
            <div className="devotee-form__grid mt-2">
              <FormField label="From">
                <Input type="date" value={v.from} readOnly disabled />
              </FormField>
              <FormField
                label="To (within 7 days)"
                required
                error={fieldErrors.to}
              >
                <Input
                  type="date"
                  min={v.from}
                  max={new Date(Date.now() + 7 * 86400000)
                    .toISOString()
                    .slice(0, 10)}
                  value={v.to}
                  onChange={(e) => setV({ ...v, to: e.target.value })}
                />
              </FormField>
            </div>
          )}
          <FormField label="Comments">
            <textarea
              className="admin-textarea"
              value={v.comments}
              onChange={(e) => setV({ ...v, comments: e.target.value })}
            />
          </FormField>
          {error && <p className="text-danger">{error}</p>}
          <div className="d-flex justify-content-end gap-2 mt-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShow(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              Save Darshana
            </Button>
          </div>
        </form>
      )}
      <div className="table-responsive">
        <table className="table admin-table">
          <thead>
            <tr>
              <th>Darshana Date</th>
              <th>DarshanaType</th>
              <th>Total Persons</th>
              <th>Added By</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.id}
                className="admin-table__clickable"
                onClick={() => setSelectedDarshana(r)}
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedDarshana(r);
                  }
                }}
              >
                <td>
                  {formatDate(r.createdAtMs)}
                </td>
                <td>{r.darshanaType}</td>
                <td>{r.persons}</td>
                <td>{r.createdBy?.name || "—"}
                <small className="d-block text-muted">
                    {formatDateTime(r.createdAtMs)}
                  </small>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PersonRecordModal
        open={Boolean(selectedDarshana)}
        onClose={() => setSelectedDarshana(null)}
        title="Darshana Details"
        devotee={devotee}
        record={selectedDarshana}
      />
      <div className="devotee-darshana-totals">
        <strong>Total Persons: {getVisits(devotee)}</strong>
        <strong>Total Visits: {getVisitCount(devotee)}</strong>
      </div>
      <SuccessModal
        open={Boolean(success)}
        title="Darshana Saved"
        message={success}
        onClose={() => setSuccess("")}
      />
    </div>
  );
}
function calculateAge(dob) {
  if (!dob) return "";
  const birth = new Date(`${dob}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return "";
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age -= 1;
  return age >= 0 ? age : "";
}
function PersonRecordModal({ open, onClose, title, devotee, record }) {
  if (!record) return null;
  const recordDate = record.from || record.date || record.createdAtMs;
  const people = [
    {
      name: devoteeName(devotee),
      gender: devotee.gender,
      age: calculateAge(devotee.dob),
      relation: "Self",
    },
    ...(record.members || []).map((member, index) => ({
      name: member.name || `Person ${index + 2}`,
      gender: member.gender,
      age: member.age,
      relation: member.relation,
    })),
  ];
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="lg"
      className="admin-modal-white"
    >
      <div className="devotee-record-people">
        <div className="devotee-record-people__heading">
          <strong>{title}</strong>
          <span>{recordDate ? `Date: ${typeof recordDate === "number" ? formatDate(recordDate) : formatDate(recordDate)}` : ""}</span>
          <span>Total Persons: {Number(record.persons || 1)}</span>
        </div>
        <div className="devotee-record-people__list">
          {people.map((person, index) => (
            <div
              className="devotee-record-people__row"
              key={`${index}-${person.name}`}
            >
              <strong>{person.name || "—"}</strong>
              <span>{person.gender || "—"}</span>
              <span>{person.age !== "" && person.age != null ? `${person.age} yrs` : "—"}</span>
              <span>{person.relation || "—"}</span>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}

function VolunteerPanel({ devotee, onChanged }) {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [showVolunteer, setShowVolunteer] = useState(false);
  const [showDakshina, setShowDakshina] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [people, setPeople] = useState([]);
  const [givenByOther, setGivenByOther] = useState("");
  const [volunteer, setVolunteer] = useState({
    profession: devotee.volunteer?.profession || "",
    otherProfession: devotee.volunteer?.otherProfession || "",
    availability: devotee.volunteer?.availability || "Any time",
    comments: devotee.volunteer?.comments || "",
  });
  const [dakshina, setDakshina] = useState({
    date: new Date().toISOString().slice(0, 10),
    for: "",
    type: "Money",
    amount: "",
    through: "Cash",
    dressType: "",
    itemName: "",
    givenBy: "",
    receiptFile: null,
    comments: "",
  });
  useEffect(() => {
    getAdminUserNames()
      .then(setPeople)
      .catch(() => setPeople([]));
  }, []);
  const entries = Object.values(devotee.dakshina || {}).sort(
    (a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)
  );
  const totalMoney = entries.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );
  const itemCount = entries.filter((item) => item.type !== "Money").length;
  const saveVolunteerProfile = async (event) => {
    event.preventDefault();
    setError("");
    const errors = {};
    if (!volunteer.profession) errors.profession = "Select a profession.";
    if (volunteer.profession === "Others" && !volunteer.otherProfession.trim())
      errors.otherProfession = "Enter the profession.";
    if (!volunteer.availability) errors.availability = "Select availability.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    setBusy(true);
    try {
      await saveVolunteer(devotee, volunteer, user);
      setSuccess("Volunteer details saved successfully.");
      setShowVolunteer(false);
      onChanged?.();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const saveDakshina = async (event) => {
    event.preventDefault();
    setError("");
    const errors = {};
    if (!dakshina.date) errors.date = "Select a date.";
    if (!dakshina.for.trim()) errors.for = "Enter the purpose.";
    if (!dakshina.type) errors.type = "Select Dakshina type.";
    if (!dakshina.givenBy) errors.givenBy = "Select the user who gave it.";
    if (dakshina.givenBy === "Others" && !givenByOther.trim())
      errors.givenBy = "Enter the name.";
    if (
      dakshina.type === "Money" &&
      (!dakshina.amount || Number(dakshina.amount) <= 0)
    )
      errors.amount = "Enter a valid amount.";
    if (dakshina.type === "Money" && !dakshina.through)
      errors.through = "Select payment method.";
    if (dakshina.type === "Dress" && !dakshina.dressType.trim())
      errors.dressType = "Enter dress type.";
    if (dakshina.type === "Gift" && !dakshina.itemName.trim())
      errors.itemName = "Enter item name.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    setBusy(true);
    try {
      await addDakshina(
        devotee,
        {
          ...dakshina,
          givenBy:
            dakshina.givenBy === "Others"
              ? givenByOther.trim()
              : dakshina.givenBy,
        },
        user
      );
      setDakshina({
        date: new Date().toISOString().slice(0, 10),
        for: "",
        type: "Money",
        amount: "",
        through: "Cash",
        dressType: "",
        itemName: "",
        givenBy: "",
        receiptFile: null,
        comments: "",
      });
      setShowDakshina(false);
      setGivenByOther("");
      setSuccess("Dakshina record saved successfully.");
      onChanged?.();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="devotee-tab-content">
      <div className="d-flex justify-content-center align-items-center mb-3">
        {can("volunteers-list.create") && (
          <Button
            onClick={() => setShowVolunteer((v) => !v)}
            className="bg-warning"
          >
            {devotee.volunteer ? "Edit Volunteer" : "Volunteer"}
          </Button>
        )}
      </div>
      {showVolunteer && (
        <form className="devotee-inline-form" onSubmit={saveVolunteerProfile}>
          <div className="devotee-form__grid">
            <FormField
              label="Profession"
              required
              error={fieldErrors.profession}
            >
              <Select
                searchable
                value={volunteer.profession}
                onChange={(e) =>
                  setVolunteer({ ...volunteer, profession: e.target.value })
                }
                placeholder="Search profession"
                options={professions}
              />
            </FormField>
            {volunteer.profession === "Others" && (
              <FormField
                label="Other Profession"
                required
                error={fieldErrors.otherProfession}
              >
                <Input
                  value={volunteer.otherProfession}
                  onChange={(e) =>
                    setVolunteer({
                      ...volunteer,
                      otherProfession: e.target.value,
                    })
                  }
                />
              </FormField>
            )}
            <FormField
              label="Availability"
              required
              error={fieldErrors.availability}
            >
              <Select
                value={volunteer.availability}
                onChange={(e) =>
                  setVolunteer({ ...volunteer, availability: e.target.value })
                }
                options={["Any time", "Weekends", "Holidays", "Evenings"]}
              />
            </FormField>
          </div>
          <FormField label="Comments">
            <textarea
              className="admin-textarea"
              value={volunteer.comments}
              onChange={(e) =>
                setVolunteer({ ...volunteer, comments: e.target.value })
              }
            />
          </FormField>
          <div className="d-flex justify-content-end mt-3">
            <Button type="submit" loading={busy}>
              Save Volunteer
            </Button>
          </div>
        </form>
      )}

      <div className="table-responsive mt-3">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>For</th>
              <th>Dakshina</th>
              <th>Through</th>
              <th>Given By</th>
              <th>Receipt</th>
              <th>Comments</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((item) => (
              <tr key={item.id}>
                <td>
                  {formatDate(item.date)}
                  <small className="d-block text-muted">
                    By: {item.createdBy?.name || "—"} &nbsp;
                    {formatDateTime(item.date)}
                  </small>
                </td>
                <td>{item.for}</td>
                <td>
                  {item.type === "Money"
                    ? money(item.amount)
                    : item.type === "Dress"
                    ? item.dressType
                    : item.itemName}
                </td>
                <td>{item.through || "—"}</td>
                <td>
                  {people.find((person) => person.value === item.givenBy)
                    ?.label ||
                    item.givenBy ||
                    "—"}
                </td>
                <td>
                  {item.receipt ? (
                    <a href={item.receipt} target="_blank" rel="noreferrer">
                      View
                    </a>
                  ) : (
                    "—"
                  )}
                </td>
                <td>{item.comments || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="d-flex justify-content-center align-items-center mt-4 mb-3">
        {devotee.volunteer && can("volunteers-list.create") && (
          <Button onClick={() => setShowDakshina((v) => !v)}>
            Add Dakshina
          </Button>
        )}
      </div>
      {showDakshina && (
        <form className="devotee-inline-form" onSubmit={saveDakshina}>
          <div className="devotee-form__grid">
            <FormField label="Date" required error={fieldErrors.date}>
              <Input
                type="date"
                value={dakshina.date}
                onChange={(e) =>
                  setDakshina({ ...dakshina, date: e.target.value })
                }
              />
            </FormField>
            <FormField label="For" required error={fieldErrors.for}>
              <Input
                value={dakshina.for}
                onChange={(e) =>
                  setDakshina({ ...dakshina, for: e.target.value })
                }
                placeholder="Purpose / activity"
              />
            </FormField>
            <FormField label="Dakshina" required error={fieldErrors.type}>
              <Select
                value={dakshina.type}
                onChange={(e) =>
                  setDakshina({ ...dakshina, type: e.target.value })
                }
                options={["Money", "Dress", "Gift"]}
              />
            </FormField>
            {dakshina.type === "Money" && (
              <>
                <FormField
                  label="Amount (₹)"
                  required
                  error={fieldErrors.amount}
                >
                  <Input
                    type="number"
                    min="1"
                    value={dakshina.amount}
                    onChange={(e) =>
                      setDakshina({ ...dakshina, amount: e.target.value })
                    }
                  />
                </FormField>
                <FormField label="Through" required error={fieldErrors.through}>
                  <Select
                    value={dakshina.through}
                    onChange={(e) =>
                      setDakshina({ ...dakshina, through: e.target.value })
                    }
                    options={[
                      "Cash",
                      "UPI",
                      "Bank Transfer",
                      "Cheque",
                      "Other",
                    ]}
                  />
                </FormField>
              </>
            )}
            {dakshina.type === "Dress" && (
              <FormField
                label="Dress Type"
                required
                error={fieldErrors.dressType}
              >
                <Input
                  value={dakshina.dressType}
                  onChange={(e) =>
                    setDakshina({ ...dakshina, dressType: e.target.value })
                  }
                />
              </FormField>
            )}
            {dakshina.type === "Gift" && (
              <FormField
                label="Item Name"
                required
                error={fieldErrors.itemName}
              >
                <Input
                  value={dakshina.itemName}
                  onChange={(e) =>
                    setDakshina({ ...dakshina, itemName: e.target.value })
                  }
                />
              </FormField>
            )}
            <FormField label="Given By" required error={fieldErrors.givenBy}>
              <Select
                searchable
                value={dakshina.givenBy}
                onChange={(e) =>
                  setDakshina({ ...dakshina, givenBy: e.target.value })
                }
                placeholder="Select user"
                options={[...people, { value: "Others", label: "Others" }]}
              />
            </FormField>
            {dakshina.givenBy === "Others" && (
              <FormField
                label="Given By Name"
                required
                error={fieldErrors.givenBy}
              >
                <Input
                  value={givenByOther}
                  onChange={(e) => setGivenByOther(e.target.value)}
                  placeholder="Enter name"
                />
              </FormField>
            )}
            <FormField label="Receipt (optional)">
              <PhotoCapture
                value={dakshina.receiptFile}
                onChange={(file) =>
                  setDakshina({ ...dakshina, receiptFile: file })
                }
                label="Upload Receipt"
              />
            </FormField>
          </div>
          <FormField label="Comments">
            <textarea
              className="admin-textarea"
              value={dakshina.comments}
              onChange={(e) =>
                setDakshina({ ...dakshina, comments: e.target.value })
              }
            />
          </FormField>
          <div className="d-flex justify-content-end gap-2 mt-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowDakshina(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              Save Dakshina
            </Button>
          </div>
        </form>
      )}
      {error && <p className="admin-error">{error}</p>}
      <div className="devotee-admin-summary">
        <div className="row">
          <div className="col-md-6 bg-white">
            <small>Total Amount</small>
            <strong>{money(totalMoney)}</strong>
          </div>
          <div className="col-md-6 bg-white">
            <small>Total Items</small>
            <strong>{itemCount}</strong>
          </div>
        </div>
      </div>
      <SuccessModal
        open={Boolean(success)}
        title="Saved Successfully"
        message={success}
        onClose={() => setSuccess("")}
      />
    </div>
  );
}

export default function DevoteeInfoModal({
  devotee: source,
  open,
  onClose,
  initialTab = "basic",
  onChanged,
  onEdit,
  hideDonations = false,
  allowProfileEdit = false,
}) {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [tab, setTab] = useState(initialTab);
  const [devotee, setDevotee] = useState(source);
  const [comment, setComment] = useState("");
  const [wish, setWish] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [commentSuccess, setCommentSuccess] = useState(false);
  const [vipConfirmation, setVipConfirmation] = useState(null);
  const [vipComment, setVipComment] = useState("");
  const [vipBusy, setVipBusy] = useState(false);
  useEffect(() => {
    setDevotee(source);
    setMessage("");
  }, [source]);
  useEffect(() => {
    if (open) setTab(initialTab);
  }, [source?.id, initialTab, open]);
  if (!open || !devotee) return null;
  const refresh = async () => {
    try {
      const fresh = await readDevotee(devotee.id);
      if (fresh) setDevotee(fresh);
    } catch (error) {
      setMessage(error.message || "Unable to refresh devotee details.");
    }
    onChanged?.();
  };
  const basic = (
    <>
      <div className="devotee-basic">
        <div className="devotee-profile">
          {devotee.volunteer && (
            <span className="devotee-profile__volunteer-badge">Volunteer</span>
          )}
          {Object.values(devotee.donations || {}).length > 0 && (
            <span className="devotee-profile__donor-badge">Donor</span>
          )}
          <Avatar
            src={devotee.photoUrl}
            name={devoteeName(devotee)}
            size={104}
          />
          <h3>{devoteeName(devotee)}</h3>
          <span>{devotee.devoteeId}</span>
          {can("devotees-list.edit") && (
            <Button
              size="sm"
              variant="warning"
              disabled={!allowProfileEdit}
              className={!allowProfileEdit ? "profile-edit-disabled" : ""}
              onClick={() => allowProfileEdit && onEdit?.(devotee)}
            >
              Edit Profile
            </Button>
          )}
          <div className="devotee-badges">
            <span className="badge bg-info text-dark">
              {devotee.flags?.vip ? "VIP" : "Regular"}
            </span>
            {[
              ...new Set(
                Object.values(devotee.donations || {}).map(
                  (d) => d.donationType
                )
              ),
            ].map((type) => (
              <span
                key={type}
                className={`badge ${
                  type === "Monthly"
                    ? "bg-info"
                    : type === "Yearly"
                    ? "bg-primary"
                    : "bg-secondary"
                }`}
              >
                {type} Donor
              </span>
            ))}
          </div>
          {can("devotees-list.edit") && (
            <Checkbox
              checked={Boolean(devotee.flags?.vip)}
              onChange={(e) => {
                setVipComment("");
                setVipConfirmation({ nextValue: e.target.checked });
              }}
              label="VIP Devotee"
            />
          )}
          {[ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(user?.role) && (
            <div className="devotee-admin-summary">
              <div>
                <small>Total Donations</small>
                <strong>
                  {money(
                    Object.values(devotee.donations || {}).reduce(
                      (sum, item) => sum + Number(item.amount || 0),
                      0
                    )
                  )}
                </strong>
              </div>
              <div>
                <small>Total Visits</small>
                <strong>{getVisitCount(devotee)}</strong>
              </div>
            </div>
          )}
        </div>
        <div className="devotee-details-grid">
          {[
            ["Gender", devotee.gender],
            ["Date of Birth", formatDate(devotee.dob)],
            ["Mobile", devotee.cell],
            ["WhatsApp", devotee.whatsapp],
            ["Email", devotee.email],
            ["State", devotee.state],
            ["District", devotee.district],
            ["Mandal", devotee.mandal],
            ["City / Place", devotee.city],
            ["No. of Persons", devotee.noOfPersons],
          ].map(([label, value]) => (
            <div key={label}>
              <small>{label}</small>
              <strong>{value || "—"}</strong>
            </div>
          ))}
        </div>
      </div>
      <div>
        {Object.values(devotee.profileHistory || {}).length > 0 && (
          <section className="devotee-profile-history">
            <header className="devotee-profile-history__header">
              <div><h4>Activity History</h4><small>Profile and VIP changes</small></div>
              <span>{Object.keys(devotee.profileHistory || {}).length} events</span>
            </header>
            <div className="devotee-profile-history__timeline">
              {Object.values(devotee.profileHistory || {})
                .sort((a, b) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0))
                .map((entry) => (
                  <details className="devotee-profile-history__event" key={entry.id}>
                    <summary>
                      <span className="devotee-profile-history__dot" />
                      <span className="devotee-profile-history__summary">
                        <strong>{entry.action || "Profile Updated"}</strong>
                        <small>{entry.createdBy?.name || "User"} · {formatDateTime(entry.createdAtMs)}</small>
                      </span>
                      <i className="bi bi-chevron-down" aria-hidden="true" />
                    </summary>
                    <div className="devotee-profile-history__body">
                      {entry.comments && <p>{entry.comments}</p>}
                      {entry.changedFields && Object.entries(entry.changedFields).map(([field, change]) => (
                        <div className="devotee-profile-history__change" key={field}>
                          <span>{field === "vip" ? "VIP status" : field.replace(/([A-Z])/g, " $1")}</span>
                          <strong>{change?.from === "" || change?.from == null ? "—" : String(change.from)} <i className="bi bi-arrow-right" /> {change?.to === "" || change?.to == null ? "—" : String(change.to)}</strong>
                        </div>
                      ))}
                    </div>
                  </details>
                ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
  const tabs = [
    { key: "basic", label: "Basic Details", content: basic },
    ...(!hideDonations
      ? [
          {
            key: "donations",
            label: "Donations",
            content: <DonationPanel devotee={devotee} onChanged={refresh} />,
          },
        ]
      : []),
    {
      key: "darshana",
      label: "Darshana",
      content: <DarshanaPanel devotee={devotee} onChanged={refresh} />,
    },
    {
      key: "stays",
      label: "Staying's",
      content: <StayingPanel devotee={devotee} onChanged={refresh} />,
    },
    {
      key: "wishes",
      label: "Wishes",
      content: <Wishes devotee={devotee} onChanged={refresh} />,
    },
    {
      key: "volunteer",
      label: "Volunteer",
      content: <VolunteerPanel devotee={devotee} onChanged={refresh} />,
    },
    {
      key: "comments",
      label: "Comments",
      content: (
        <div className="devotee-tab-content">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await addDevoteeComment(devotee, comment, user);
                setComment("");
                setCommentSuccess(true);
                refresh();
              } catch (x) {
                setMessage(x.message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <FormField label="Add Comment">
              <textarea
                className="admin-textarea"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </FormField>
            {can("devotees-list.create") && (
              <Button
                type="submit"
                disabled={!comment.trim()}
                loading={busy}
                className="mt-2 right-0"
              >
                Save Comment
              </Button>
            )}
          </form>
          {Object.values(devotee.comments || {})
            .sort((a, b) => b.createdAtMs - a.createdAtMs)
            .map((x) => (
              <div className="devotee-list-row" key={x.id}>
                <strong>{x.createdBy?.name || "User"}</strong>
                <small>{formatDateTime(x.createdAtMs)}</small>
                <p>{x.message}</p>
              </div>
            ))}
        </div>
      ),
    },
  ];
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Devotee Information · ${devotee.devoteeId}`}
      size="xl"
      className="admin-modal-white"
    >
      <div className="devotee-info-modal">
        {message && <div className="devotee-inline-error">{message}</div>}
        <Tabs tabs={tabs} activeKey={tab} onChange={setTab} />
        <Modal
          open={Boolean(vipConfirmation)}
          onClose={() => !vipBusy && setVipConfirmation(null)}
          title={
            vipConfirmation?.nextValue
              ? "Confirm VIP Status"
              : "Remove VIP Status"
          }
          size="md"
          className="admin-modal-white"
        >
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              setVipBusy(true);
              try {
                await updateDevoteeFlag(
                  devotee,
                  "vip",
                  vipConfirmation.nextValue,
                  user,
                  vipComment
                );
                setDevotee((current) => ({
                  ...current,
                  flags: { ...current.flags, vip: vipConfirmation.nextValue },
                }));
                setVipConfirmation(null);
                setVipComment("");
                await refresh();
              } catch (error) {
                setMessage(error.message || "Unable to update VIP status.");
              } finally {
                setVipBusy(false);
              }
            }}
          >
            <p>
              {vipConfirmation?.nextValue
                ? "Are you sure you want to mark this devotee as VIP?"
                : "Are you sure you want to remove VIP status from this devotee?"}
            </p>
            <FormField label="Comments" required>
              <textarea
                className="admin-textarea"
                value={vipComment}
                onChange={(event) => setVipComment(event.target.value)}
                required
                placeholder="Enter the reason for this change..."
              />
            </FormField>
            <div className="d-flex justify-content-end gap-2 mt-3">
              <Button
                type="button"
                variant="secondary"
                disabled={vipBusy}
                onClick={() => setVipConfirmation(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={vipBusy}
                disabled={!vipComment.trim()}
              >
                {vipConfirmation?.nextValue ? "Confirm VIP" : "Confirm Removal"}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </Modal>
  );
}
