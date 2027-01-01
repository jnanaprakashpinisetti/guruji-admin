import React, { useMemo, useState } from "react";
import { Modal } from "../../../components/componentRegistry";
import { Avatar, DataTable } from "../../../components/componentRegistry";
import { devoteeName } from "../../../services/devotees/devoteeService";
import { formatDate, formatDateTime } from "../../../utils/dateFormat";
const types = { "One Time": "primary", Monthly: "info", Yearly: "warning" };
export default function DonationRecordsTable({ records, loading, onRowClick }) {
  const [receipt, setReceipt] = useState(null);
  const columns = useMemo(
    () => [
      {
        key: "photoUrl",
        header: "Photo",
        sort: false,
        render: (v, r) => (
          <Avatar src={v} name={devoteeName(r.devotee)} size={42} />
        ),
      },
      {
        key: "createdAtMs",
        header: "Date",
        sortValue: (r) => r.createdAtMs,
        render: (v, r) => (
          <>
            {formatDate(v)}
            <small className="d-block text-muted">
              Received By: {r.donation.createdBy?.name || "—"}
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
        key: "name",
        header: "Name",
        sortValue: (r) => devoteeName(r.devotee),
        render: (_, r) => <><strong>{devoteeName(r.devotee)}</strong><small className="d-block text-muted">{formatDateTime(r.createdAtMs)}</small></>,
      },
      {
        key: "gender",
        header: "Gender",
        render: (_, r) => r.devotee.gender || "—",
      },
      {
        key: "dob",
        header: "DOB",
        render: (_, r) => formatDate(r.devotee.dob),
      },
      { key: "city", header: "City", render: (_, r) => <><span>{r.devotee.city || "—"}</span><small className="d-block text-muted text-lowercase">{r.devotee.state || "—"}</small></> },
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
        key: "receipt",
        header: "Receipt",
        sort: false,
        render: (_, r) => {
          const url = (typeof r.donation.receipt === "string" ? r.donation.receipt : r.donation.receipt?.url || r.donation.receipt?.downloadURL) || r.donation.receiptUrl;
          return url ? <button type="button" className="btn btn-link p-0" title="View receipt" onClick={(event) => { event.stopPropagation(); setReceipt({ url, name: devoteeName(r.devotee) }); }}><i className="bi bi-file-earmark-image fs-5" /></button> : "—";
        },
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
            {r.donation.reminderDate && <small className="d-block mt-1 text-muted">{formatDate(r.donation.reminderDate)}</small>}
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
    <>
    <DataTable
      columns={columns}
      data={records}
      loading={loading}
      rowKey="rowId"
      onRowClick={onRowClick}
      pageSize={10}
      sortable={false}
      emptyTitle="No donation records found"
      emptyDescription="Try changing your filters or register a donation."
    />
    <Modal open={Boolean(receipt)} onClose={() => setReceipt(null)} title={`Donation Receipt · ${receipt?.name || ""}`} size="lg" className="admin-modal-white">
      {receipt && <img src={receipt.url} alt="Donation receipt" className="img-fluid rounded-3 w-100" />}
    </Modal>
    </>
  );
}
