import React from "react";
export default function SectionHeader({ title, description, actions }) {
  return (
    <div className="soms-section-header">
      <div>
        <h2 className="section-title mb-0">{title}</h2>
        {description && <p className="soms-help mt-1 mb-0">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
