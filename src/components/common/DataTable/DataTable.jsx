import React from "react";
import EmptyState from "../EmptyState/EmptyState.jsx";
import Loader from "../../feedback/Loader/Loader.jsx";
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
    <div className="admin-table-wrap">
      <table className={`admin-table ${className}`}>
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
                className={onRowClick ? "admin-table__clickable" : ""}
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
                className="admin-table__empty"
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
