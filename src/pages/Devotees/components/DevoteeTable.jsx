import React, { useMemo } from "react";
import { Avatar, DataTable } from "../../../components/componentRegistry";
import {
  devoteeName,
  getVisitCount,
} from "../../../services/devotees/devoteeService";
export default function DevoteeTable({ devotees, loading, onRowClick }) {
  const columns = useMemo(
    () => [
      {
        key: "devoteeId",
        header: "ID No",
        render: (value, row) => (
          <>
            <strong className="devotee-id">{value}</strong>
            <small className="d-block text-muted">
              By: {row.createdBy?.name || "—"}
            </small>
          </>
        ),
      },
      {
        key: "photoUrl",
        header: "Photo",
        sort: false,
        render: (value, row) => (
          <Avatar src={value || undefined} name={devoteeName(row)} size={42} />
        ),
      },
      {
        key: "name",
        header: "Name",
        sortValue: (row) => devoteeName(row),
        render: (_, row) => <strong>{devoteeName(row) || "—"}</strong>,
      },
      { key: "gender", header: "Gender" },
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
      emptyTitle="No devotees found"
      emptyDescription="Add a devotee using their mobile number to get started."
    />
  );
}
