import React, { useEffect, useMemo, useState } from "react";
import {
  Accordion,
  Button,
  DataTable,
  Input,
  Modal,
  PageContainer,
  PageHeader,
  Select,
} from "../../components/componentRegistry";
import {
  subscribeToDevotees,
  devoteeName,
} from "../../services/devotees/devoteeService";

const keyOf = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
const dateText = (k) => {
  const d = new Date(`${k}T00:00:00`);
  return `${String(d.getDate()).padStart(2, "0")}-${String(
    d.getMonth() + 1
  ).padStart(2, "0")}-${d.getFullYear()}`;
};
function getDayRows(devotees, key) {
  const morning = [],
    evening = [];
  devotees.forEach((person) => {
    const visits = Object.values(person.darshanas || {});
    const visitPersons = visits
      .filter(
        (v) =>
          keyOf(new Date(v.createdAtMs || 0)) === key
      )
      .reduce((n, v) => n + Number(v.persons || 1), 0);
    if (visitPersons) morning.push({ person, count: visitPersons });
    const stays = Object.values(person.stays || {}).filter(
      (s) => s.from <= key && s.to >= key
    );
    const stayPersons = stays.reduce((n, s) => n + Number(s.persons || 1), 0);
    if (stayPersons) evening.push({ person, count: stayPersons });
  });
  return {
    morning,
    evening,
    morningPlates: morning.reduce((n, x) => n + x.count, 0),
    eveningPlates: evening.reduce((n, x) => n + x.count, 0),
  };
}
export default function AnnadanaPage() {
  const [devotees, setDevotees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selectedDay, setSelectedDay] = useState(null);
  const now = new Date();
  const [year, setYear] = useState("All");
  const [month, setMonth] = useState("All");
  useEffect(
    () =>
      subscribeToDevotees(
        (data) => {
          setDevotees(data);
          setLoading(false);
        },
        () => setLoading(false)
      ),
    []
  );
  const days = useMemo(
    () =>
      Array.from({ length: 365 }, (_, i) => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - i);
        const key = keyOf(d);
        const result = getDayRows(devotees, key);
        return {
          key,
          date: d,
          ...result,
          total: result.morningPlates + result.eveningPlates,
        };
      }),
    [devotees]
  );
  const filtered = days.filter(
    (row) => row.total > 0 &&
      (year === "All" || new Date(`${row.key}T00:00:00`).getFullYear() === Number(year)) &&
      (month === "All" || new Date(`${row.key}T00:00:00`).getMonth() === Number(month)) &&
      (!filter || row.key === filter) &&
      (!search ||
        row.key.includes(search) ||
        dateText(row.key).toLowerCase().includes(search.toLowerCase()))
  );
  const today = days[0];
  const grand = days.reduce((n, r) => n + r.total, 0);
  const monthRows = days.filter((r) => (year === "All" || r.date.getFullYear() === Number(year)) && (month === "All" || r.date.getMonth() === Number(month)));
  const monthMorning = monthRows.reduce((n, r) => n + r.morningPlates, 0);
  const monthEvening = monthRows.reduce((n, r) => n + r.eveningPlates, 0);
  const yearRows = days.filter((r) => year === "All" || r.date.getFullYear() === Number(year));
  const yearMorning = yearRows.reduce((n, r) => n + r.morningPlates, 0);
  const yearEvening = yearRows.reduce((n, r) => n + r.eveningPlates, 0);
  const columns = [
    { key: "serial", header: "S.No", sort: false, render: (_, r, i) => i + 1 },
    {
      key: "date",
      header: "Date",
      sortValue: (r) => r.key,
      render: (_, r) => dateText(r.key),
    },
    {
      key: "morning",
      header: "No. of Plates Morning",
      sortValue: (r) => r.morningPlates,
      render: (_, r) => r.morningPlates,
    },
    {
      key: "evening",
      header: "No. of Plates Evening",
      sortValue: (r) => r.eveningPlates,
      render: (_, r) => r.eveningPlates,
    },
    {
      key: "total",
      header: "Total Plates",
      sortValue: (r) => r.total,
      render: (_, r) => <strong>{r.total}</strong>,
    },
  ];
  const people = [
    ...(selectedDay?.morning || []).map((x) => ({ ...x, session: "Morning" })),
    ...(selectedDay?.evening || []).map((x) => ({ ...x, session: "Evening" })),
  ];
  return (
    <PageContainer className="annadana-page">
      <PageHeader
        title="Annadhana"
        subtitle="Daily meal plate estimates based on Darshana visits and registered staying devotees."
      />
      <div
        className="annadana-summary-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 245px), 1fr))",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        {[
          {
            context: "Today",
            title: "Day Wise",
            morning: today?.morningPlates || 0,
            evening: today?.eveningPlates || 0,
            total: today?.total || 0,
          },
          {
            context: "Current month",
            title: "Month Wise",
            morning: days.filter((r) => r.date.getFullYear() === now.getFullYear() && r.date.getMonth() === now.getMonth()).reduce((n, r) => n + r.morningPlates, 0),
            evening: days.filter((r) => r.date.getFullYear() === now.getFullYear() && r.date.getMonth() === now.getMonth()).reduce((n, r) => n + r.eveningPlates, 0),
            total: days.filter((r) => r.date.getFullYear() === now.getFullYear() && r.date.getMonth() === now.getMonth()).reduce((n, r) => n + r.total, 0),
          },
          {
            context: "Current year",
            title: "Year Wise",
            morning: days.filter((r) => r.date.getFullYear() === now.getFullYear()).reduce((n, r) => n + r.morningPlates, 0),
            evening: days.filter((r) => r.date.getFullYear() === now.getFullYear()).reduce((n, r) => n + r.eveningPlates, 0),
            total: days.filter((r) => r.date.getFullYear() === now.getFullYear()).reduce((n, r) => n + r.total, 0),
          },
          {
            context: "All records · Last 365 days",
            title: "Overall",
            morning: days.reduce((n, r) => n + r.morningPlates, 0),
            evening: days.reduce((n, r) => n + r.eveningPlates, 0),
            total: grand,
          },
        ].map((card) => (
          <section
            className="annadana-summary-card"
            key={card.title}
            style={{
              background: "var(--card-bg, #252526)",
              color: "var(--text-color, #f5f7fa)",
              border: "1px solid var(--border-color, #54525229)",
              borderRadius: "16px",
              padding: "20px",
              minWidth: 0,
              boxShadow: "0 4px 14px rgba(0,0,0,.12)",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", marginBottom: "18px" }}>
              <div>
                <div style={{ color: "var(--muted-color, #aeb8c4)", fontSize: "14px", marginBottom: "4px" }}>{card.context}</div>
                <h3 style={{ fontSize: "20px", fontWeight: 700, margin: 0 }}>{card.title}</h3>
              </div>
              <strong style={{ color: "#e8c34a", fontSize: "30px", lineHeight: 1.1 }}>{card.total.toLocaleString("en-IN")}</strong>
            </div>
            <div style={{ display: "grid", gap: "9px" }}>
              {[
                ["Morning Plates", card.morning],
                ["Evening Plates", card.evening],
                ["Total Plates", card.total],
              ].map(([label, count]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "11px 13px", borderRadius: "10px", background: "var(--surface-muted, #78767612)" }}>
                  <span style={{ color: "var(--muted-color, #c1c9d2)", fontSize: "14px" }}>{label}</span>
                  <strong style={{ fontSize: "16px" }}>{Number(count).toLocaleString("en-IN")}</strong>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <Accordion
        items={[
          {
            key: "annadana-period",
            title: "Annadhana Year & Month",
            content: (
              <div className="devotee-period-filter">
                <Select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  options={["All", ...new Set([
                      String(now.getFullYear()),
                      ...days.map((row) =>
                        String(new Date(`${row.key}T00:00:00`).getFullYear())
                      ),
                    ]),
                  ].sort((a, b) => a === "All" ? -1 : b === "All" ? 1 : Number(b) - Number(a))}
                />
                <div className="devotee-month-tabs">
                  <button type="button" className={month === "All" ? "is-active" : ""} onClick={() => setMonth("All")}><span>All</span></button>
                  {Array.from({ length: 12 }, (_, i) => ({
                    i,
                    label: new Date(2020, i, 1).toLocaleString("en-IN", {
                      month: "short",
                    }),
                    count: days
                      .filter(
                        (row) =>
                          (year === "All" || new Date(`${row.key}T00:00:00`).getFullYear() === Number(year)) &&
                          new Date(`${row.key}T00:00:00`).getMonth() === i
                      )
                      .reduce((n, row) => n + row.total, 0),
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
      <div className="annadana-filterbar">
        <Input
          type="date"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          min="2026-01-01"
          max={keyOf(new Date())}
        />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search date..."
        />
        <Button
          variant="secondary"
          className={`admin-reset-button ${
            filter ||
            search ||
            year !== "All" || month !== "All"
              ? "is-filtered"
              : ""
          }`}
          onClick={() => {
            setFilter("");
            setSearch("");
            setYear("All");
            setMonth("All");
          }}
        >
          Reset
        </Button>
      </div>
      <div className="devotees-result-count">{filtered.length} day(s)</div>
      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        rowKey="key"
        onRowClick={setSelectedDay}
        sortable={false}
        pageSize={10}
        emptyTitle="No Annadhana data"
        emptyDescription="No daily records match your filters."
      />
      <Modal
        open={Boolean(selectedDay)}
        onClose={() => setSelectedDay(null)}
        title={`Annadhana Devotees · ${
          selectedDay ? dateText(selectedDay.key) : ""
        }`}
        size="lg"
        className="admin-modal-white"
      >
        <div className="annadana-person-list">
          {people.map((item, index) => {
            const records = item.session === "Morning"
              ? Object.values(item.person.darshanas || {}).filter((r) => keyOf(new Date(r.createdAtMs || 0)) === selectedDay.key)
              : Object.values(item.person.stays || {}).filter((r) => r.from <= selectedDay.key && r.to >= selectedDay.key);
            return (
              <section className="annadana-person-detail-card" key={`${item.person.id}-${item.session}-${index}`}>
                <header><strong>{item.person.devoteeId} · {devoteeName(item.person)}</strong><span>{item.session} · {item.count} person(s)</span></header>
                {records.map((record, recordIndex) => (
                  <section className="devotee-record-people" key={record.id || recordIndex}>
                    <div className="devotee-record-people__heading">
                      <strong>{item.session} Details</strong>
                      <span>Date: {dateText(selectedDay.key)}</span>
                      <span>Total Persons: {record.persons || 1}</span>
                    </div>
                    <div className="devotee-record-people__list">
                      {[{ name: devoteeName(item.person), gender: item.person.gender, dob: item.person.dob, relation: "Self" }, ...(record.members || [])].map((person, personIndex) => {
                        const dob = person.dob || "";
                        let age = "";
                        if (dob) { const birth = new Date(`${dob}T00:00:00`); const today = new Date(); age = today.getFullYear() - birth.getFullYear() - ((today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) ? 1 : 0); }
                        return <div className="devotee-record-people__row" key={personIndex}><strong>{person.name || `Person ${personIndex + 1}`}</strong><span>{person.gender || "—"}</span><span>{age !== "" ? `${age} yrs` : "—"}</span><span>{person.relation || "—"}</span></div>;
                      })}
                    </div>
                  </section>
                ))}
              </section>
            );
          })}
        </div>
        {!people.length && (
          <p className="text-muted">No devotee IDs recorded for this day.</p>
        )}
      </Modal>

    </PageContainer>
  );
}
