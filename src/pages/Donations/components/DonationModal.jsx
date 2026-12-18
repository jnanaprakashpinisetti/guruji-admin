import React, { useEffect, useState } from "react";
import { Avatar, Button, Modal } from "../../../components/componentRegistry";
import { usePermissions } from "../../../hooks/usePermissions";
import { formatCurrency } from "../../../utils/formatters";
import defaultDonorImage from "../../../assets/user_icon.svg";
import { readDonorPan } from "../../../services/donations/donationService";

function Detail({ label, value }) {
  return <div className="donation-detail"><span>{label}</span><strong>{value || "—"}</strong></div>;
}
function Section({ title, children }) {
  return <section className="donation-details__section"><h3>{title}</h3><div className="donation-details__grid">{children}</div></section>;
}

export default function DonationModal({ donor, open, onClose }) {
  const [showPan, setShowPan] = useState(false);
  const [pan, setPan] = useState("");
  const [panLoading, setPanLoading] = useState(false);
  const { can } = usePermissions();
  const canViewSensitive = can("donations.manage");
  useEffect(() => {
    let active = true;
    setShowPan(false);
    setPan("");
    if (open && donor?.donorId && donor.eightyG?.requested && canViewSensitive) {
      setPanLoading(true);
      readDonorPan(donor.donorId).then((value) => { if (active) setPan(value || ""); })
        .catch(() => { if (active) setPan(""); })
        .finally(() => { if (active) setPanLoading(false); });
    } else { setPanLoading(false); }
    return () => { active = false; };
  }, [open, donor?.donorId, donor?.eightyG?.requested, canViewSensitive]);
  if (!donor) return null;
  const maskedPan = pan ? `${pan.slice(0, 2)}******${pan.slice(-2)}` : (panLoading ? "Loading…" : "Restricted / unavailable");
  return (
    <Modal open={open} onClose={onClose} title={`Donor Details – ${donor.donorId}`} size="lg">
      <div className="donation-details">
        <div className="donation-details__profile">
          <Avatar src={donor.photo?.url || defaultDonorImage} name={`${donor.firstName || ""} ${donor.lastName || ""}`} size={76} />
          <div><h3>{[donor.title, donor.firstName, donor.lastName].filter(Boolean).join(" ")}</h3><span>{donor.donorId}</span></div>
          <span className="donation-details__type">{donor.donationType || "One Time"}</span>
        </div>
        <Section title="Donor Information">
          <Detail label="Title" value={donor.title} />
          <Detail label="First Name" value={donor.firstName} />
          <Detail label="Last Name" value={donor.lastName} />
          <Detail label="Date of Birth" value={donor.dob} />
        </Section>
        <Section title="Contact Information">
          <Detail label="Mobile Number" value={donor.mobileNumber} />
          <Detail label="WhatsApp Number" value={donor.whatsappNumber} />
          <Detail label="Alternative Number" value={donor.alternativeNumber} />
          <Detail label="Email ID" value={donor.email} />
        </Section>
        <Section title="Address Information">
          <Detail label="State" value={donor.address?.state} />
          <Detail label="District" value={donor.address?.district} />
          <Detail label="Mandal" value={donor.address?.mandal} />
          <Detail label="City / Place" value={donor.address?.city} />
        </Section>
        <Section title="Donation Information">
          <Detail label="Donation Type" value={donor.donationType} />
          <Detail label="Donation Amount" value={formatCurrency(donor.donation?.amount)} />
          <Detail label="Payment Through" value={donor.donation?.paymentThrough} />
          {donor.donationType === "Monthly" && <Detail label="Monthly Reminder Day" value={donor.donation?.monthlyReminderDay ? `Day ${donor.donation.monthlyReminderDay}` : "—"} />}
          {donor.donationType === "Yearly" && <Detail label="Next Donation Date" value={donor.donation?.nextDonationDate} />}
          {donor.donationType === "Yearly" && <Detail label="Donation Year" value={donor.donation?.donationYear} />}
        </Section>
        <Section title="80G Certificate">
          <Detail label="Certificate Requested" value={donor.eightyG?.requested ? "Yes" : "No"} />
          {donor.eightyG?.requested && <div className="donation-detail"><span>PAN Number</span><strong className="donation-pan-value">{canViewSensitive && showPan ? pan : maskedPan}</strong>{canViewSensitive && pan && <button type="button" className="donation-link-button" onClick={() => setShowPan((value) => !value)}>{showPan ? "Hide" : "Reveal"}</button>}</div>}
        </Section>
        <Section title="Registration Information">
          <Detail label="Added By" value={donor.createdBy?.userName} />
          <Detail label="User ID" value={donor.createdBy?.userId} />
          <Detail label="User Role" value={donor.createdBy?.role} />
          <Detail label="Registration Date" value={donor.createdDate} />
          <Detail label="Registration Time" value={donor.createdTime} />
        </Section>
      </div>
      <div className="donation-details__footer"><Button variant="secondary" onClick={onClose}>Close</Button></div>
    </Modal>
  );
}
