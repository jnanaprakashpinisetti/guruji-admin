import React, { useMemo } from "react";
import { Avatar, DataTable } from "../../../components/componentRegistry";
import { devoteeName } from "../../../services/devotees/devoteeService";
const types = { "One Time": "primary", Monthly: "success", Yearly: "warning" };
export default function DonationRecordsTable({ records, loading, onRowClick }) {
  const columns = useMemo(
    () => [
      {
        key: "createdAtMs",
        header: "Date",
        sortValue: (r) => r.createdAtMs,
        render: (v, r) => (
          <>
            {new Date(v || 0).toLocaleDateString("en-IN")}
            <small className="d-block text-muted">
              By - {r.donation.createdBy?.name || "—"}
            </small>
          </>
        ),
      },
      {
        key: "devoteeId",
        header: "ID No",
        render: (v, r) => <strong className="devotee-id">{v}</strong>,
      },
      {
        key: "photoUrl",
        header: "Photo",
        sort: false,
        render: (v, r) => (
          <Avatar src={v} name={devoteeName(r.devotee)} size={42} />
        ),
      },
      {
        key: "name",
        header: "Name",
        sortValue: (r) => devoteeName(r.devotee),
        render: (_, r) => <strong>{devoteeName(r.devotee)}</strong>,
      },
      {
        key: "gender",
        header: "Gender",
        render: (_, r) => r.devotee.gender || "—",
      },
      {
        key: "state",
        header: "State",
        render: (_, r) => r.devotee.state || "—",
      },
      { key: "city", header: "City", render: (_, r) => r.devotee.city || "—" },
      {
        key: "amount",
        header: "Amount",
        sortValue: (r) => r.donation.amount,
        render: (_, r) => (
          <strong>
            ₹{Number(r.donation.amount || 0).toLocaleString("en-IN")}
          </strong>
        ),
      },
      {
        key: "payment",
        header: "Through",
        render: (_, r) => r.donation.paymentType || "—",
      },
      {
        key: "donationType",
        header: "Donation Type",
        render: (_, r) => (
          <span
            className={`badge text-bg-${
              types[r.donation.donationType] || "secondary"
            }`}
          >
            {r.donation.donationType || "One Time"}
          </span>
        ),
      },
      {
        key: "cell",
        header: "Cell",
        sort: false,
        render: (_, r) => (
          <div className="devotee-contact">
            <a
              href={`tel:${r.devotee.cell}`}
              onClick={(e) => e.stopPropagation()}
            >
              <i className="bi bi-telephone-fill" />
            </a>
            <a
              href={`https://wa.me/91${r.devotee.whatsapp || r.devotee.cell}`}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              <i className="bi bi-whatsapp" />
            </a>
          </div>
        ),
      },
    ],
    []
  );
  return (
    <DataTable
      columns={columns}
      data={records}
      loading={loading}
      rowKey="rowId"
      onRowClick={onRowClick}
      pageSize={10}
      emptyTitle="No donation records found"
      emptyDescription="Try changing your filters or register a donation."
    />
  );
}
