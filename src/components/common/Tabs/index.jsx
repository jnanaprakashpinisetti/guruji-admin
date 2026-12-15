import React from "react";
export default function Tabs({
  tabs = [],
  activeKey,
  onChange,
  className = "",
}) {
  const active = tabs.find((tab) => tab.key === activeKey);
  return (
    <div className={className}>
      <div className="admin-tabs" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeKey === tab.key}
            className={`admin-tab ${activeKey === tab.key ? "is-active" : ""}`}
            onClick={() => onChange?.(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="pt-3" role="tabpanel">
        {active?.content}
      </div>
    </div>
  );
}
