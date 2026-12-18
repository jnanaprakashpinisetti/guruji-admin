import React from "react";
import "./AdminDashboardOverview.scss";

const summary = [
  ["Total Donations", "₹12.84L", "+12.8%", "bi-heart-fill", "gold", "Compared with last month"],
  ["Registered Donors", "1,248", "+8.4%", "bi-people-fill", "blue", "Across all donation types"],
  ["Active Users", "86", "+4.2%", "bi-person-check-fill", "green", "Admins, staff & volunteers"],
  ["Petty Cash Balance", "₹48,250", "Healthy", "bi-wallet2", "purple", "Illustrative available balance"],
];
const trend = [
  ["Jul", 4.2], ["Aug", 5.1], ["Sep", 4.7], ["Oct", 6.4], ["Nov", 7.1], ["Dec", 8.6],
];
const services = [
  ["Annadhana", "Meals served", "4,250", 88, "bi-cup-hot"],
  ["Swarga Prapthi", "Families supported", "18", 56, "bi-flower1"],
  ["Girl Baby Assistance", "Baby kits provided", "34", 72, "bi-gift"],
  ["Divyang Assistance", "Equipment distributed", "12", 42, "bi-universal-access"],
];
const modules = [
  ["Donations", "Donor records, contributions & certificates", "1,248 donors", "bi-heart-pulse", "gold"],
  ["Users", "Accounts, roles & access permissions", "86 accounts", "bi-people", "blue"],
  ["Petty Cash", "Daily cash inflow, expenses & balance", "₹48,250 balance", "bi-wallet2", "green"],
  ["Services", "Welfare programmes & beneficiary support", "6 active services", "bi-hands", "purple"],
  ["Devotees", "Devotee profiles & community information", "2,460 profiles", "bi-person-hearts", "blue"],
  ["Staff", "Employee details, attendance & payroll", "42 employees", "bi-person-badge", "green"],
  ["Volunteers", "Volunteer profiles & participation", "142 volunteers", "bi-people-fill", "gold"],
  ["Events", "Upcoming programmes & event coordination", "3 upcoming", "bi-calendar-event", "purple"],
  ["Darshana", "Darshana bookings, QR & visit records", "860 this month", "bi-qr-code", "blue"],
  ["Expenses", "Operational spending & approvals", "₹3.42L this month", "bi-receipt", "gold"],
  ["Assets", "Inventory, equipment & asset register", "328 assets", "bi-box-seam", "green"],
  ["Operations", "Daily administration & task monitoring", "24 open tasks", "bi-gear", "purple"],
  ["Website", "Public content & website information", "12 published pages", "bi-globe2", "blue"],
];
const activity = [
  ["Donation recorded", "DON-248 · Monthly contribution", "Admin User", "Today, 10:42 AM", "bi-heart-fill", "gold"],
  ["New volunteer registered", "VOL-142 · Community support", "HR Team", "Today, 09:18 AM", "bi-person-plus-fill", "blue"],
  ["Petty cash expense added", "Office supplies · ₹2,450", "Finance Team", "Yesterday, 04:35 PM", "bi-wallet2", "green"],
  ["Service assistance completed", "Divyang assistance · Wheelchair", "Service Coordinator", "Yesterday, 11:20 AM", "bi-universal-access", "purple"],
];
const events = [
  ["22", "DEC", "Monthly Annadhana Seva", "Main Hall · 10:00 AM", "Planning"],
  ["25", "DEC", "Community Welfare Camp", "Community Centre · 09:30 AM", "Confirmed"],
  ["01", "JAN", "New Year Special Darshana", "Temple Premises · 06:00 AM", "Confirmed"],
];

function Heading({ title, subtitle, action }) {
  return <div className="admin-overview__heading"><div><h2>{title}</h2><p>{subtitle}</p></div>{action && <span>{action}</span>}</div>;
}

export default function AdminDashboardOverview() {
  const maxTrend = Math.max(...trend.map(([, value]) => value));
  return <div className="admin-overview">
    <div className="admin-overview__banner">
      <span className="admin-overview__banner-icon"><i className="bi bi-stars" /></span>
      <div><strong>Administration at a glance</strong><p>Explore the organisation's key activities, services and operational health.</p></div>
      <span className="admin-overview__demo-tag">STATIC DEMO DATA</span>
    </div>

    <div className="row g-3">
      {summary.map(([label, value, change, icon, tone, caption]) => <div className="col-12 col-sm-6 col-xxl-3" key={label}>
        <article className="admin-overview__stat">
          <div className="admin-overview__stat-top"><span>{label}</span><i className={`bi ${icon} tone-${tone}`} /></div>
          <strong>{value}</strong><div className="admin-overview__stat-bottom"><b className={`tone-${tone}`}>{change}</b><span>{caption}</span></div>
        </article>
      </div>)}
    </div>

    <div className="row g-3 mt-1">
      <div className="col-12 col-xl-8"><section className="admin-overview__panel">
        <Heading title="Donation overview" subtitle="Illustrative contribution trend · Last 6 months" action="Jul – Dec 2026" />
        <div className="admin-overview__chart-total"><div><span>Total contributions</span><strong>₹12,84,500</strong></div><b><i className="bi bi-graph-up-arrow" /> 12.8% growth</b></div>
        <div className="admin-overview__chart">
          <div className="admin-overview__y-axis"><span>₹10L</span><span>₹7.5L</span><span>₹5L</span><span>₹2.5L</span><span>₹0</span></div>
          <div className="admin-overview__plot"><div className="admin-overview__grid">{[1,2,3,4,5].map(n => <i key={n} />)}</div>
            <div className="admin-overview__bars">{trend.map(([month, value]) => <div className="admin-overview__bar-col" key={month}><small>{value.toFixed(1)}L</small><div className="admin-overview__bar-track"><i className={month === "Dec" ? "is-highlight" : ""} style={{height:`${value / maxTrend * 100}%`}} /></div><span>{month}</span></div>)}</div>
          </div>
        </div>
      </section></div>
      <div className="col-12 col-xl-4"><section className="admin-overview__panel h-100">
        <Heading title="Donation sources" subtitle="Contribution mix by type" />
        <div className="admin-overview__donut"><div><strong>₹12.8L</strong><span>Total</span></div></div>
        <div className="admin-overview__legend">
          <div><i className="dot-gold" /><span>One-time</span><b>₹6.2L</b><small>48%</small></div>
          <div><i className="dot-blue" /><span>Monthly</span><b>₹4.1L</b><small>32%</small></div>
          <div><i className="dot-purple" /><span>Yearly</span><b>₹2.5L</b><small>20%</small></div>
        </div>
      </section></div>
    </div>

    <div className="row g-3 mt-1">
      <div className="col-12 col-xl-7"><section className="admin-overview__panel h-100">
        <Heading title="Welfare & services impact" subtitle="Illustrative service delivery summary" action="This year" />
        <div className="admin-overview__services">{services.map(([name, label, count, percent, icon]) => <div className="admin-overview__service" key={name}>
          <span className="admin-overview__service-icon"><i className={`bi ${icon}`} /></span><div className="admin-overview__service-content"><div><b>{name}</b><strong>{count}</strong></div><div className="admin-overview__progress"><i style={{width:`${percent}%`}} /></div><small>{label}</small></div>
        </div>)}</div>
      </section></div>
      <div className="col-12 col-xl-5"><section className="admin-overview__panel h-100">
        <Heading title="Petty cash snapshot" subtitle="Illustrative monthly finance summary" />
        <div className="admin-overview__cash"><span>Available balance</span><strong>₹48,250</strong><small><i className="bi bi-check-circle-fill" /> Within planned limit</small></div>
        <div className="admin-overview__cash-item"><span>Cash received</span><b>₹1,25,000</b><div><i className="income" style={{width:"88%"}} /></div></div>
        <div className="admin-overview__cash-item"><span>Expenses paid</span><b>₹76,750</b><div><i className="expense" style={{width:"54%"}} /></div></div>
        <p className="admin-overview__note"><i className="bi bi-info-circle" /> Demo figures only. Live cashbook integration will be added later.</p>
      </section></div>
    </div>

    <section className="admin-overview__modules"><Heading title="Module overview" subtitle="A quick snapshot across the administration menu" action="13 modules" />
      <div className="row g-3">{modules.map(([title, description, metric, icon, tone]) => <div className="col-12 col-sm-6 col-xl-4 col-xxl-3" key={title}>
        <article className="admin-overview__module"><span className={`admin-overview__module-icon tone-bg-${tone}`}><i className={`bi ${icon}`} /></span><div><b>{title}</b><p>{description}</p><strong>{metric}</strong></div><i className="bi bi-arrow-up-right module-arrow" /></article>
      </div>)}</div>
    </section>

    <div className="row g-3 mt-1">
      <div className="col-12 col-xl-7"><section className="admin-overview__panel h-100">
        <Heading title="Recent activity" subtitle="Sample activity feed across modules" action="Sample feed" />
        <div className="admin-overview__activity">{activity.map(([title, desc, by, time, icon, tone]) => <div className="admin-overview__activity-row" key={title}>
          <span className={`activity-icon tone-bg-${tone}`}><i className={`bi ${icon}`} /></span><div><b>{title}</b><p>{desc}</p><small>By {by}</small></div><time>{time}</time>
        </div>)}</div>
      </section></div>
      <div className="col-12 col-xl-5"><section className="admin-overview__panel h-100">
        <Heading title="Upcoming events" subtitle="Sample programme calendar" />
        <div className="admin-overview__events">{events.map(([day, month, title, meta, status]) => <div className="admin-overview__event" key={title}>
          <span className="event-date"><b>{day}</b><small>{month}</small></span><div><b>{title}</b><small>{meta}</small></div><em className={status === "Confirmed" ? "confirmed" : ""}>{status}</em>
        </div>)}</div>
      </section></div>
    </div>
    <p className="admin-overview__disclaimer"><i className="bi bi-info-circle" /> All figures, charts, activities and module metrics are static sample data for presentation only. This dashboard is not connected to Firebase and will be replaced with live data in a future phase.</p>
  </div>;
}
