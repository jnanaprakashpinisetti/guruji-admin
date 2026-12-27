import React, { useMemo } from "react";
import { Avatar, DataTable } from "../../../components/componentRegistry";
import { devoteeName, getVisitCount } from "../../../services/devotees/devoteeService";
import { formatDate, formatDateTime } from "../../../utils/dateFormat";
export default function DevoteeTable({ devotees, loading, onRowClick }) {
  const columns = useMemo(
    () => [
      {
        key: "photoUrl",
        header: "Photo",
        sort: false,
        render: (value, row) => (
          <Avatar src={value || undefined} name={devoteeName(row)} size={42} />
        ),
      },
      {
        key: "devoteeId",
        header: "ID No",
        render: (value, row) => (
          <>
            <strong className="devotee-id">{value}</strong>
            <small className="d-block text-muted">
              Added by: {row.createdBy?.name || "—"}
            </small>
          </>
        ),
      },
      
      {
        key: "name",
        header: "Name",
        sortValue: (row) => devoteeName(row),
        render: (_, row) => <><strong>{devoteeName(row) || "—"}</strong><small className="d-block text-muted">{formatDateTime(row.createdAtMs)}</small></>,
      },
      { key: "gender", header: "Gender" },
      { key: "dob", header: "DOB", render: (value) => formatDate(value) },
      { key: "state", header: "State" },
      { key: "city", header: "City" },
      {
        key: "cell",
        header: "Cell",
        sort: false,
        render: (value, row) => (
          <div className="devotee-contact">
            <a
              href={`tel:${value}`}
              title="Call"
              aria-label="Call devotee"
              onClick={(e) => e.stopPropagation()}
            >
              <i className="bi bi-telephone-fill" />
            </a>
            {row.whatsapp && (
              <a
                href={`https://wa.me/91${row.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                title="WhatsApp"
                aria-label="WhatsApp devotee"
                onClick={(e) => e.stopPropagation()}
              >
                <i className="bi bi-whatsapp" />
              </a>
            )}
          </div>
        ),
      },
      {
        key: "visits",
        header: "Visits",
        sortValue: (row) => getVisitCount(row),
        render: (_, row) => getVisitCount(row),
      },
    ],
    []
  );
  return (
    <DataTable
      columns={columns}
      data={devotees}
      loading={loading}
      onRowClick={onRowClick}
      rowKey="id"
      pageSize={10}
      sortable={false}
      emptyTitle="No devotees found"
      emptyDescription="Add a devotee using their mobile number to get started."
    />
  );
}
