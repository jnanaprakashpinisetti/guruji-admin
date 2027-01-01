import React, { useEffect, useState } from "react";
import { Modal, Tabs } from "../../components/componentRegistry";
import { formatDateTime } from "../../utils/dateFormat";
import {
  getEmployeeAttendance,
  listEmployeePayments,
  saveEmployeePayment,
} from "../../services/employees/attendanceSalaryService";
import { useAuth } from "../../hooks/useAuth";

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
          {String(label).toLowerCase().includes("mobile") && item ? (
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <strong className="text-dark">{displayValue(item)}</strong>
              <a className="text-primary" href={`tel:${String(item).replace(/\s+/g, "")}`} aria-label="Call"><i className="bi bi-telephone-fill" /></a>
              <a className="text-success" href={`https://wa.me/91${String(item).replace(/\D/g, "")}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><i className="bi bi-whatsapp" /></a>
            </div>
          ) : <strong className="text-dark">{displayValue(item)}</strong>}
        </div>
      ))}
    </div>
  );
}

function DetailSection({ title, data, children, defaultOpen = true }) {
  return (
    <details
      className="border rounded-3 bg-white shadow-sm mb-3"
      open={defaultOpen}
    >
      <summary
        className="d-flex align-items-center justify-content-between gap-3 p-3 fw-bold text-dark bg-light mb-1"
        style={{ cursor: "pointer", listStyle: "none" }}
      >
        <span>{title}</span>
        <i className="bi bi-chevron-down text-muted" aria-hidden="true" />
      </summary>
      <div className="px-3 pb-3">
        {data && <DetailGrid data={data} />}{children}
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
  const { user } = useAuth();
  const [payOpen, setPayOpen] = useState(false);
  const [payType, setPayType] = useState("Salary");
  const [payYear, setPayYear] = useState(new Date().getFullYear());
  const [payMonth, setPayMonth] = useState(new Date().getMonth());
  const [payAmount, setPayAmount] = useState("");
  const [payThrough, setPayThrough] = useState("Cash");
  const [payRemarks, setPayRemarks] = useState("");
  const [paySaving, setPaySaving] = useState(false);
  const [payError, setPayError] = useState("");
  const [paymentRows, setPaymentRows] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState({
    present: 0,
    absent: 0,
    leave: 0,
  });
  const [attendanceRows, setAttendanceRows] = useState([]);
  const [attendanceYear, setAttendanceYear] = useState("All");
  const [attendanceMonth, setAttendanceMonth] = useState("All");
  const [paymentDetail, setPaymentDetail] = useState(null);
  const [paymentConfirm, setPaymentConfirm] = useState(null);
  const [paymentFormDirty, setPaymentFormDirty] = useState(false);
  const requestClosePaymentForm = () => {
    if (paySaving) return;
    const hasChanges = paymentFormDirty || Boolean(payAmount || payRemarks.trim());
    if (hasChanges && !window.confirm("You have unsaved payment details. Close without saving?")) return;
    setPayOpen(false); setPayAmount(""); setPayRemarks(""); setPayError(""); setPaymentFormDirty(false);
  };
  const requestCloseEmployeeModal = () => {
    if (payOpen) { requestClosePaymentForm(); return; }
    if (paymentConfirm && !window.confirm("A payment confirmation is open. Close the employee details anyway?")) return;
    onClose?.();
  };
  const reloadPayments = async () => {
    if (!employee?.id) return;
    const rows = await listEmployeePayments(employee.id, "Salary");
    const advances = await listEmployeePayments(employee.id, "Advance");
    const bonuses = await listEmployeePayments(employee.id, "Bonus");
    setPaymentRows(
      [...rows, ...advances, ...bonuses].sort(
        (a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)
      )
    );
  };
  useEffect(() => {
    if (!open || !employee?.id) return;
    reloadPayments().catch(() =>
      setPayError("Unable to load payment history.")
    );
  }, [open, employee?.id]);
  // Load each employee/month node independently. Attendance is stored as:
  // EmployeesData/{employeeId}/Attendance/{YY-MMM}/{DD}.
  // Keeping year, month and day on every normalized row prevents records from
  // different months being mixed when the calendar is filtered.
  useEffect(() => {
    if (!open || !employee?.id) return;
    let cancelled = false;

    const loadAttendance = async () => {
      const currentYear = new Date().getFullYear();
      const joiningDateText = String(employee.joiningDate || "");
      const isoYear = Number(joiningDateText.slice(0, 4));
      const trailingYear = Number(joiningDateText.match(/(?:19|20)\d{2}/)?.[0]);
      const createdYear = employee.createdAtMs
        ? new Date(employee.createdAtMs).getFullYear()
        : currentYear;
      const startYear = Number.isFinite(isoYear) && isoYear >= 1900 && isoYear <= currentYear
        ? isoYear
        : Number.isFinite(trailingYear) && trailingYear >= 1900 && trailingYear <= currentYear
          ? trailingYear
          : createdYear;

      const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
      const monthRequests = [];
      for (let year = startYear; year <= currentYear; year += 1) {
        for (let month = 0; month < 12; month += 1) {
          if (year === currentYear && month > new Date().getMonth()) continue;
          monthRequests.push({ year, month, key: `${String(year).slice(-2)}-${monthNames[month]}` });
        }
      }

      const monthResults = await Promise.all(
        monthRequests.map(async ({ year, month, key }) => ({
          year,
          month,
          key,
          records: await getEmployeeAttendance(employee.id, year, month),
        }))
      );

      const normalizedRows = monthResults.flatMap(({ year, month, key, records }) =>
        Object.entries(records || {}).map(([dayKey, record]) => ({
          ...(record && typeof record === "object" ? record : {}),
          year,
          month,
          day: Number(dayKey),
          monthKey: key,
          dateKey: `${key}-${String(dayKey).padStart(2, "0")}`,
          status: String(record?.status || "").toLowerCase(),
        })).filter((row) => Number.isInteger(row.day) && row.day >= 1 && row.day <= 31)
      );

      if (!cancelled) setAttendanceRows(normalizedRows);
    };

    loadAttendance().catch((error) => {
      console.error("Unable to load employee attendance history:", error);
      if (!cancelled) setAttendanceRows([]);
    });

    return () => { cancelled = true; };
  }, [open, employee?.id, employee?.joiningDate]);

  const visibleAttendanceRows = attendanceRows.filter((row) =>
    (attendanceYear === "All" || row.year === Number(attendanceYear)) &&
    (attendanceMonth === "All" || row.month === Number(attendanceMonth))
  );

  useEffect(() => {
    setAttendanceSummary({
      present: visibleAttendanceRows.filter((row) => row.status === "present").length,
      absent: visibleAttendanceRows.filter((row) => row.status === "absent").length,
      leave: visibleAttendanceRows.filter((row) => row.status === "leave").length,
    });
  }, [attendanceRows, attendanceYear, attendanceMonth]);

  const attendanceMonthSummaries = Object.values(
    attendanceRows.reduce((groups, row) => {
      const key = row.monthKey;
      if (!groups[key]) {
        groups[key] = {
          monthKey: key,
          year: row.year,
          month: row.month,
          totalDays: new Date(row.year, row.month + 1, 0).getDate(),
          present: 0,
          absent: 0,
          leave: 0,
        };
      }
      if (row.status === "present") groups[key].present += 1;
      if (row.status === "absent") groups[key].absent += 1;
      if (row.status === "leave") groups[key].leave += 1;
      return groups;
    }, {})
  ).sort((a, b) => (b.year - a.year) || (b.month - a.month));
  const savePayment = async (confirmed = false) => {
    setPayError("");
    if (!payAmount || Number(payAmount) <= 0 || Number(payAmount) > 99999) {
      setPayError("Enter an amount between 1 and 99999.");
      return;
    }
    if (payType !== "Salary" && !payRemarks.trim()) {
      setPayError("Remarks are required for Advance and Bonus.");
      return;
    }
    const monthKey = `${String(payYear).slice(-2)}-${["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][payMonth]}`;
    // Read the latest Firebase values before duplicate validation so stale modal state cannot allow duplicates.
    let latestPayments;
    try {
      const [latestSalary, latestAdvance, latestBonus] = await Promise.all([
        listEmployeePayments(employee.id, "Salary"),
        listEmployeePayments(employee.id, "Advance"),
        listEmployeePayments(employee.id, "Bonus"),
      ]);
      latestPayments = [...latestSalary, ...latestAdvance, ...latestBonus];
    } catch (error) {
      setPayError(error.message || "Unable to validate existing payments.");
      return;
    }
    setPaymentRows(latestPayments.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)));
    const sameMonthPayments = latestPayments.filter((row) => row.monthKey === monthKey);
    const sameTypePayment = sameMonthPayments.find((row) => String(row.type).toLowerCase() === payType.toLowerCase());
    if (!confirmed && sameTypePayment) {
      setPaymentConfirm({ monthKey, previousTypes: sameMonthPayments.map((row) => row.type).join(", "), nextType: payType, duplicate: true });
      return;
    }
    if (!confirmed && sameMonthPayments.length) {
      const previousTypes = [...new Set(sameMonthPayments.map((row) => row.type))].join(", ");
      setPaymentConfirm({ monthKey, previousTypes, nextType: payType, duplicate: false });
      return;
    }
    setPaySaving(true);
    try {
      await saveEmployeePayment(
        employee.id,
        payType,
        payYear,
        payMonth,
        {
          amount: Number(payAmount),
          through: payThrough,
          remarks: payRemarks.trim(),
        },
        user
      );
      await reloadPayments();
      setPayOpen(false);
      setPayAmount("");
      setPayRemarks("");
      setPaymentFormDirty(false);
    } catch (err) {
      setPayError(err.message || "Unable to save payment.");
    } finally {
      setPaySaving(false);
    }
  };

  useEffect(() => {
    if (open) setActiveTab("basic");
  }, [employee?.id, open]);

  if (!employee) return null;

  const e = employee;
  const fullName =
    [e.firstName, e.lastName].filter(Boolean).join(" ") || "Employee";
  const parsedJoiningYear = Number(String(e.joiningDate || "").slice(0, 4));
  const attendanceStartYear = Number.isFinite(parsedJoiningYear) && parsedJoiningYear > 1900
    ? parsedJoiningYear
    : new Date(e.createdAtMs || Date.now()).getFullYear();
  const attendanceYears = Array.from(
    { length: Math.max(1, new Date().getFullYear() - attendanceStartYear + 1) },
    (_, index) => new Date().getFullYear() - index
  );

  const profile = (
    <div className="devotee-profile">
      {e.photo?.url ? (
        <img
          src={e.photo.url}
          alt={fullName}
          className="rounded-circle object-fit-cover mb-3"
          width="104"
          height="104"
        />
      ) : (
        <div
          className="rounded-circle bg-secondary-subtle text-secondary d-flex align-items-center justify-content-center mx-auto mb-3"
          style={{ width: 104, height: 104 }}
        >
          <i className="bi bi-person-fill fs-1" />
        </div>
      )}
      <h3>{fullName}</h3>
      <span>{displayValue(e.employeeId)}</span>
      {allowEdit && (
        <button
          type="button"
          className="btn btn-warning btn-sm mt-2"
          onClick={() => onEdit?.(e)}
        >
          <i className="bi bi-pencil-square me-1" /> Edit Profile
        </button>
      )}
      <div className="devotee-badges mt-3">
        <span className="badge bg-info text-dark">
          {displayValue(e.department)}
        </span>
        {e.role && <span className="badge bg-secondary">{e.role}</span>}
      </div>
      <div className="devotee-admin-summary mt-3">
        <div>
          <small>Joining Date</small>
          <strong>{displayValue(e.joiningDate)}</strong>
        </div>
        <div>
          <small>Experience</small>
          <strong>{displayValue(e.experience)}</strong>
        </div>
      </div>
      <div className="d-flex justify-content-end align-items-center mb-2">
        <small className="text-muted">
          <i className="bi bi-clock-history me-1" />
          Created by {e.createdBy?.name || "—"} ·{" "}
          {formatDateTime(e.createdAtMs)}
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
            <DetailSection
              title="Personal & Contact Details"
              data={{
                "First Name": e.firstName,
                "Last Name": e.lastName,
                Gender: e.gender,
                "Date of Birth": e.dob,
                Age: e.age,
                "Mobile No-1": e.mobile1,
                "Mobile No-2": e.mobile2,
                Aadhaar: e.aadhar,
                "Local ID": e.localId,
                "Marital Status": e.maritalStatus,
                "Spouse Name": e.spouseName,
                "Spouse Contact": e.spouseContact,
                "Children 1": e.child1,
                "Children 2": e.child2,
              }}
            />
            <DetailSection
              title="Department & Employment"
              data={{
                "Employee ID": e.employeeId,
                Department: e.department,
                Role: e.role,
                "Joining Date": e.joiningDate,
                "Supervisor ID": e.supervisorId,
                "Supervisor Name": e.supervisorName,
              }}
            />
            <DetailSection title="Identity Document">
              <div className="border rounded-3 bg-white p-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
                <span className="text-muted">ID Proof</span>
                {e.idProof?.url ? (
                  <a
                    href={e.idProof.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline-primary btn-sm"
                  >
                    <i className="bi bi-file-earmark-text me-1" /> View ID Proof
                  </a>
                ) : (
                  <strong>Not uploaded</strong>
                )}
              </div>
            </DetailSection>
            <DetailSection title="About Employee">
              <p className="mb-0 text-muted">{displayValue(e.about)}</p>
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
          <DetailSection
            title="Qualification & Skills"
            data={{
              Qualification: e.qualification,
              "School / College": e.college,
              "Primary Skill":
                e.primarySkill === "Others" ? e.otherSkill : e.primarySkill,
              "Other Skill": e.primarySkill === "Others" ? "" : e.otherSkill,
              "Work Experience": e.experience,
            }}
          />
          <DetailSection
            title="Health Details"
            data={{
              "Health Issues": e.healthIssues,
              "Blood Group": e.bloodGroup,
              Height: e.height,
              Weight: e.weight,
              "Other Issues": e.otherHealthIssues,
            }}
          />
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
              <DetailSection
                key={n}
                title={`Emergency Contact ${n}`}
                data={{
                  Name: contact.name,
                  Relation: contact.relation,
                  Address: contact.address,
                  "Village / Town": contact.village,
                  State: contact.state,
                  District: contact.district,
                }}
              >
                <div className="d-flex align-items-center gap-2 flex-wrap mb-3">
                  <strong className="me-2">Mobile: {displayValue(contact.mobile)}</strong>
                  {contact.mobile && <><a className="text-primary" href={`tel:${String(contact.mobile).replace(/\s+/g, "")}`} aria-label="Call"><i className="bi bi-telephone-fill" /></a><a className="text-success" href={`https://wa.me/91${String(contact.mobile).replace(/\D/g, "")}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><i className="bi bi-whatsapp" /></a></>}
                </div>
              </DetailSection>
            );
          })}
        </div>
      ),
    },
    {
      key: "bank",
      label: "Bank & Pay",
      content: (
        <DetailSection
          title="Bank & Payment Details"
          data={{
            "Account No": e.bank?.accountNo,
            Bank: e.bank?.bankName,
            Branch: e.bank?.branchName,
            IFSC: e.bank?.ifsc,
            PhonePe: e.bank?.phonePeNumber,
            "PhonePe Name": e.bank?.phonePeName,
            "Google Pay": e.bank?.googlePayNumber,
            "Google Pay Name": e.bank?.googlePayName,
          }}
        />
      ),
    },
    {
      key: "attendance",
      label: "Attendance",
      content: (
        <DetailSection title="Attendance">
          <div className="d-flex justify-content-end gap-2 flex-wrap mb-3">
            <select className="form-select form-select-sm" style={{ maxWidth: 130 }} value={attendanceYear} onChange={(event) => setAttendanceYear(event.target.value)} aria-label="Attendance year">
              <option value="All">All Years</option>{attendanceYears.map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
            <select className="form-select form-select-sm" style={{ maxWidth: 150 }} value={attendanceMonth} onChange={(event) => setAttendanceMonth(event.target.value)} aria-label="Attendance month">
              <option value="All">All Months</option>{["January","February","March","April","May","June","July","August","September","October","November","December"].map((month, index) => <option key={month} value={index}>{month}</option>)}
            </select>
          </div>
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <div className="border rounded-3 p-3 bg-light">
                <small className="text-muted d-block">Present</small>
                <strong className="text-success">
                  {attendanceSummary.present}
                </strong>
              </div>
            </div>
            <div className="col-md-3">
              <div className="border rounded-3 p-3 bg-light">
                <small className="text-muted d-block">Absent</small>
                <strong className="text-danger">{attendanceSummary.absent}</strong>
              </div>
            </div>
            <div className="col-md-3">
              <div className="border rounded-3 p-3 bg-light">
                <small className="text-muted d-block">Leave</small>
                <strong className="text-warning">{attendanceSummary.leave || 0}</strong>
              </div>
            </div>
          </div>
          {attendanceYear !== "All" && attendanceMonth !== "All" ? (
            <div className="row row-cols-4 row-cols-sm-6 row-cols-md-8 row-cols-lg-10 g-2">
              {Array.from({ length: new Date(Number(attendanceYear), Number(attendanceMonth) + 1, 0).getDate() }, (_, index) => {
                const dayNumber = index + 1;
                const day = String(dayNumber).padStart(2, "0");
                const selectedMonthKey = `${String(attendanceYear).slice(-2)}-${["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][Number(attendanceMonth)]}`;
                const row = attendanceRows.find((item) => item.monthKey === selectedMonthKey && item.day === dayNumber);
                const status = row?.status;
                return <div className="col" key={`${selectedMonthKey}-${day}`}><div className={`border rounded-3 p-2 text-center h-100 ${status === "present" ? "bg-success-subtle border-success" : status === "absent" ? "bg-danger-subtle border-danger" : status === "leave" ? "bg-warning-subtle border-warning" : "bg-light"}`}><small className="d-block text-muted">{new Date(Number(attendanceYear), Number(attendanceMonth), dayNumber).toLocaleDateString("en-IN", { weekday: "short" })}</small><strong>{day}</strong><div className="small mt-1">{status === "present" ? "✓" : status === "absent" ? "×" : status === "leave" ? "L" : "—"}</div></div></div>;
              })}
            </div>
          ) : (
            <p className="text-muted small mb-0">Select a specific year and month to view its daily attendance calendar. The monthly summary below always shows every month with attendance records.</p>
          )}
          <div className="table-responsive mt-4">
            <table className="table table-sm table-bordered align-middle mb-0">
              <thead><tr><th>Month & Year</th><th>Total Days</th><th>Absent</th><th>Leaves</th><th>Working Days</th></tr></thead>
              <tbody>
                {attendanceMonthSummaries.length ? attendanceMonthSummaries.map((summary) => (
                  <tr key={summary.monthKey}>
                    <td>{new Date(summary.year, summary.month, 1).toLocaleDateString("en-IN", { month: "short", year: "2-digit" })}</td>
                    <td>{summary.totalDays}</td>
                    <td className="text-danger fw-semibold">{summary.absent}</td>
                    <td className="text-warning fw-semibold">{summary.leave}</td>
                    <td className="text-success fw-semibold">{summary.present}</td>
                  </tr>
                )) : <tr><td colSpan="5" className="text-center text-muted">No attendance records available.</td></tr>}
              </tbody>
            </table>
          </div>
        </DetailSection>
      ),
    },
    {
      key: "salary",
      label: "Salary",
      content: (
        <div className="d-flex flex-column gap-3">
          <DetailSection
            title="Salary Details"
            data={{ "Basic Salary": e.basicSalary, Allowance: e.allowance }}
          />
          <div className="d-flex justify-content-end">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setPayType("Salary");
                setPayOpen(true);
              }}
            >
              <i className="bi bi-cash-coin me-2" />
              Pay Amount
            </button>
          </div>
          <div className="row g-3">
            <div className="col-md-3">
              <div className="border rounded-3 p-3 bg-light">
                <small className="text-muted d-block">
                  Present days · this month
                </small>
                <strong>{attendanceSummary.present}</strong>
              </div>
            </div>
            <div className="col-md-3">
              <div className="border rounded-3 p-3 bg-light">
                <small className="text-muted d-block">Leaves / Absent</small>
                <strong>{attendanceSummary.absent}</strong>
              </div>
            </div>
            <div className="col-md-3">
              <div className="border rounded-3 p-3 bg-light">
                <small className="text-muted d-block">Last payment</small>
                <strong>₹{paymentRows[0]?.amount || 0}</strong>
              </div>
            </div>
            <div className="col-md-3">
              <div className="border rounded-3 p-3 bg-light">
                <small className="text-muted d-block">Last advance</small>
                <strong className="text-danger">
                  ₹{paymentRows.find((x) => x.type === "Advance")?.amount || 0}
                </strong>
              </div>
            </div>
          </div>
          <DetailSection title="Payment History">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Through</th>
                    <th>Paid By</th>
                    <th>Date & Time</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentRows.map((row) => (
                    <tr
                      key={row.id}
                      role="button"
                      onClick={() => setPaymentDetail(row)}
                    >
                      <td>{row.monthKey}</td>
                      <td>{row.type}</td>
                      <td>₹{row.amount}</td>
                      <td>{row.through}</td>
                      <td>{row.createdBy || "—"}</td>
                      <td>{row.createdAtMs ? new Date(row.createdAtMs).toLocaleString("en-IN") : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!paymentRows.length && (
                <p className="text-muted mb-0">No payment records available.</p>
              )}
            </div>
            <div className="d-flex justify-content-end align-items-center border-top pt-3 mt-3">
              <span className="fw-semibold me-3">Grand Total</span>
              <strong className="fs-5 text-success">₹{paymentRows.reduce((sum, row) => sum + Number(row.amount || 0), 0).toLocaleString("en-IN")}</strong>
            </div>
          </DetailSection>
        </div>
      ),
    },
  ];

  return (
    <Modal
      open={open}
      onClose={requestCloseEmployeeModal}
      closeOnEscape={!payOpen && !paymentConfirm && !paymentDetail}
      closeOnBackdrop={!payOpen && !paymentConfirm && !paymentDetail}
      title={`Employee Information · ${e.employeeId || fullName}`}
      size="xl"
      className="admin-modal-white"
    >
      <Tabs tabs={tabs} activeKey={activeTab} onChange={setActiveTab} />
      <Modal
        open={payOpen}
        onClose={requestClosePaymentForm}
        title="Pay Amount"
        size="lg"
        className="admin-modal-white"
      >
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label fw-semibold">Payment Type *</label>
            <div className="d-flex gap-3 flex-wrap">
              {["Salary", "Advance", "Bonus"].map((type) => (
                <label className="form-check" key={type}>
                  <input
                    className="form-check-input"
                    type="radio"
                    checked={payType === type}
                    onChange={() => { setPayType(type); setPaymentFormDirty(true); }}
                  />
                  <span className="form-check-label">{type}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="col-md-6">
            <label className="form-label">Year *</label>
            <select
              className="form-select"
              value={payYear}
              onChange={(e) => { setPayYear(Number(e.target.value)); setPaymentFormDirty(true); }}
            >
              {Array.from(
                { length: 8 },
                (_, i) => new Date().getFullYear() - 5 + i
              ).map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Month *</label>
            <select
              className="form-select"
              value={payMonth}
              onChange={(e) => { setPayMonth(Number(e.target.value)); setPaymentFormDirty(true); }}
            >
              {[
                "January",
                "February",
                "March",
                "April",
                "May",
                "June",
                "July",
                "August",
                "September",
                "October",
                "November",
                "December",
              ].map((m, i) => (
                <option value={i} key={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Amount *</label>
            <input
              className="form-control"
              type="number"
              min="1"
              max="99999"
              value={payAmount}
              onChange={(e) => { setPayAmount(e.target.value.slice(0, 5)); setPaymentFormDirty(true); }}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Through *</label>
            <select
              className="form-select"
              value={payThrough}
              onChange={(e) => { setPayThrough(e.target.value); setPaymentFormDirty(true); }}
            >
              {["Cash", "UPI", "Bank Account", "Others"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div className="col-12">
            <label className="form-label">
              Remarks {payType !== "Salary" ? "*" : ""}
            </label>
            <textarea
              className="form-control"
              rows="3"
              value={payRemarks}
              onChange={(e) => { setPayRemarks(e.target.value); setPaymentFormDirty(true); }}
            />
          </div>
        </div>
        {payError && (
          <div className="alert alert-danger mt-3 mb-0">{payError}</div>
        )}
        <div className="d-flex justify-content-end gap-2 mt-4">
          <button
            className="btn btn-outline-secondary"
            type="button"
            onClick={requestClosePaymentForm}
            disabled={paySaving}
          >
            Cancel
          </button>
          <button
            className="btn btn-primary"
            type="button"
            onClick={savePayment}
            disabled={paySaving}
          >
            {paySaving ? "Saving..." : "Save Payment"}
          </button>
        </div>
      </Modal>
      <Modal
        className="admin-modal-white"
        open={Boolean(paymentConfirm)}
        onClose={() => setPaymentConfirm(null)}
        title="Confirm additional payment"
      >
        <p className="mb-2">A payment has already been recorded for <strong>{paymentConfirm?.monthKey}</strong>.</p>
        <p className="text-muted">Existing payment type(s): {paymentConfirm?.previousTypes}. {paymentConfirm?.duplicate ? "A duplicate of this payment type is not allowed. Please review the existing entry." : `Do you want to record ${paymentConfirm?.nextType} for the same month?`}</p>
        <div className="d-flex justify-content-end gap-2 mt-3">
          <button type="button" className="btn btn-outline-secondary" onClick={() => setPaymentConfirm(null)}>Cancel</button>
          {!paymentConfirm?.duplicate && <button type="button" className="btn btn-primary" onClick={() => { setPaymentConfirm(null); savePayment(true); }}>Continue</button>}
        </div>
      </Modal>
      <Modal
        className="admin-modal-white"
        open={Boolean(paymentDetail)}
        onClose={() => setPaymentDetail(null)}
        title="Payment Details"
      >
        <div className="row g-3">
          {paymentDetail &&
            Object.entries({
              Type: paymentDetail.type,
              Month: paymentDetail.monthKey,
              Amount: `₹${paymentDetail.amount}`,
              Through: paymentDetail.through,
              Remarks: paymentDetail.remarks,
              Date: new Date(paymentDetail.createdAtMs).toLocaleString("en-IN"),
              "Pay By": paymentDetail.createdBy,
            }).map(([k, v]) => (
              <div className="col-md-6" key={k}>
                <small className="text-muted d-block">{k}</small>
                <strong>{displayValue(v)}</strong>
              </div>
            ))}
        </div>
      </Modal>
    </Modal>
  );
}
