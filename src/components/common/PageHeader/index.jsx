import React from "react";
import Breadcrumbs from "../Breadcrumbs";
export default function PageHeader({ title, subtitle, breadcrumbs, actions }) {
  return (
    <div className="soms-page__header">
      <div>
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <h1 className="soms-page__title">{title}</h1>
        {subtitle && <p className="soms-page__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="soms-toolbar">{actions}</div>}
    </div>
  );
}
