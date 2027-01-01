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
} from "../../components/componentRegistry";
import { usePermissions } from "../../hooks/usePermissions";
import AccessDenied from "../../authorization/AccessDenied/AccessDenied";
import {
  subscribeToDevotees,
  devoteeName,
} from "../../services/devotees/devoteeService";
import { INDIA_STATES, getDistrictsByState } from "../../data/locations";
import DevoteeInfoModal from "../Devotees/components/DevoteeInfoModal";
import { formatDateTime } from "../../utils/dateFormat";

export default function VolunteersPage() {
  const { can } = usePermissions();
  const [rows, setRows] = useState([]),
    [loading, setLoading] = useState(true),
    [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    state: "",
    district: "",
    city: "",
    gender: "",
    profession: "",
    availability: "",
  });
  const now = new Date();
  const [year, setYear] = useState("All");
  const [month, setMonth] = useState("All");
  useEffect(
    () =>
      subscribeToDevotees(
        (data) => {
          setRows(
            data.filter(
              (person) =>
                person.volunteer?.status !== "inactive" && person.volunteer
            )
          );
          setLoading(false);
        },
        () => setLoading(false)
      ),
    []
  );
  const filtered = useMemo(
    () =>
      rows.filter((person) => {
        const q = search.trim().toLowerCase();
        if (
          q &&
          !devoteeName(person).toLowerCase().includes(q) &&
          !String(person.cell || "").includes(q)
        )
          return false;
        return (
          (!filters.state || person.state === filters.state) &&
          (!filters.district || person.district === filters.district) &&
          (!filters.city ||
            String(person.city || "")
              .toLowerCase()
              .includes(filters.city.toLowerCase())) &&
          (!filters.gender || person.gender === filters.gender) &&
          (!filters.profession ||
            person.volunteer?.profession === filters.profession) &&
          (!filters.availability ||
            person.volunteer?.availability === filters.availability) &&
          (year === "All" || new Date(person.createdAtMs || 0).getFullYear() === Number(year)) &&
          (month === "All" || new Date(person.createdAtMs || 0).getMonth() === Number(month))
        );
      }),
    [rows, search, filters, year, month]
  );
  const columns = [
    {
      key: "photoUrl",
      header: "Photo",
      sort: false,
      render: (v, row) => <Avatar src={v} name={devoteeName(row)} size={40} />,
    },
    {
      key: "devoteeId",
      header: "ID No",
      render: (v) => <strong className="devotee-id">{v}</strong>,
    },
    
    {
      key: "name",
      header: "Name",
      render: (_, row) => (
        <>
          <strong>{devoteeName(row)}</strong>
          <small className="d-block text-muted">
            {formatDateTime(row.createdAtMs)}
          </small>
        </>
      ),
    },
    { key: "gender", header: "Gender" },
    { key: "state", header: "State" },
    { key: "city", header: "City" },
    {
      key: "profession",
      header: "Profession",
      render: (_, row) =>
        row.volunteer?.profession === "Others"
          ? row.volunteer?.otherProfession || "Others"
          : row.volunteer?.profession || "—",
    },
    {
      key: "availability",
      header: "Availability",
      render: (_, row) => row.volunteer?.availability || "—",
    },
    {
      key: "cell",
      header: "Cell",
      sort: false,
      render: (v, row) => (
        <div className="devotee-contact">
          <a
            href={`tel:${v}`}
            aria-label="Call volunteer"
            onClick={(e) => e.stopPropagation()}
          >
            <i className="bi bi-telephone-fill" />
          </a>
          {row.whatsapp && (
            <a
              href={`https://wa.me/91${row.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp volunteer"
              onClick={(e) => e.stopPropagation()}
            >
              <i className="bi bi-whatsapp" />
            </a>
          )}
        </div>
      ),
    },
  ];
  if (!can("volunteers-list.view")) return <AccessDenied />;
  return (
    <PageContainer className="devotees-page">
      <PageHeader
        title="Volunteers"
        subtitle="Volunteer records are maintained within each devotee profile."
      />
      <Accordion
        items={[
          {
            key: "volunteer-period",
            title: "Registration Year & Month",
            content: (
              <div className="devotee-period-filter">
                <Select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  options={["All", ...new Set([
                      String(now.getFullYear()),
                      ...rows.map((r) =>
                        String(new Date(r.createdAtMs || 0).getFullYear())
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
                    count: rows.filter(
                      (r) =>
                        (year === "All" || new Date(r.createdAtMs || 0).getFullYear() === Number(year)) &&
                        new Date(r.createdAtMs || 0).getMonth() === i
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
      <div className="devotees-filter-panel">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or mobile..."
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
          placeholder="City / Place"
        />
        <Select
          value={filters.gender}
          onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
          placeholder="All Genders"
          options={["Male", "Female", "Other"]}
        />
        <Select
          searchable
          value={filters.profession}
          onChange={(e) =>
            setFilters({ ...filters, profession: e.target.value })
          }
          placeholder="All Professions"
          options={[
            ...new Set(
              rows.map((r) => r.volunteer?.profession).filter(Boolean)
            ),
          ]}
        />
        <Select
          value={filters.availability}
          onChange={(e) =>
            setFilters({ ...filters, availability: e.target.value })
          }
          placeholder="All Availability"
          options={["Any time", "Weekends", "Holidays", "Evenings"]}
        />
        <Button
          variant="secondary"
          className={`admin-reset-button ${
            search ||
            Object.values(filters).some(Boolean) ||
            year !== "All" || month !== "All"
              ? "is-filtered"
              : ""
          }`}
          onClick={() => {
            setSearch("");
            setFilters({
              state: "",
              district: "",
              city: "",
              gender: "",
              profession: "",
              availability: "",
            });
            setYear("All");
            setMonth("All");
          }}
        >
          Reset
        </Button>
      </div>
      <div className="devotees-result-count">
        {filtered.length} volunteer(s)
      </div>
      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        rowKey="id"
        onRowClick={setSelected}
        sortable={false}
        pageSize={10}
        emptyTitle="No volunteers found"
        emptyDescription="Mark a devotee as a volunteer from their profile."
      />
      <DevoteeInfoModal
        devotee={selected}
        open={Boolean(selected)}
        initialTab="volunteer"
        hideDonations
        onClose={() => setSelected(null)}
      />
    </PageContainer>
  );
}
