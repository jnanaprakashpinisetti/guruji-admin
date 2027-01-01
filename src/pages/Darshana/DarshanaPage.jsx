import React, { useEffect, useMemo, useState } from "react";
import {
  Accordion,
  Avatar,
  Button,
  DataTable,
  Input,
  PageContainer,
  PageHeader,
  Select,
  Tabs,
} from "../../components/componentRegistry";
import { usePermissions } from "../../hooks/usePermissions";
import AccessDenied from "../../authorization/AccessDenied/AccessDenied";
import {
  subscribeToDevotees,
  devoteeName,
} from "../../services/devotees/devoteeService";
import DevoteeInfoModal from "../Devotees/components/DevoteeInfoModal";
import DarshanaStats from "./components/DarshanaStats";
import { formatDateTime, formatDate } from "../../utils/dateFormat";
import { INDIA_STATES, getDistrictsByState } from "../../data/locations";

const TYPES = [
  "Sarva Darshana",
  "Special Darshana",
  "VIP Darshana",
  "Mouna Darshana",
  "Lucky Draw",
];
const shortType = {
  "Sarva Darshana": "Sarva",
  "Special Darshana": "Special",
  "VIP Darshana": "VIP",
  "Mouna Darshana": "Mouna",
  "Lucky Draw": "Lucky Draw",
};
export default function DarshanaPage() {
  const { can } = usePermissions();
  const [devotees, setDevotees] = useState([]),
    [loading, setLoading] = useState(true),
    [selected, setSelected] = useState(null);
  const [tab, setTab] = useState("Sarva Darshana"),
    [search, setSearch] = useState("");
  const now = new Date();
  const [year, setYear] = useState(String(now.getFullYear()));
  const [month, setMonth] = useState(now.getMonth());
  const [filters, setFilters] = useState({
    state: "",
    district: "",
    city: "",
    gender: "",
  });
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
  const records = useMemo(
    () =>
      devotees.flatMap((person) =>
        Object.values(person.darshanas || {}).map((visit) => ({
          rowId: `${person.id}-${visit.id}`,
          person,
          visit,
          createdAtMs: Number(visit.createdAtMs || 0),
        }))
      ),
    [devotees]
  );
  const todayCounts = useMemo(
    () =>
      TYPES.map((type) => ({
        type,
        count: records
          .filter(
            (r) =>
              r.visit.darshanaType === type &&
              new Date(r.createdAtMs).toDateString() ===
                new Date().toDateString()
          )
          .reduce((n, r) => n + Number(r.visit.persons || 1), 0),
      })),
    [records]
  );
  const totalCounts = useMemo(
    () => TYPES.map((type) => ({ type, count: records.filter((r) => r.visit.darshanaType === type).reduce((n, r) => n + Number(r.visit.persons || 1), 0) })),
    [records]
  );
  const periodTotal = (predicate) => records.filter(predicate).reduce((n, r) => n + Number(r.visit.persons || 1), 0);
  const dayTotal = periodTotal((r) => new Date(r.createdAtMs).toDateString() === now.toDateString());
  const monthTotal = periodTotal((r) => new Date(r.createdAtMs).getFullYear() === now.getFullYear() && new Date(r.createdAtMs).getMonth() === now.getMonth());
  const yearTotal = periodTotal((r) => new Date(r.createdAtMs).getFullYear() === now.getFullYear());
  const filtered = records.filter((r) => {
    const date = new Date(r.createdAtMs),
      q = search.trim().toLowerCase();
    return (
      r.visit.darshanaType === tab &&
      date.getFullYear() === Number(year) &&
      date.getMonth() === month &&
      (!q ||
        devoteeName(r.person).toLowerCase().includes(q) ||
        String(r.person.cell || "").includes(q)) &&
      (!filters.state || r.person.state === filters.state) &&
      (!filters.district || r.person.district === filters.district) &&
      (!filters.city ||
        String(r.person.city || "")
          .toLowerCase()
          .includes(filters.city.toLowerCase())) &&
      (!filters.gender || r.person.gender === filters.gender)
    );
  });
  const columns = [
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
      key: "devoteeId",
      header: "ID No",
      render: (_, r) => (
        <>
          <strong className="devotee-id">{r.person.devoteeId}</strong>
          <small className="d-block text-muted">{r.visit.createdBy?.name || "—"}</small>
        </>
      ),
    },
    
    {
      key: "devoteeName",
      header: "Name",
      render: (_, r) => (
        <>
          <strong>{devoteeName(r.person)}</strong>
          <small className="d-block text-muted">{formatDateTime(r.createdAtMs)}</small>
        </>
      ),
    },
    {
      key: "gender",
      header: "Gender",
      render: (_, r) => r.person.gender || "—",
    },
    { key: "dob", header: "DOB", render: (_, r) => formatDate(r.person.dob) },
    { key: "state", header: "State", render: (_, r) => r.person.state || "—" },
    { key: "city", header: "City", render: (_, r) => r.person.city || "—" },
    {
      key: "persons",
      header: "Persons",
      render: (_, r) => r.visit.persons || 1,
    },
    {
      key: "cell",
      header: "Cell",
      sort: false,
      render: (_, r) => (
        <div className="devotee-contact">
          {r.person.cell && (
            <a
              href={`tel:${r.person.cell}`}
              onClick={(e) => e.stopPropagation()}
              aria-label="Call devotee"
            >
              <i className="bi bi-telephone-fill" />
            </a>
          )}
          {r.person.whatsapp && (
            <a
              href={`https://wa.me/91${r.person.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label="WhatsApp devotee"
            >
              <i className="bi bi-whatsapp" />
            </a>
          )}
        </div>
      ),
    },
  ];
  if (!can("darshana.view")) return <AccessDenied />;
  return (
    <PageContainer className="devotees-page darshana-page">
      <PageHeader
        title="Darshana"
        subtitle="All Darshana visits are read from the Visits collection inside each devotee profile."
      />
      <div className="row g-3 mb-3">
        {[{label:"Today",value:dayTotal,icon:"bi-calendar-day"},{label:"This Month",value:monthTotal,icon:"bi-calendar-month"},{label:"This Year",value:yearTotal,icon:"bi-calendar2-check"},{label:"Overall",value:totalCounts.reduce((n,x)=>n+x.count,0),icon:"bi-graph-up"}].map(card=><div className="col-6 col-xl-3" key={card.label}><div className="card h-100 border-0 shadow-sm p-3"><div className="d-flex align-items-center justify-content-between"><span className="text-muted">{card.label}</span><i className={`bi ${card.icon} fs-4 text-primary`} /></div><strong className="fs-3">{card.value.toLocaleString("en-IN")}</strong></div></div>)}
      </div>
      <DarshanaStats todayCounts={todayCounts} totalCounts={totalCounts} />
      <Accordion
        items={[
          {
            key: "darshana-period",
            title: "Darshana Year & Month",
            content: (
              <div className="devotee-period-filter">
                <Select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  options={[
                    ...new Set([
                      String(now.getFullYear()),
                      ...records.map((r) =>
                        String(new Date(r.createdAtMs).getFullYear())
                      ),
                    ]),
                  ].sort((a, b) => Number(b) - Number(a))}
                />
                <div className="devotee-month-tabs">
                  {Array.from({ length: 12 }, (_, i) => ({
                    i,
                    label: new Date(2020, i, 1).toLocaleString("en-IN", {
                      month: "short",
                    }),
                    count: records.filter(
                      (r) =>
                        new Date(r.createdAtMs).getFullYear() ===
                          Number(year) &&
                        new Date(r.createdAtMs).getMonth() === i &&
                        r.visit.darshanaType === tab
                    ).length,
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
      <Tabs
        tabs={TYPES.map((type) => ({ key: type, label: type }))}
        activeKey={tab}
        onChange={setTab}
      />
      <div className="devotees-filter-panel">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search devotee or mobile..."
        />
        <Select
          searchable
          value={filters.state}
          onChange={(e) =>
            setFilters({ ...filters, state: e.target.value, district: "" })
          }
          placeholder="All States"
          options={INDIA_STATES}
        />
        <Select
          searchable
          value={filters.district}
          onChange={(e) => setFilters({ ...filters, district: e.target.value })}
          placeholder="All Districts"
          options={getDistrictsByState(filters.state)}
        />
        <Input
          value={filters.city}
          onChange={(e) => setFilters({ ...filters, city: e.target.value })}
          placeholder="City"
        />
        <Select
          value={filters.gender}
          onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
          placeholder="All Genders"
          options={["Male", "Female", "Other"]}
        />
        <Button
          variant="secondary"
          className={`admin-reset-button ${
            search ||
            Object.values(filters).some(Boolean) ||
            year !== String(now.getFullYear()) ||
            month !== now.getMonth() ||
            tab !== "Sarva Darshana"
              ? "is-filtered"
              : ""
          }`}
          onClick={() => {
            setSearch("");
            setYear(String(now.getFullYear()));
            setMonth(now.getMonth());
            setTab("Sarva Darshana");
            setFilters({ state: "", district: "", city: "", gender: "" });
          }}
        >
          Reset
        </Button>
      </div>
      <div className="devotees-result-count">
        {filtered.length} {tab} record(s)
      </div>
      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        rowKey="rowId"
        onRowClick={(row) => setSelected(row.person)}
        sortable={false}
        pageSize={10}
        emptyTitle={`No ${tab} records`}
        emptyDescription="Darshana records will appear after they are added to devotee profiles."
      />
      <DevoteeInfoModal
        devotee={selected}
        open={Boolean(selected)}
        initialTab="darshana"
        hideDonations
        onClose={() => setSelected(null)}
      />
    </PageContainer>
  );
}
