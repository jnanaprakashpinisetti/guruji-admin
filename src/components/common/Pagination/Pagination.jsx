import React from "react";
import Button from "../Button/Button.jsx";
export default function Pagination({
  page = 1,
  pageSize = 10,
  total = 0,
  onPageChange,
  siblingCount = 1,
}) {
  const pages = Math.max(1, Math.ceil(total / Math.max(1, pageSize))),
    current = Math.min(Math.max(1, page), pages);
  const from = Math.max(1, current - siblingCount),
    to = Math.min(pages, current + siblingCount);
  const visible = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const start = total ? (current - 1) * pageSize + 1 : 0,
    end = Math.min(current * pageSize, total);
  return (
    <div className="admin-pagination">
      <small className="admin-help">
        Showing {start}–{end} of {total}
      </small>
      <div className="d-flex gap-1 align-items-center">
        <Button
          size="sm"
          variant="secondary"
          disabled={current <= 1}
          onClick={() => onPageChange?.(current - 1)}
        >
          Previous
        </Button>
        {from > 1 && (
          <>
            <Button size="sm" variant="ghost" onClick={() => onPageChange?.(1)}>
              1
            </Button>
            {from > 2 && <span>…</span>}
          </>
        )}
        {visible.map((p) => (
          <Button
            key={p}
            size="sm"
            variant={p === current ? "primary" : "ghost"}
            onClick={() => onPageChange?.(p)}
          >
            {p}
          </Button>
        ))}
        {to < pages && (
          <>
            {to < pages - 1 && <span>…</span>}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onPageChange?.(pages)}
            >
              {pages}
            </Button>
          </>
        )}
        <Button
          size="sm"
          variant="secondary"
          disabled={current >= pages}
          onClick={() => onPageChange?.(current + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
