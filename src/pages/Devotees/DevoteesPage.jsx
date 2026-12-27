import React, { useEffect, useMemo, useState } from "react";
import {
  Accordion,
  Button,
  FormField,
  Input,
  Modal,
  PageContainer,
  PageHeader,
  Select,
  Toast,
  SuccessModal,
} from "../../components/componentRegistry";
import { useAuth } from "../../hooks/useAuth";
import { usePermissions } from "../../hooks/usePermissions";
import AccessDenied from "../../authorization/AccessDenied/AccessDenied";
import {
  findDevoteeByMobile,
  getVisitCount,
  saveDevotee,
  subscribeToDevotees,
} from "../../services/devotees/devoteeService";
import DevoteeForm from "./components/DevoteeForm";
import DevoteeTable from "./components/DevoteeTable";
import DevoteeInfoModal from "./components/DevoteeInfoModal";
import { INDIA_STATES, getDistrictsByState } from "../../data/locations";
import { exportDevoteesExcel } from "../../services/devotees/devoteeExport";

export default function DevoteesPage() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobile, setMobile] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    state: "",
    district: "",
    city: "",
    gender: "",
  });
  const currentDate = new Date();
  const [year, setYear] = useState(String(currentDate.getFullYear()));
  const [month, setMonth] = useState(currentDate.getMonth());
  const [successOpen, setSuccessOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [toast, setToast] = useState({
    open: false,
    title: "",
    message: "",
    variant: "success",
  });
  const [exportOpen, setExportOpen] = useState(false);
  const [exportRange, setExportRange] = useState({
    from: "",
    to: "",
    state: "",
    district: "",
    city: "",
  });
  useEffect(
    () =>
      subscribeToDevotees(
        (data) => {
          setRows(data);
          setLoading(false);
          setError("");
        },
        (e) => {
          setError(e.message || "Unable to load devotees.");
          setLoading(false);
        }
      ),
    []
  );
  useEffect(() => {
    if (selected) {
      const fresh = rows.find((r) => r.id === selected.id);
      if (fresh) setSelected(fresh);
    }
  }, [rows, selected]);
  const filtered = useMemo(
    () =>
      rows.filter((r) => {
        const q = search.trim().toLowerCase();
        if (
          q &&
          !`${r.firstName || ""} ${r.lastName || ""}`
            .toLowerCase()
            .includes(q) &&
          !String(r.cell || "").includes(q)
        )
          return false;
        return (
          (!filters.state || r.state === filters.state) &&
          (!filters.district || r.district === filters.district) &&
          (!filters.city ||
            String(r.city || "")
              .toLowerCase()
              .includes(filters.city.toLowerCase())) &&
          (!filters.gender || r.gender === filters.gender) &&
          new Date(r.createdAtMs || 0).getFullYear() === Number(year) &&
          new Date(r.createdAtMs || 0).getMonth() === month
        );
      }),
    [rows, search, filters, year, month]
  );
  const openAdd = async () => {
    setError("");
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError("Enter a valid 10-digit mobile number first.");
      return;
    }
    try {
      const found = await findDevoteeByMobile(mobile);
      if (found) setSelected(found);
      else {
        setEditing({ cell: mobile });
        setFormOpen(true);
      }
    } catch (e) {
      setError(e.message);
    }
  };
  const save = async (values) => {
    setSubmitting(true);
    try {
      const saved = await saveDevotee(values, user, editing?.id || null);
      setFormOpen(false);
      setEditing(null);
      setMobile("");
      setSuccessMessage(
        `${saved.devoteeId} · ${saved.firstName} ${
          saved.lastName || ""
        } has been saved successfully.`
      );
      setSuccessOpen(true);
    } catch (e) {
      setError(e.message);
      throw e;
    } finally {
      setSubmitting(false);
    }
  };
  if (!can("devotees-list.view")) return <AccessDenied />;
  return (
    <PageContainer className="devotees-page">
      <PageHeader
        title="Devotees"
        subtitle="Maintain devotee profiles, donations and Darshana visits."
        actions={
          can("devotees-list.export") ? (
            <Button variant="secondary" onClick={() => setExportOpen(true)}>
              <i className="bi bi-file-earmark-excel me-2" />
              Export Excel
            </Button>
          ) : null
        }
      />
      <div className="devotees-addbar">
        <Input
          aria-label="10-digit mobile number"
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
          onClick={openAdd}
          disabled={!can("devotees-list.create")}
        >
          <i className="bi bi-plus-lg me-2" />
          Add Devotee
        </Button>
      </div>
      {error && <div className="devotee-inline-error">{error}</div>}
      <Accordion
        defaultOpen={["devotee-filters"]}
        items={[
          {
            key: "devotee-filters",
            title: "Search & Filters",
            content: (
              <div className="devotees-filter-panel">
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name or mobile number..."
                />
                <Select
                  value={filters.state}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      state: e.target.value,
                      district: "",
                    })
                  }
                  placeholder="All States"
                  options={INDIA_STATES}
                  searchable
                />
                <Select
                  value={filters.district}
                  onChange={(e) =>
                    setFilters({ ...filters, district: e.target.value })
                  }
                  placeholder="All Districts"
                  options={getDistrictsByState(filters.state)}
                  searchable
                />
                <Input
                  value={filters.city}
                  onChange={(e) =>
                    setFilters({ ...filters, city: e.target.value })
                  }
                  placeholder="City / Place"
                />
                <Select
                  value={filters.gender}
                  onChange={(e) =>
                    setFilters({ ...filters, gender: e.target.value })
                  }
                  placeholder="All Genders"
                  options={["Male", "Female", "Other"]}
                />
                <Button
                  variant="secondary"
                  className={`admin-reset-button ${
                    search ||
                    Object.values(filters).some(Boolean) ||
                    year !== String(currentDate.getFullYear()) ||
                    month !== currentDate.getMonth()
                      ? "is-filtered"
                      : ""
                  }`}
                  onClick={() => {
                    setSearch("");
                    setYear(String(currentDate.getFullYear()));
                    setMonth(currentDate.getMonth());
                    setFilters({
                      state: "",
                      district: "",
                      city: "",
                      gender: "",
                    });
                  }}
                >
                  Reset
                </Button>
              </div>
            ),
          },
        ]}
      />
      <Accordion
        items={[
          {
            key: "devotee-registration-period",
            title: "Registration Year & Month",
            content: (
              <div className="devotee-period-filter">
                <Select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  options={[
                    ...new Set([
                      String(currentDate.getFullYear()),
                      ...rows.map((row) =>
                        String(new Date(row.createdAtMs || 0).getFullYear())
                      ),
                    ]),
                  ].sort((a, b) => Number(b) - Number(a))}
                />
                <div className="devotee-month-tabs">
                  {Array.from({ length: 12 }, (_, index) => ({
                    index,
                    label: new Date(2020, index, 1).toLocaleString("en-IN", {
                      month: "short",
                    }),
                    count: rows.filter(
                      (row) =>
                        new Date(row.createdAtMs || 0).getFullYear() ===
                          Number(year) &&
                        new Date(row.createdAtMs || 0).getMonth() === index
                    ).length,
                  })).map((item) => (
                    <button
                      type="button"
                      key={item.index}
                      className={month === item.index ? "is-active" : ""}
                      onClick={() => setMonth(item.index)}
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
      <div className="devotees-result-count">{filtered.length} devotee(s)</div>
      <DevoteeTable
        devotees={filtered}
        loading={loading}
        onRowClick={setSelected}
      />
      <Modal
        open={formOpen}
        onClose={() => !submitting && setFormOpen(false)}
        title={editing?.id ? "Edit Devotee" : "Add Devotee"}
        size="lg"
        className="admin-modal-white"
      >
        <DevoteeForm
          initial={editing || {}}
          onSubmit={save}
          onCancel={() => setFormOpen(false)}
          submitting={submitting}
        />
      </Modal>
      <DevoteeInfoModal
        allowProfileEdit
        devotee={selected}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        onChanged={() => {}}
        onEdit={(person) => {
          setEditing(person);
          setFormOpen(true);
          setSelected(null);
        }}
      />
      <Modal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        title="Export devotees"
        size="md"
        className="admin-modal-white"
      >
        <div className="devotee-form__grid">
          <FormField label="From date">
            <Input
              type="date"
              min={new Date(
                new Date().setFullYear(new Date().getFullYear() - 10)
              )
                .toISOString()
                .slice(0, 10)}
              max={new Date().toISOString().slice(0, 10)}
              value={exportRange.from}
              onChange={(e) =>
                setExportRange({ ...exportRange, from: e.target.value })
              }
            />
          </FormField>

          <FormField label="To date">
            <Input
              type="date"
              min={
                exportRange.from ||
                new Date(new Date().setFullYear(new Date().getFullYear() - 10))
                  .toISOString()
                  .slice(0, 10)
              }
              max={new Date().toISOString().slice(0, 10)}
              value={exportRange.to}
              onChange={(e) =>
                setExportRange({ ...exportRange, to: e.target.value })
              }
            />
          </FormField>

          <FormField label="State">
            <Select
              value={exportRange.state}
              onChange={(e) =>
                setExportRange({
                  ...exportRange,
                  state: e.target.value,
                  district: "",
                })
              }
              placeholder="All States"
              options={INDIA_STATES}
              searchable
            />
          </FormField>

          <FormField label="District">
            <Select
              value={exportRange.district}
              onChange={(e) =>
                setExportRange({ ...exportRange, district: e.target.value })
              }
              placeholder="All Districts"
              options={getDistrictsByState(exportRange.state)}
              searchable
            />
          </FormField>

          <FormField label="City">
            <Input
              value={exportRange.city}
              onChange={(e) =>
                setExportRange({ ...exportRange, city: e.target.value })
              }
              placeholder="Any city"
            />
          </FormField>
        </div>

        <div className="d-flex justify-content-end gap-2 mt-4">
          <Button variant="secondary" onClick={() => setExportOpen(false)}>
            Cancel
          </Button>

          <Button
            onClick={() => {
              const data = filtered.filter((r) => {
                const recordDate = new Date(r.createdAtMs || 0)
                  .toISOString()
                  .slice(0, 10);

                return (
                  (!exportRange.from || recordDate >= exportRange.from) &&
                  (!exportRange.to || recordDate <= exportRange.to) &&
                  (!exportRange.state || r.state === exportRange.state) &&
                  (!exportRange.district ||
                    r.district === exportRange.district) &&
                  (!exportRange.city ||
                    String(r.city || "")
                      .toLowerCase()
                      .includes(exportRange.city.toLowerCase()))
                );
              });

              exportDevoteesExcel(data);
              setExportOpen(false);
            }}
          >
            Download Excel
          </Button>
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
