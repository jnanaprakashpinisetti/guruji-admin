import React, { useEffect, useState } from "react";
import { Modal, Tabs } from "../../components/componentRegistry";
import { formatDateTime } from "../../utils/dateFormat";

const displayValue = (item) => {
  if (item === "" || item === null || item === undefined) return "—";
  if (Array.isArray(item)) return item.length ? item.join(", ") : "—";
  return String(item);
};

function DetailGrid({ data }) {
  return (
    <div className="devotee-details-grid">
      {Object.entries(data).map(([label, item]) => (
        <div className="border rounded-3 bg-white p-3" key={label}>
          <small className="text-muted d-block mb-1">{label}</small>
          <strong className="text-dark">{displayValue(item)}</strong>
        </div>
      ))}
    </div>
  );
}

function DetailSection({ title, data, children, defaultOpen = true }) {
  return (
    <details className="border rounded-3 bg-white shadow-sm mb-3" open={defaultOpen}>
      <summary className="d-flex align-items-center justify-content-between gap-3 p-3 fw-bold text-dark bg-light mb-1"
        style={{ cursor: "pointer", listStyle: "none" }}>
        <span>{title}</span>
        <i className="bi bi-chevron-down text-muted" aria-hidden="true" />
      </summary>
      <div className="px-3 pb-3">
        {data ? <DetailGrid data={data} /> : children}
      </div>
    </details>
  );
}

function AddressView({ title, data }) {
  return (
    <DetailSection
      title={title}
      data={{
        "Address / D.No": data?.address,
        Street: data?.street,
        Landmark: data?.landmark,
        "Village / Town": data?.village,
        Mandal: data?.mandal,
        State: data?.state,
        District: data?.district,
        "PIN Code": data?.pinCode,
      }}
    />
  );
}

export default function EmployeeInfoModal({
  employee,
  open,
  onClose,
  onEdit,
  allowEdit = false,
}) {
  const [activeTab, setActiveTab] = useState("basic");

  useEffect(() => {
    if (open) setActiveTab("basic");
  }, [employee?.id, open]);

  if (!employee) return null;

  const e = employee;
  const fullName = [e.firstName, e.lastName].filter(Boolean).join(" ") || "Employee";

  const profile = (
    <div className="devotee-profile">
      {e.photo?.url ? (
        <img src={e.photo.url} alt={fullName}
          className="rounded-circle object-fit-cover mb-3" width="104" height="104" />
      ) : (
        <div className="rounded-circle bg-secondary-subtle text-secondary d-flex align-items-center justify-content-center mx-auto mb-3"
          style={{ width: 104, height: 104 }}>
          <i className="bi bi-person-fill fs-1" />
        </div>
      )}
      <h3>{fullName}</h3>
      <span>{displayValue(e.employeeId)}</span>
      {allowEdit && (
        <button type="button" className="btn btn-warning btn-sm mt-2" onClick={() => onEdit?.(e)}>
          <i className="bi bi-pencil-square me-1" /> Edit Profile
        </button>
      )}
      <div className="devotee-badges mt-3">
        <span className="badge bg-info text-dark">{displayValue(e.department)}</span>
        {e.role && <span className="badge bg-secondary">{e.role}</span>}
      </div>
      <div className="devotee-admin-summary mt-3">
        <div><small>Joining Date</small><strong>{displayValue(e.joiningDate)}</strong></div>
        <div><small>Experience</small><strong>{displayValue(e.experience)}</strong></div>
      </div>
      <div className="d-flex justify-content-end align-items-center mb-2">
          <small className="text-muted">
            <i className="bi bi-clock-history me-1" />
            Created by {e.createdBy?.name || "—"} · {formatDateTime(e.createdAtMs)}
          </small>
        </div>
    </div>
  );

  const tabs = [
    {
      key: "basic",
      label: "Basic Info",
      content: (
        <div className="devotee-basic">
          {profile}
          <div className="d-flex flex-column gap-2">
            <DetailSection title="Personal & Contact Details" data={{
              "First Name": e.firstName, "Last Name": e.lastName, Gender: e.gender,
              "Date of Birth": e.dob, Age: e.age, "Mobile No-1": e.mobile1,
              "Mobile No-2": e.mobile2, Aadhaar: e.aadhar, "Local ID": e.localId,
              "Marital Status": e.maritalStatus, "Spouse Name": e.spouseName,
              "Spouse Contact": e.spouseContact, "Children 1": e.child1, "Children 2": e.child2,
            }} />
            <DetailSection title="Department & Employment" data={{
              "Employee ID": e.employeeId, Department: e.department, Role: e.role,
              "Joining Date": e.joiningDate, "Supervisor ID": e.supervisorId,
              "Supervisor Name": e.supervisorName,
            }} />
            <DetailSection title="Identity Document">
              <div className="border rounded-3 bg-white p-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
                <span className="text-muted">ID Proof</span>
                {e.idProof?.url ? (
                  <a href={e.idProof.url} target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm">
                    <i className="bi bi-file-earmark-text me-1" /> View ID Proof
                  </a>
                ) : <strong>Not uploaded</strong>}
              </div>
            </DetailSection>
          </div>
        </div>
      ),
    },
    {
      key: "qualification",
      label: "Qualification",
      content: (
        <div className="d-flex flex-column gap-2">
          <DetailSection title="Qualification & Skills" data={{
            Qualification: e.qualification, "School / College": e.college,
            "Primary Skill": e.primarySkill === "Others" ? e.otherSkill : e.primarySkill,
            "Other Skill": e.primarySkill === "Others" ? "" : e.otherSkill,
            "Work Experience": e.experience,
          }} />
          <DetailSection title="Health Details" data={{
            "Health Issues": e.healthIssues, "Blood Group": e.bloodGroup,
            Height: e.height, Weight: e.weight, "Other Issues": e.otherHealthIssues,
          }} />
        </div>
      ),
    },
    {
      key: "address",
      label: "Address",
      content: (
        <div className="d-flex flex-column gap-2">
          <AddressView title="Permanent Address" data={e.permanentAddress} />
          <AddressView title="Present Address" data={e.presentAddress} />
        </div>
      ),
    },
    {
      key: "emergency",
      label: "Emergency",
      content: (
        <div className="d-flex flex-column gap-2">
          {[1, 2, 3].map((n) => {
            const contact = e[`emergency${n}`] || {};
            return (
              <DetailSection key={n} title={`Emergency Contact ${n}`} data={{
                Name: contact.name, Relation: contact.relation, Mobile: contact.mobile,
                Address: contact.address, "Village / Town": contact.village,
                State: contact.state, District: contact.district,
              }} />
            );
          })}
        </div>
      ),
    },
    {
      key: "bank",
      label: "Bank & Pay",
      content: (
        <DetailSection title="Bank & Payment Details" data={{
          "Account No": e.bank?.accountNo, Bank: e.bank?.bankName,
          Branch: e.bank?.branchName, IFSC: e.bank?.ifsc,
          PhonePe: e.bank?.phonePeNumber, "PhonePe Name": e.bank?.phonePeName,
          "Google Pay": e.bank?.googlePayNumber, "Google Pay Name": e.bank?.googlePayName,
        }} />
      ),
    },
    {
      key: "attendance",
      label: "Attendance",
      content: (
        <DetailSection title="Attendance">
          <p className="text-muted mb-0">Attendance records will appear here when the Attendance module is implemented.</p>
        </DetailSection>
      ),
    },
    {
      key: "salary",
      label: "Salary",
      content: (
        <DetailSection title="Salary Details" data={{
          "Basic Salary": e.basicSalary, Allowance: e.allowance, "About Employee": e.about,
        }} />
      ),
    },
  ];

  return (
    <Modal open={open} onClose={onClose}
      title={`Employee Information · ${e.employeeId || fullName}`}
      size="xl" className="admin-modal-white">
        <Tabs tabs={tabs} activeKey={activeTab} onChange={setActiveTab} />
    </Modal>
  );
}
