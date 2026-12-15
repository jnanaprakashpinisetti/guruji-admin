import React from "react";
import EmptyState from "../EmptyState";
import Loader from "../../feedback/Loader";
export default function DataTable({
  columns = [],
  data = [],
  rowKey = "id",
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "Try changing your search or filters.",
  onRowClick,
  className = "",
}) {
  if (loading) return <Loader label="Loading records..." />;
  return (
    <div className="soms-table-wrap">
      <table className={`soms-table ${className}`}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                style={col.width ? { width: col.width } : undefined}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length ? (
            data.map((row, index) => (
              <tr
                key={row[rowKey] ?? index}
                onClick={() => onRowClick?.(row)}
                className={onRowClick ? "soms-table__clickable" : ""}
              >
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render
                      ? col.render(row[col.key], row, index)
                      : row[col.key] ?? "—"}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={Math.max(columns.length, 1)}
                className="soms-table__empty"
              >
                <EmptyState title={emptyTitle} description={emptyDescription} />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
