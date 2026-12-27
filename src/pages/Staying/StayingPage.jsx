import React, { useEffect, useMemo, useState } from "react";
import {
  Accordion,
  Avatar,
  Button,
  DataTable,
  Input,
  Modal,
  PageContainer,
  PageHeader,
  Select,
  SuccessModal,
} from "../../components/componentRegistry";
import { useAuth } from "../../hooks/useAuth";
import { usePermissions } from "../../hooks/usePermissions";
import AccessDenied from "../../authorization/AccessDenied/AccessDenied";
import {
  findDevoteeByMobile,
  saveDevotee,
  subscribeToDevotees,
  devoteeName,
} from "../../services/devotees/devoteeService";
import DevoteeForm from "../Devotees/components/DevoteeForm";
import DevoteeInfoModal from "../Devotees/components/DevoteeInfoModal";
import StayingCountCards from "./components/StayingCountCards";

const dayKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")}`;
const dateLabel = (date) =>
  `${date.toLocaleString("en-IN", { month: "short" })}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
function stayRows(devotees, date) {
  const key = dayKey(date);
  return devotees.flatMap((person) =>
    Object.values(person.stays || {})
      .filter((stay) => stay.from <= key && stay.to >= key)
      .map((stay) => ({ rowId: `${person.id}-${stay.id}`, person, stay }))
  );
}
export default function StayingPage() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [devotees, setDevotees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobile, setMobile] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [pending, setPending] = useState(null);
  const [selected, setSelected] = useState(null);
  const [active, setActive] = useState("today");
  const [error, setError] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [month, setMonth] = useState(new Date().getMonth());
  useEffect(
    () =>
      subscribeToDevotees(
        (data) => {
          setDevotees(data);
          setLoading(false);
        },
        (e) => {
          setError(e.message);
          setLoading(false);
        }
      ),
    []
  );
  const dates = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() + i);
        return d;
      }),
    []
  );
  const tabs = [
    { key: "today", label: "Today", date: dates[0] },
    { key: "tomorrow", label: "Tomorrow", date: dates[1] },
    ...dates
      .slice(2)
      .map((date, i) => ({
        key: `day-${i + 2}`,
        label: dateLabel(date),
        date,
      })),
    { key: "all", label: "All", date: null },
  ];
  const activeTab = tabs.find((t) => t.key === active) || tabs[0];
  const rows = useMemo(() => {
    const all =
      active === "all"
        ? devotees.flatMap((person) =>
            Object.values(person.stays || {}).map((stay) => ({
              rowId: `${person.id}-${stay.id}`,
              person,
              stay,
            }))
          )
        : stayRows(devotees, activeTab.date);
    return all
      .filter(({ stay }) => {
        const d = new Date(`${stay.from}T00:00:00`);
        return d.getFullYear() === Number(year) && d.getMonth() === month;
      })
      .sort((a, b) => a.stay.from.localeCompare(b.stay.from));
  }, [devotees, active, activeTab, year, month]);
  const counts = dates.map((date) => {
    const dayRows = stayRows(devotees, date);
    return {
      date,
      count: new Set(dayRows.map((row) => row.person.id)).size,
      people: dayRows.reduce(
        (sum, row) => sum + Number(row.stay.persons || 1),
        0
      ),
    };
  });
  const add = async () => {
    setError("");
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    try {
      const found = await findDevoteeByMobile(mobile);
      if (found) {
        setSelected(found);
        setActive("today");
      } else {
        setPending({ cell: mobile });
        setFormOpen(true);
      }
    } catch (e) {
      setError(e.message);
    }
  };
  const save = async (values) => {
    setSubmitting(true);
    try {
      const saved = await saveDevotee(values, user);
      setFormOpen(false);
      setPending(null);
      setMobile("");
      setSelected(saved);
      setSuccessMessage(`${saved.devoteeId} was registered successfully.`);
      setSuccessOpen(true);
    } catch (e) {
      setError(e.message);
      throw e;
    } finally {
      setSubmitting(false);
    }
  };
  const columns = [
    {
      key: "id",
      header: "ID No",
      render: (_, r) => (
        <>
          <strong className="devotee-id">{r.person.devoteeId}</strong>
          <small className="d-block text-muted">
            {[r.person.gender, r.person.age ? `${r.person.age} yrs` : "", r.person.city, r.person.state].filter(Boolean).join(" · ") || "Devotee details"}
          </small>
        </>
      ),
    },
    {
      key: "photo",
      header: "Photo",
      sort: false,
      render: (_, r) => (
        <Avatar
          src={r.person.photoUrl}
          name={devoteeName(r.person)}
          size={40}
        />
      ),
    },
    {
      key: "name",
      header: "Name",
      render: (_, r) => <strong>{devoteeName(r.person)}</strong>,
    },
    {
      key: "gender",
      header: "Gender",
      render: (_, r) => r.person.gender || "—",
    },
    { key: "city", header: "City", render: (_, r) => r.person.city || "—" },
    {
      key: "cell",
      header: "Cell",
      sort: false,
      render: (_, r) => (
        <div className="devotee-contact">
          <a href={`tel:${r.person.cell}`} onClick={(e) => e.stopPropagation()}>
            <i className="bi bi-telephone-fill" />
          </a>
          {r.person.whatsapp && (
            <a
              href={`https://wa.me/91${r.person.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              <i className="bi bi-whatsapp" />
            </a>
          )}
        </div>
      ),
    },
    {
      key: "persons",
      header: "Total Persons",
      sortValue: (r) => r.stay.persons,
      render: (_, r) => r.stay.persons || 1,
    },
    {
      key: "days",
      header: "Total Days",
      render: (_, r) =>
        Math.max(
          1,
          Math.floor(
            (new Date(`${r.stay.to}T00:00:00`) -
              new Date(`${r.stay.from}T00:00:00`)) /
              86400000
          ) + 1
        ),
    },
  ];
  if (!can("staying.view") && !can("devotees-list.view"))
    return <AccessDenied />;
  return (
    <PageContainer className="staying-page">
      <PageHeader
        title="Staying"
        subtitle="Manage devotee accommodation and daily staying counts."
      />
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
        <Button variant="action" onClick={add}>
          <i className="bi bi-plus-lg me-2" />
          Add Stay
        </Button>
      </div>
      {error && <div className="devotee-inline-error">{error}</div>}
      <div className="staying-overall-card">
        <span>Overall Stay Persons</span>
        <strong>{devotees.reduce((total, person) => total + Object.values(person.stays || {}).reduce((sum, stay) => sum + Number(stay.persons || 1), 0), 0)}</strong>
        <small>Total persons across all recorded stays</small>
      </div>
      <StayingCountCards
        counts={counts.map((item, index) => ({
          ...item,
          label: dateLabel(item.date),
        }))}
      />
      <Accordion
        items={[
          {
            key: "staying-period",
            title: "Staying Year & Month",
            content: (
              <div className="devotee-period-filter">
                <Select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  options={[
                    ...new Set([
                      String(new Date().getFullYear()),
                      ...devotees.flatMap((person) =>
                        Object.values(person.stays || {}).map((stay) =>
                          String(
                            new Date(`${stay.from}T00:00:00`).getFullYear()
                          )
                        )
                      ),
                    ]),
                  ].sort((a, b) => Number(b) - Number(a))}
                />
                <div className="devotee-month-tabs">
                  {Array.from({ length: 12 }, (_, i) => (
                    <button
                      type="button"
                      key={i}
                      className={month === i ? "is-active" : ""}
                      onClick={() => setMonth(i)}
                    >
                      {new Date(2020, i, 1).toLocaleString("en-IN", {
                        month: "short",
                      })}
                    </button>
                  ))}
                </div>
              </div>
            ),
          },
        ]}
      />
      <div className="staying-tabs">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            className={active === t.key ? "is-active" : ""}
            onClick={() => setActive(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="devotees-result-count">
        {rows.length} staying record(s)
      </div>
      <DataTable
        columns={columns}
        data={rows}
        loading={loading}
        rowKey="rowId"
        onRowClick={(row) => setSelected({ person: row.person, record: row.stay })}
        sortable={false}
        pageSize={10}
        emptyTitle="No staying devotees"
        emptyDescription="No staying records found for this date."
      />
      <Modal
        open={formOpen}
        onClose={() => !submitting && setFormOpen(false)}
        title="Register Devotee"
        size="lg"
        className="admin-modal-white"
      >
        <DevoteeForm
          initial={pending || {}}
          onSubmit={save}
          onCancel={() => setFormOpen(false)}
          submitting={submitting}
        />
      </Modal>
      <DevoteeInfoModal
        devotee={selected?.person || selected}
        contextRecord={selected?.record}
        contextType="stay"
        open={Boolean(selected)}
        initialTab="stays"
        hideDonations
        onClose={() => setSelected(null)}
        onChanged={() => {}}
      />
      <SuccessModal
        open={successOpen}
        title="Devotee Registered"
        message={successMessage}
        onClose={() => setSuccessOpen(false)}
      />
    </PageContainer>
  );
}
