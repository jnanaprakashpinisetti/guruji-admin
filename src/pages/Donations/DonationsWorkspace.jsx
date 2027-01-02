import React, { useEffect, useMemo, useState } from "react";
import {
  Accordion,
  Button,
  Input,
  Modal,
  PageContainer,
  PageHeader,
  Select,
  StatCard,
  SuccessModal,
  Tabs,
  Toast,
} from "../../components/componentRegistry";
import { useAuth } from "../../hooks/useAuth";
import { ROLES } from "../../authorization/roles";
import { usePermissions } from "../../hooks/usePermissions";
import AccessDenied from "../../authorization/AccessDenied/AccessDenied";
import {
  findDevoteeByMobile,
  saveDevotee,
  subscribeToDonationRecords,
  devoteeName,
} from "../../services/devotees/devoteeService";
import DevoteeForm from "../Devotees/components/DevoteeForm";
import DevoteeInfoModal from "../Devotees/components/DevoteeInfoModal";
import DonationRecordsTable from "./components/DonationRecordsTable";
import { INDIA_STATES, getDistrictsByState } from "../../data/locations";
import * as XLSX from "xlsx";
import { formatDate } from "../../utils/dateFormat";

const dateKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(x.getDate()).padStart(2, "0")}`;
};
function reminderStatus(value) {
  if (!value) return null;
  const target = new Date(`${value}T00:00:00`);
  const today = new Date(); today.setHours(0,0,0,0);
  const diff = Math.round((target - today) / 86400000);
  if (diff < 0) return "Overdue";
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff <= 30) return "Upcoming";
  return null;
}
function birthdayStatus(dob) {
  if (!dob) return null;
  const [, month, day] = dob.split("-").map(Number);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let next = new Date(today.getFullYear(), month - 1, day);
  let last = new Date(today.getFullYear(), month - 1, day);
  if (next < today) {
    last = next;
    next = new Date(today.getFullYear() + 1, month - 1, day);
  }
  const daysUntil = Math.round((next - today) / 86400000);
  if (daysUntil === 0) return "Today";
  if (daysUntil === 1) return "Tomorrow";
  if (daysUntil <= 30) return "Upcoming";
  const daysSince = Math.round((today - last) / 86400000);
  return daysSince > 0 && daysSince <= 7 ? "Overdue" : null;
}
export default function DonationsWorkspace({ history = false }) {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobile, setMobile] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [pendingProfile, setPendingProfile] = useState(null);
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState("All");
  const now = new Date();
  const [year, setYear] = useState("All");
  const [month, setMonth] = useState("All");
  const [search, setSearch] = useState("");
  const [birthday, setBirthday] = useState("");
  const [filters, setFilters] = useState({
    type: "",
    date: "",
    state: "",
    district: "",
    city: "",
  });
  const [exportOpen, setExportOpen] = useState(false);
  const [exportFilters, setExportFilters] = useState({
    from: "",
    to: "",
    state: "",
    district: "",
    city: "",
  });
  const [successOpen, setSuccessOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [toast, setToast] = useState({
    open: false,
    title: "",
    message: "",
    variant: "success",
  });
  useEffect(
    () =>
      subscribeToDonationRecords(
        {
          fromMs: history
            ? null
            : (() => {
                const d = new Date();
                d.setHours(0, 0, 0, 0);
                d.setDate(d.getDate() - 3);
                return d.getTime();
              })(),
        },
        (rows) => {
          setRecords(rows);
          setLoading(false);
          setError("");
        },
        (e) => {
          setError(e.message || "Unable to load donation data.");
          setLoading(false);
        }
      ),
    [history]
  );
  useEffect(() => {
    if (selected) {
      const fresh = records.find((r) => r.devotee.id === selected.id)?.devotee;
      if (fresh) setSelected(fresh);
    }
  }, [records, selected]);
  const allRecords = records;
  const recentCutoff = Date.now() - 3 * 86400000;
  const baseRecords = history
    ? records
    : records.filter((record) => record.createdAtMs >= recentCutoff);
  const birthdayCounts = useMemo(() => {
    const counts = { Overdue: 0, Today: 0, Tomorrow: 0, Upcoming: 0 };
    [
      ...new Map(records.map((r) => [r.devotee.id, r.devotee])).values(),
    ].forEach((d) => {
      const statuses = [...new Set(
        Object.values(d.donations || {})
          .map((donation) => reminderStatus(donation.reminderDate))
          .filter(Boolean)
      )];
      statuses.forEach((status) => { counts[status]++; });
    });
    return counts;
  }, [records]);
  const filtered = useMemo(
    () =>
      baseRecords.filter((r) => {
        const q = search.trim().toLowerCase();
        if (
          q &&
          !devoteeName(r.devotee).toLowerCase().includes(q) &&
          !String(r.devotee.cell || "").includes(q)
        )
          return false;
        if (tab !== "All" && r.donation.donationType !== tab) return false;
        if (
          history &&
          ((year !== "All" && new Date(r.createdAtMs).getFullYear() !== Number(year)) ||
            (month !== "All" && new Date(r.createdAtMs).getMonth() !== Number(month)))
        )
          return false;
        if (birthday && reminderStatus(r.donation.reminderDate) !== birthday)
          return false;
        if (filters.type && r.donation.donationType !== filters.type)
          return false;
        if (filters.date && dateKey(r.createdAtMs) !== filters.date)
          return false;
        if (filters.state && r.devotee.state !== filters.state) return false;
        if (filters.district && r.devotee.district !== filters.district)
          return false;
        if (
          filters.city &&
          !String(r.devotee.city || "")
            .toLowerCase()
            .includes(filters.city.toLowerCase())
        )
          return false;
        return true;
      }),
    [baseRecords, search, tab, birthday, filters, history, year, month]
  );
  const totalAmount = filtered.reduce(
    (s, r) => s + Number(r.donation.amount || 0),
    0
  );
  const uniqueDonors = new Set(filtered.map((r) => r.devoteeId)).size;
  const openDonation = async () => {
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    try {
      const found = await findDevoteeByMobile(mobile);
      if (found) setSelected(found);
      else if (can("devotees-list.create")) {
        setPendingProfile({ cell: mobile });
        setFormOpen(true);
      } else {
        setError(
          "You do not have permission to register a new devotee. Please ask an administrator."
        );
      }
    } catch (e) {
      setError(e.message);
    }
  };
  const saveProfile = async (values) => {
    if (!pendingProfile?.id && !can("devotees-list.create"))
      throw new Error("You do not have permission to create a devotee.");
    if (pendingProfile?.id && !can("devotees-list.edit"))
      throw new Error("You do not have permission to edit this devotee.");
    setSubmitting(true);
    try {
      const saved = await saveDevotee(values, user, pendingProfile?.id || null);
      setFormOpen(false);
      setPendingProfile(null);
      setMobile("");
      setSelected(saved);
      setSuccessMessage(
        "Devotee profile saved. Continue in the Donations tab to record the donation."
      );
      setSuccessOpen(true);
    } catch (e) {
      setError(e.message);
      throw e;
    } finally {
      setSubmitting(false);
    }
  };
  const exportRows = () => {
    const data = allRecords
      .filter(
        (r) =>
          (!exportFilters.from ||
            dateKey(r.createdAtMs) >= exportFilters.from) &&
          (!exportFilters.to || dateKey(r.createdAtMs) <= exportFilters.to) &&
          (!exportFilters.state || r.devotee.state === exportFilters.state) &&
          (!exportFilters.district ||
            r.devotee.district === exportFilters.district) &&
          (!exportFilters.city ||
            String(r.devotee.city || "")
              .toLowerCase()
              .includes(exportFilters.city.toLowerCase()))
      )
      .map((r) => ({
        Date: formatDate(r.createdAtMs),
        ID: r.devoteeId,
        Name: devoteeName(r.devotee),
        Mobile: r.devotee.cell,
        Gender: r.devotee.gender,
        State: r.devotee.state,
        District: r.devotee.district,
        City: r.devotee.city,
        Amount: r.donation.amount,
        Payment: r.donation.paymentType,
        Type: r.donation.donationType,
        For: r.donation.donationFor,
        AddedBy: r.donation.createdBy?.name,
      }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Donations");
    XLSX.writeFile(
      wb,
      `Guruji-${history ? "Donation-History" : "Donations"}-${dateKey(
        Date.now()
      )}.xlsx`
    );
    setExportOpen(false);
  };
  if (!can(history ? "donor-history.view" : "donations.view"))
    return <AccessDenied />;
  const birthdayCards = ["Overdue", "Today", "Tomorrow", "Upcoming"].map(
    (key) => ({ key, label: key, value: birthdayCounts[key] })
  );
  const tabs = ["All", "One Time", "Monthly", "Yearly"].map((key) => {
    const rows = baseRecords.filter(
      (record) => key === "All" || record.donation.donationType === key
    );
    const amount = rows.reduce(
      (sum, record) => sum + Number(record.donation.amount || 0),
      0
    );
    return {
      key,
      label: `${key} · ${rows.length} · ₹${amount.toLocaleString("en-IN")}`,
    };
  });
  const minDate = history ? new Date(2026, 0, 1) : new Date(new Date().getFullYear() - 10, new Date().getMonth(), new Date().getDate());
  const today = dateKey(Date.now());
  return (
    <PageContainer className="donations-page devotees-page">
      <PageHeader
        title={history ? "Donations History" : "Donations"}
        actions={
          history && can("donor-history.export") ? (
            <Button variant="secondary" onClick={() => setExportOpen(true)}>
              <i className="bi bi-file-earmark-excel me-2" />
              Export Excel
            </Button>
          ) : null
        }
      />
      {!history && (
        <div className="devotees-addbar">
          <Input
            type="tel"
            maxLength={10}
            value={mobile}
            onChange={(e) =>
              setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            placeholder="10-digit mobile number"
          />
          <Button
            variant="action"
            onClick={openDonation}
            disabled={!can("donations.create")}
          >
            <i className="bi bi-plus-lg me-2" />
            Add Donation
          </Button>
        </div>
      )}
      {error && <div className="devotee-inline-error">{error}</div>}
      {history && (
        <div className="donation-history-stats">
          {[
            { label: "Today Donations", rows: filtered.filter((r) => dateKey(r.createdAtMs) === today) },
            { label: "Monthly Donations", rows: filtered.filter((r) => new Date(r.createdAtMs).getFullYear() === now.getFullYear() && new Date(r.createdAtMs).getMonth() === now.getMonth()) },
            { label: "Yearly Donations", rows: filtered.filter((r) => new Date(r.createdAtMs).getFullYear() === now.getFullYear()) },
            { label: "Overall Donations", rows: baseRecords },
          ].map((item) => <StatCard key={item.label} label={item.label} value={`₹${item.rows.reduce((sum, r) => sum + Number(r.donation.amount || 0), 0).toLocaleString("en-IN")}`} icon={<i className="bi bi-currency-rupee" />} />)}
        </div>
      )}
      {history && (
        <div className="donation-birthday-cards" aria-label="Donation reminders">
          {birthdayCards.map((item) => (
            <button
              type="button"
              key={item.key}
              className={`donation-birthday-card donation-birthday-card--${item.key.toLowerCase()} ${birthday === item.key ? "is-active" : ""}`}
              onClick={() => setBirthday((current) => current === item.key ? "" : item.key)}
              aria-pressed={birthday === item.key}
            >
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </button>
          ))}
        </div>
      )}
      {history && (
        <Accordion
          items={[
            {
              key: "donation-history-period",
              title: "Donation History · Year & Month",
              content: (
                <div className="devotee-period-filter">
                  <Select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    options={["All", ...new Set(records.map((r) => String(new Date(r.createdAtMs).getFullYear())))] .sort((a, b) => a === "All" ? -1 : b === "All" ? 1 : Number(b) - Number(a))}
                  />
                  <div className="devotee-month-tabs">
                    <button type="button" className={month === "All" ? "is-active" : ""} onClick={() => setMonth("All")}><span>All</span></button>
                    {Array.from({ length: 12 }, (_, i) => ({
                      i,
                      label: new Date(2020, i, 1).toLocaleString("en-IN", {
                        month: "short",
                      }),
                      count: records.filter((r) => (year === "All" || new Date(r.createdAtMs).getFullYear() === Number(year)) && new Date(r.createdAtMs).getMonth() === i).length,
                    })).map((item) => (
                      <button
                        type="button"
                        key={item.i}
                        className={month === item.i ? "is-active" : ""}
                        onClick={() => setMonth(item.i)}
                      >
                        <span>{item.label}</span>
                        {/* <strong>{item.count}</strong> */}
                      </button>
                    ))}
                  </div>
                </div>
              ),
            },
          ]}
        />
      )}
      <div className="donations-filterbar">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or mobile number..."
        />
        <Select
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          placeholder="All Donation Types"
          options={["One Time", "Monthly", "Yearly"]}
        />
        <Input
          type="date"
          min={minDate.toISOString().slice(0, 10)}
          max={today}
          value={filters.date}
          onChange={(e) => setFilters({ ...filters, date: e.target.value })}
        />
        <Select
          value={filters.state}
          onChange={(e) =>
            setFilters({ ...filters, state: e.target.value, district: "" })
          }
          placeholder="All States"
          options={INDIA_STATES}
        />
        <Select
          value={filters.district}
          onChange={(e) => setFilters({ ...filters, district: e.target.value })}
          placeholder="All Districts"
          options={getDistrictsByState(filters.state)}
        />
        <Input
          value={filters.city}
          onChange={(e) => setFilters({ ...filters, city: e.target.value })}
          placeholder="City / Place"
        />
        <Button
          variant="secondary"
          className={`admin-reset-button ${
            search ||
            birthday ||
            Object.values(filters).some(Boolean) ||
            tab !== "All" ||
            (history &&
              (year !== String(now.getFullYear()) || month !== now.getMonth()))
              ? "is-filtered"
              : ""
          }`}
          onClick={() => {
            setFilters({
              type: "",
              date: "",
              state: "",
              district: "",
              city: "",
            });
            setSearch("");
            setBirthday("");
            setTab("All");
            setYear(history ? "All" : String(now.getFullYear()));
            setMonth(history ? "All" : now.getMonth());
          }}
        >
          Reset
        </Button>
      </div>
      <Tabs
        tabs={tabs.map((t) => ({ ...t, content: null }))}
        activeKey={tab}
        onChange={setTab}
        className="donations-type-tabs"
      />
      <div className="donations-record-count">
        {filtered.length} donation record(s) · ₹
        {totalAmount.toLocaleString("en-IN")} displayed
      </div>
      <DonationRecordsTable
        records={filtered}
        loading={loading}
        onRowClick={(r) => setSelected(r.devotee)}
      />
      {history && [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(user?.role) && (
        <div className="donation-history-total">
          <strong>Total Donation Amount</strong>
          <strong>₹{totalAmount.toLocaleString("en-IN")}</strong>
        </div>
      )}
      <Modal
        open={formOpen}
        onClose={() => !submitting && setFormOpen(false)}
        title="Register Devotee"
        size="lg"
        className="admin-modal-white"
      >
        <DevoteeForm
          initial={pendingProfile || {}}
          onSubmit={saveProfile}
          onCancel={() => setFormOpen(false)}
          submitting={submitting}
        />
      </Modal>
      <DevoteeInfoModal
        devotee={selected}
        open={Boolean(selected)}
        initialTab="donations"
        onClose={() => setSelected(null)}
        onEdit={(person) => {
          setPendingProfile(person);
          setFormOpen(true);
          setSelected(null);
        }}
      />
      <Modal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        title="Export donation records"
        size="md"
        className="admin-modal-white"
      >
        <div className="devotee-form__grid">
          <div>
            <label className="admin-label">From date</label>
            <Input
              type="date"
              value={exportFilters.from}
              onChange={(e) =>
                setExportFilters({ ...exportFilters, from: e.target.value })
              }
            />
          </div>
          <div>
            <label className="admin-label">To date</label>
            <Input
              type="date"
              value={exportFilters.to}
              onChange={(e) =>
                setExportFilters({ ...exportFilters, to: e.target.value })
              }
            />
          </div>
          <div>
            <label className="admin-label">State</label>
            <Select
              value={exportFilters.state}
              onChange={(e) =>
                setExportFilters({
                  ...exportFilters,
                  state: e.target.value,
                  district: "",
                })
              }
              placeholder="All States"
              options={INDIA_STATES}
            />
          </div>
          <div>
            <label className="admin-label">District</label>
            <Select
              value={exportFilters.district}
              onChange={(e) =>
                setExportFilters({ ...exportFilters, district: e.target.value })
              }
              placeholder="All Districts"
              options={getDistrictsByState(exportFilters.state)}
            />
          </div>
          <div>
            <label className="admin-label">City</label>
            <Input
              value={exportFilters.city}
              onChange={(e) =>
                setExportFilters({ ...exportFilters, city: e.target.value })
              }
              placeholder="Any city"
            />
          </div>
        </div>
        <div className="d-flex justify-content-end gap-2 mt-4">
          <Button variant="secondary" onClick={() => setExportOpen(false)}>
            Cancel
          </Button>
          <Button onClick={exportRows}>Download Excel</Button>
        </div>
      </Modal>
      <SuccessModal
        open={successOpen}
        title="Devotee Saved"
        message={successMessage}
        onClose={() => setSuccessOpen(false)}
      />
      <Toast {...toast} onClose={() => setToast({ ...toast, open: false })} />
    </PageContainer>
  );
}
