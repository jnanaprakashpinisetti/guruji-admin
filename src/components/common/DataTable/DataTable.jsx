import React, { useMemo, useState } from "react";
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
  pageSize = 10,
  pagination = true,
  sortable = true,
}) {
  const [sort, setSort] = useState({ key: "", direction: "asc" });
  const [page, setPage] = useState(1);
  const sortedData = useMemo(() => {
    if (!sort.key) return data;
    const column = columns.find((item) => item.key === sort.key);
    if (column?.sort === false) return data;
    return [...data].sort((a, b) => {
      const left = column?.sortValue ? column.sortValue(a) ?? "" : a[sort.key] ?? "";
      const right = column?.sortValue ? column.sortValue(b) ?? "" : b[sort.key] ?? "";
      const result =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : String(left).localeCompare(String(right), undefined, {
              numeric: true,
              sensitivity: "base",
            });
      return sort.direction === "asc" ? result : -result;
    });
  }, [data, sort, columns]);
  const totalPages =
    pagination && pageSize > 0
      ? Math.max(1, Math.ceil(sortedData.length / pageSize))
      : 1;
  const currentPage = Math.min(page, totalPages);
  const visibleRows =
    pagination && pageSize > 0
      ? sortedData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
      : sortedData;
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
                className={col.width ? `admin-table__column admin-table__column--${String(col.width).replace(/[^a-zA-Z0-9]/g, "")}` : undefined}
              >
                {sortable && col.sort !== false ? (
                  <button
                    type="button"
                    className="admin-table__sort"
                    onClick={() => {
                      setSort((old) => ({
                        key: col.key,
                        direction:
                          old.key === col.key && old.direction === "asc"
                            ? "desc"
                            : "asc",
                      }));
                      setPage(1);
                    }}
                  >
                    {col.header}
                    <span aria-hidden="true" className="ms-1">
                      {sort.key === col.key
                        ? sort.direction === "asc"
                          ? "↑"
                          : "↓"
                        : "↕"}
                    </span>
                  </button>
                ) : (
                  col.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visibleRows.length ? (
            visibleRows.map((row, index) => (
              <tr
                key={row[rowKey] ?? index}
                onClick={() => onRowClick?.(row)}
                onKeyDown={(event) => {
                  if (onRowClick && event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
                    event.preventDefault();
                    onRowClick(row);
                  }
                }}
                tabIndex={onRowClick ? 0 : undefined}
                aria-label={onRowClick ? "Open row details" : undefined}
                className={onRowClick ? "admin-table__clickable" : ""}
              >
                {columns.map((col) => (
                  <td key={col.key} onClick={(event) => { if (event.target.closest("button, a, input, select, label")) event.stopPropagation(); }}>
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
      {pagination && sortedData.length > pageSize && (
        <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap p-2">
          <small className="text-muted">
            Showing {(currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, sortedData.length)} of{" "}
            {sortedData.length}
          </small>
          <div className="d-flex gap-2 align-items-center">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              disabled={currentPage <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              Previous
            </button>
            <small className="text-muted">
              Page {currentPage} of {totalPages}
            </small>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
