import React from "react";
import { Avatar, DataTable } from "../../../components/componentRegistry";
import defaultDonorImage from "../../../assets/user_icon.svg";
import { formatCurrency } from "../../../utils/formatters";

export default function DonationTable({ donations, loading, onRowClick }) {
  const columns = [
    { key: "donorId", header: "Donor ID", width: "150px", render: (_, row) => (
      <div className="donation-table__id"><strong>{row.donorId}</strong><small>Added by: {row.createdBy?.userName || "—"}</small></div>
    ) },
    { key: "photo", header: "Photo", sort: false, render: (_, row) => <Avatar src={row.photo?.url || defaultDonorImage} name={`${row.firstName || ""} ${row.lastName || ""}`} size={42} /> },
    { key: "name", header: "Donor Name", sortValue: (row) => `${row.firstName || ""} ${row.lastName || ""}`, render: (_, row) => <strong>{[row.title, row.firstName, row.lastName].filter(Boolean).join(" ") || "—"}</strong> },
    { key: "city", header: "City", sortValue: (row) => row.address?.city || "", render: (_, row) => row.address?.city || "—" },
    { key: "amount", header: "Amount", sortValue: (row) => Number(row.donation?.amount || 0), render: (_, row) => <strong>{formatCurrency(row.donation?.amount)}</strong> },
    { key: "paymentThrough", header: "Through", sortValue: (row) => row.donation?.paymentThrough || "", render: (_, row) => row.donation?.paymentThrough || "—" },
    { key: "createdAtMs", header: "Date & Time", render: (_, row) => <span className="donation-table__date">{row.createdDate || "—"}<small>{row.createdTime || ""}</small></span> },
  ];
  return <DataTable columns={columns} data={donations} rowKey="donorId" loading={loading} onRowClick={onRowClick} pageSize={10} emptyTitle="No donations yet" emptyDescription="Select Add Donation to register the first donor." className="donation-table" />;
}
