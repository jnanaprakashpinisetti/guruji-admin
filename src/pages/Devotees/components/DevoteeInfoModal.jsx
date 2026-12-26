import React, { useEffect, useState } from "react";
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
} from "../../../components/componentRegistry";
import {
  addDarshana,
  addDevoteeComment,
  addDevoteeWish,
  addDonation,
  addStay,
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
  const [confirmation, setConfirmation] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState("");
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
    setBusy(true);
    setMessage("");
    try {
      const item = await addDonation(devotee, v, user);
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
      setConfirmation(item);
      onChanged();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };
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
          <Button onClick={() => setShow((x) => !x)}>
            <i className="bi bi-plus-lg me-1" /> Donate
          </Button>
        )}
      </div>
      {message && <div className="devotee-inline-message">{message}</div>}
      {show && (
        <form className="devotee-inline-form" onSubmit={save}>
          <FormField label="Donation Type">
            <RadioGroup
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
            <FormField label="Donation Amount (₹)" required>
              <Input
                type="number"
                min="10"
                max="99999999"
                value={v.amount}
                onChange={(e) => setV({ ...v, amount: e.target.value })}
              />
            </FormField>
            <FormField label="Payment Type" required>
              <Select
                value={v.paymentType}
                onChange={(e) => setV({ ...v, paymentType: e.target.value })}
                placeholder="Select"
                options={["Cash", "UPI", "Online", "Check", "Others"]}
              />
            </FormField>
            <FormField label="Donation For" required>
              <Select
                value={v.donationFor}
                onChange={(e) => setV({ ...v, donationFor: e.target.value })}
                placeholder="Select"
                options={[
                  "Donation",
                  "Annadana",
                  "Ashrama",
                  "Services",
                ]}
              />
            </FormField>
            {v.donationType !== "One Time" && (
              <FormField label="Next reminder date" required>
                <Input
                  type="date"
                  value={v.reminderDate}
                  onChange={(e) => setV({ ...v, reminderDate: e.target.value })}
                />
              </FormField>
            )}
            <FormField label="Receipt (optional, max 75 KB)">
              <Input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) =>
                  setV({ ...v, receiptFile: e.target.files?.[0] || null })
                }
              />
            </FormField>
          </div>
          <FormField label="Comments">
            <textarea
              className="admin-textarea"
              value={v.comments}
              onChange={(e) => setV({ ...v, comments: e.target.value })}
            />
          </FormField>
          <Checkbox
            checked={v.eightyG}
            onChange={(e) => setV({ ...v, eightyG: e.target.checked })}
            label="I would like to receive an 80G certificate"
          />
          {v.eightyG && (
            <FormField label="PAN Card Number" required>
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
              onClick={() => setShow(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              Save Donation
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
                  {new Date(d.createdAtMs).toLocaleDateString("en-IN")}
                  <small className="d-block text-muted">
                    By {d.createdBy?.name || "—"}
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
                    "—"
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
    setBusy(true);
    setError("");
    try {
      await addStay(devotee, v, user);
      setShow(false);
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
            <FormField label="No. of Persons" required>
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
            <FormField label="From" required>
              <Input
                type="date"
                value={v.from}
                onChange={(e) => setV({ ...v, from: e.target.value })}
              />
            </FormField>
            <FormField label="To" required>
              <Input
                type="date"
                min={v.from}
                value={v.to}
                onChange={(e) => setV({ ...v, to: e.target.value })}
              />
            </FormField>
          </div>
          {v.members.map((member, index) => (
            <div className="devotee-member-card" key={index}>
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
              <tr key={row.id}>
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
                <td>{row.createdBy?.name || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function DarshanaPanel({ devotee, onChanged }) {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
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
    setBusy(true);
    setError("");
    try {
      await addDarshana(devotee, v, user);
      setShow(false);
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
            <FormField label="Darshana Type">
              <Select
                value={v.darshanaType}
                onChange={(e) => setV({ ...v, darshanaType: e.target.value })}
                options={[
                  "Sarva Darshana",
                  "Special Darshana",
                  "Mouna Darshana",
                  "Lucky Draw",
                ]}
              />
            </FormField>
            <FormField label="No. of Persons">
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
            <div className="devotee-member-card" key={index}>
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
              <FormField label="To (within 7 days)">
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
              <th>Date</th>
              <th>Type</th>
              <th>Total Persons</th>
              {/* <th>Staying From</th> */}
              {/* <th>To</th> */}
              <th>Comments</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  {new Date(r.createdAtMs).toLocaleDateString("en-IN")}
                  <small className="d-block text-muted">
                    By: {r.createdBy?.name || "—"}
                  </small>
                </td>
                <td>{r.darshanaType}</td>
                <td>{r.persons}</td>
                {/* <td>{r.from || "—"}</td> */}
                {/* <td>{r.to || "—"}</td> */}
                <td>{r.comments || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="devotee-darshana-totals">
        <strong>Total Persons: {getVisits(devotee)}</strong>
        <strong>Total Visits: {getVisitCount(devotee)}</strong>
      </div>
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
}) {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [tab, setTab] = useState(initialTab);
  const [devotee, setDevotee] = useState(source);
  const [comment, setComment] = useState("");
  const [wish, setWish] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    setDevotee(source);
    setTab(initialTab);
    setMessage("");
  }, [source, initialTab, open]);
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
    <div className="devotee-basic">
      <div className="devotee-profile">
        <Avatar src={devotee.photoUrl} name={devoteeName(devotee)} size={104} />
        <h3>{devoteeName(devotee)}</h3>
        <span>{devotee.devoteeId}</span>
        {can("devotees-list.edit") && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onEdit?.(devotee)}
          >
            Edit Profile
          </Button>
        )}
        <div className="devotee-badges">
          <span className="badge bg-warning text-dark">
            {devotee.flags?.vip ? "VIP" : "Regular"}
          </span>
          {Object.values(devotee.donations || {}).length > 0 && (
            <span className="badge bg-success">Donor</span>
          )}
          {[
            ...new Set(
              Object.values(devotee.donations || {}).map((d) => d.donationType)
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
            onChange={async (e) => {
              await updateDevoteeFlag(devotee, "vip", e.target.checked);
              setDevotee({
                ...devotee,
                flags: { ...devotee.flags, vip: e.target.checked },
              });
              refresh();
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
          ["Date of Birth", devotee.dob],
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
  );
  const tabs = [
    { key: "basic", label: "Basic Details", content: basic },
    {
      key: "donations",
      label: "Donations",
      content: <DonationPanel devotee={devotee} onChanged={refresh} />,
    },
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
              <Button type="submit" disabled={!comment.trim()} loading={busy} className="mt-2 right-0">
                Save Comment
              </Button>
            )}
          </form>
          {Object.values(devotee.comments || {})
            .sort((a, b) => b.createdAtMs - a.createdAtMs)
            .map((x) => (
              <div className="devotee-list-row" key={x.id}>
                <strong>{x.createdBy?.name || "User"}</strong>
                <small>{new Date(x.createdAtMs).toLocaleString("en-IN")}</small>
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
      </div>
    </Modal>
  );
}
