import React from "react";
import Breadcrumbs from "../Breadcrumbs/Breadcrumbs.jsx";
export default function PageHeader({ title, subtitle, breadcrumbs, actions }) {
  return (
    <div className="admin-page__header">
      <div>
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <h1 className="admin-page__title">{title}</h1>
        {subtitle && <p className="admin-page__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="admin-toolbar">{actions}</div>}
    </div>
  );
}
