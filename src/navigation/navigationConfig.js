import { ROLES } from "../authorization/roles";

/**
 * Navigation is configuration-driven. Add new modules here rather than
 * hard-coding links inside the Sidebar component.
 *
 * Visibility is a UI convenience only. Protect data with Firebase Rules too.
 */
const ADMIN_ROLES = [ROLES.SUPER_ADMIN, ROLES.ADMIN];
const MANAGEMENT_ROLES = [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER];
const STAFF_ROLES = [...MANAGEMENT_ROLES, ROLES.EMPLOYEE];
const VOLUNTEER_ROLES = [...MANAGEMENT_ROLES, ROLES.VOLUNTEER];

export const NAVIGATION = [
  {
    id: "overview", label: "Overview", icon: "bi-grid-1x2",
    roles: Object.values(ROLES),
    children: [
      { id: "dashboard", label: "Dashboard", path: "/dashboard", icon: "bi-grid-1x2", roles: Object.values(ROLES) },
    ],
  },
  {
    id: "management", label: "Management", icon: "bi-speedometer2",
    roles: MANAGEMENT_ROLES,
    children: [
      { id: "admin", label: "Admin", path: "/admin", icon: "bi-shield-lock", roles: ADMIN_ROLES },
      { id: "donations", label: "Donations", path: "/donations", icon: "bi-heart", roles: MANAGEMENT_ROLES },
      { id: "donor-history", label: "Donor History", path: "/donor-history", icon: "bi-clock-history", roles: MANAGEMENT_ROLES },
      { id: "approvals", label: "Approvals", path: "/approvals", icon: "bi-check2-square", roles: MANAGEMENT_ROLES },
      { id: "reports", label: "Reports", path: "/reports", icon: "bi-bar-chart-line", roles: MANAGEMENT_ROLES },
      { id: "login-tracker", label: "Login Tracker", path: "/login-tracker", icon: "bi-shield-check", roles: ADMIN_ROLES },
      { id: "qr-tools", label: "QR Scan", path: "/tools/qr", icon: "bi-qr-code-scan", roles: MANAGEMENT_ROLES },
    ],
  },
  {
    id: "staff", label: "Staff", icon: "bi-person-badge",
    roles: STAFF_ROLES,
    children: [
      { id: "employees", label: "Employees", path: "/staff/employees", icon: "bi-people", roles: MANAGEMENT_ROLES },
      { id: "existing", label: "Existing", path: "/staff/existing", icon: "bi-person-check", roles: STAFF_ROLES },
      { id: "salaries", label: "Salaries", path: "/staff/salaries", icon: "bi-cash-stack", roles: MANAGEMENT_ROLES },
      { id: "leave", label: "Leave", path: "/staff/leave", icon: "bi-calendar2-minus", roles: STAFF_ROLES },
      { id: "attendance", label: "Attendance", path: "/staff/attendance", icon: "bi-calendar-check", roles: STAFF_ROLES },
    ],
  },
  {
    id: "volunteers", label: "Volunteers", icon: "bi-hand-thumbs-up",
    roles: VOLUNTEER_ROLES,
    children: [
      { id: "volunteers-list", label: "Volunteers", path: "/volunteers", icon: "bi-people-heart", roles: VOLUNTEER_ROLES },
    ],
  },
  {
    id: "devotees", label: "Devotees", icon: "bi-people",
    roles: MANAGEMENT_ROLES,
    children: [
      { id: "devotees-list", label: "Devotees", path: "/devotees", icon: "bi-person-lines-fill", roles: MANAGEMENT_ROLES },
      { id: "vip-devotees", label: "VIP Devotees", path: "/devotees/vip", icon: "bi-star", roles: MANAGEMENT_ROLES },
      { id: "staying", label: "Staying", path: "/staying", icon: "bi-house-heart", roles: MANAGEMENT_ROLES },
    ],
  },
  {
    id: "darshana", label: "Darshana", icon: "bi-ticket-perforated",
    roles: MANAGEMENT_ROLES,
    children: [
      { id: "sarva-darshanam", label: "Sarva Darshanam", path: "/darshana/sarva", icon: "bi-people", roles: MANAGEMENT_ROLES },
      { id: "special-darshanam", label: "Special Darshanam", path: "/darshana/special", icon: "bi-ticket", roles: MANAGEMENT_ROLES },
      { id: "vip-darshanam", label: "VIP Darshanam", path: "/darshana/vip", icon: "bi-star-fill", roles: MANAGEMENT_ROLES },
      { id: "mouna-darshanam", label: "Mouna Darshanam", path: "/darshana/mouna", icon: "bi-moon-stars", roles: MANAGEMENT_ROLES },
      { id: "lucky-draw", label: "Lucky Draw", path: "/darshana/lucky-draw", icon: "bi-ticket-perforated-fill", roles: MANAGEMENT_ROLES },
    ],
  },
  {
    id: "events", label: "Events", icon: "bi-calendar-event",
    roles: MANAGEMENT_ROLES,
    children: [
      { id: "events-list", label: "Events", path: "/events", icon: "bi-calendar2-event", roles: MANAGEMENT_ROLES },
      { id: "old-events", label: "Old Events", path: "/events/old", icon: "bi-calendar2-check", roles: MANAGEMENT_ROLES },
    ],
  },
  {
    id: "services", label: "Services", icon: "bi-heart-pulse",
    roles: MANAGEMENT_ROLES,
    children: [
      { id: "annadana", label: "Annadhana", path: "/services/annadana", icon: "bi-cup-hot", roles: MANAGEMENT_ROLES },
      { id: "education", label: "Education", path: "/services/education", icon: "bi-mortarboard", roles: MANAGEMENT_ROLES },
      { id: "girl-baby", label: "Girl Baby", path: "/services/girl-baby", icon: "bi-balloon-heart", roles: MANAGEMENT_ROLES },
      { id: "swarga-prapthi", label: "Swarga Prapthi", path: "/services/swarga-prapthi", icon: "bi-flower1", roles: MANAGEMENT_ROLES },
      { id: "divyang", label: "Divyang", path: "/services/divyang", icon: "bi-universal-access", roles: MANAGEMENT_ROLES },
      { id: "health-care", label: "Health Care", path: "/services/health-care", icon: "bi-hospital", roles: MANAGEMENT_ROLES },
      { id: "emergency-relief", label: "Emergency Relief", path: "/services/emergency-relief", icon: "bi-life-preserver", roles: MANAGEMENT_ROLES },
      { id: "others", label: "Others", path: "/services/others", icon: "bi-three-dots", roles: MANAGEMENT_ROLES },
    ],
  },
  {
    id: "expenses", label: "Expenses", icon: "bi-wallet2",
    roles: MANAGEMENT_ROLES,
    children: [
      { id: "petty-cash", label: "Petty Cash", path: "/expenses/petty-cash", icon: "bi-cash-coin", roles: MANAGEMENT_ROLES },
      { id: "maintenance", label: "Maintenance", path: "/expenses/maintenance", icon: "bi-tools", roles: MANAGEMENT_ROLES },
      { id: "development", label: "Development", path: "/expenses/development", icon: "bi-building-gear", roles: MANAGEMENT_ROLES },
      { id: "new-assets", label: "New Assets", path: "/expenses/new-assets", icon: "bi-box-seam", roles: MANAGEMENT_ROLES },
      { id: "expense-requests", label: "Expense Requests", path: "/expenses/requests", icon: "bi-receipt", roles: MANAGEMENT_ROLES },
    ],
  },
  {
    id: "assets", label: "Assets", icon: "bi-boxes",
    roles: MANAGEMENT_ROLES,
    children: [
      { id: "assets-list", label: "Assets", path: "/assets", icon: "bi-box", roles: MANAGEMENT_ROLES },
      { id: "asset-disposal", label: "Disposal", path: "/assets/disposal", icon: "bi-trash3", roles: ADMIN_ROLES },
    ],
  },
  {
    id: "operations", label: "Operations", icon: "bi-kanban",
    roles: MANAGEMENT_ROLES,
    children: [
      { id: "facilities", label: "Facilities", path: "/operations/facilities", icon: "bi-buildings", roles: MANAGEMENT_ROLES },
      { id: "tasks", label: "Tasks", path: "/operations/tasks", icon: "bi-list-task", roles: STAFF_ROLES },
    ],
  },
  {
    id: "website", label: "Website", icon: "bi-globe2",
    roles: ADMIN_ROLES,
    children: [
      { id: "website-management", label: "Website", path: "/website", icon: "bi-window", roles: ADMIN_ROLES },
    ],
  },
];

export const NAVIGATION_ITEMS = NAVIGATION.flatMap((group) => group.children);
