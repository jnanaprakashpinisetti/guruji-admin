import React, { useEffect, useMemo, useState } from "react";
import { Button, Input, Modal, PageContainer, PageHeader, Toast } from "../../components/componentRegistry";
import AccessDenied from "../../authorization/AccessDenied/AccessDenied";
import { useAuth } from "../../hooks/useAuth";
import { usePermissions } from "../../hooks/usePermissions";
import { createDonation, subscribeToDonations } from "../../services/donations/donationService";
import DonationForm from "./components/DonationForm";
import DonationModal from "./components/DonationModal";
import DonationTable from "./components/DonationTable";
import "./Donations.scss";

export default function DonationsPage() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedDonor, setSelectedDonor] = useState(null);
  const [toast, setToast] = useState({ open: false, title: "", message: "", variant: "success" });

  useEffect(() => {
    let unsubscribe;
    try {
      unsubscribe = subscribeToDonations((records) => {
        setDonations(records);
        setLoading(false);
        setLoadError("");
      }, (error) => {
        setLoadError(error?.message || "Unable to load donation records.");
        setLoading(false);
      });
    } catch (error) {
      setLoadError(error?.message || "Unable to connect to the donation database.");
      setLoading(false);
    }
    return () => unsubscribe?.();
  }, []);

  const filteredDonations = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return donations;
    return donations.filter((record) => [
      record.donorId, record.firstName, record.lastName, record.mobileNumber,
      record.whatsappNumber, record.address?.city,
    ].some((value) => String(value || "").toLowerCase().includes(term)));
  }, [donations, search]);

  const handleCreate = async (values) => {
    setSubmitting(true);
    try {
      const created = await createDonation(values, user);
      setFormOpen(false);
      setToast({ open: true, title: "Donation saved", message: `${created.donorId} has been registered successfully.`, variant: "success" });
    } catch (error) {
      setToast({ open: true, title: "Unable to save donation", message: error?.message || "Please check your connection and try again.", variant: "danger" });
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  if (!can("donations.view")) return <AccessDenied />;

  return (
    <PageContainer className="donations-page">
      <PageHeader
        title="Donations"
        subtitle="Register donors and maintain donation commitments."
        actions={can("donations.create") ? (
          <Button variant="action"  onClick={() => setFormOpen(true)}>
            <i className="bi bi-plus-lg me-2" aria-hidden="true" />Add Donation
          </Button>
        ) : null}
      />

      <div className="donations-toolbar">
        <div className="donations-toolbar__summary">
          <strong>{donations.length}</strong><span>Registered donors</span>
        </div>
        <div className="donations-toolbar__search">
          <i className="bi bi-search" aria-hidden="true" />
          <Input aria-label="Search donors" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search ID, name, mobile or city..." />
          {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")}>×</button>}
        </div>
      </div>

      {loadError && <div className="donations-error" role="alert"><i className="bi bi-exclamation-triangle me-2" />{loadError}</div>}
      <DonationTable donations={filteredDonations} loading={loading} onRowClick={setSelectedDonor} />

      <Modal open={formOpen} onClose={() => !submitting && setFormOpen(false)} title="Add New Donation" size="lg" closeOnBackdrop={!submitting} showClose={!submitting}>
        <DonationForm onSubmit={handleCreate} onCancel={() => setFormOpen(false)} submitting={submitting} />
      </Modal>

      <DonationModal donor={selectedDonor} open={Boolean(selectedDonor)} onClose={() => setSelectedDonor(null)} />
      <Toast {...toast} onClose={() => setToast((old) => ({ ...old, open: false }))} />
    </PageContainer>
  );
}
