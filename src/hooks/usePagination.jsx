import { useMemo, useState } from "react";
import { DEFAULT_PAGE_SIZE } from "../utils/constants";
export default function usePagination(
  items = [],
  initialPageSize = DEFAULT_PAGE_SIZE
) {
  const [page, setPage] = useState(1),
    [pageSize, setPageSize] = useState(initialPageSize);
  const total = items.length,
    totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = useMemo(
    () => items.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [items, currentPage, pageSize]
  );
  return {
    page: currentPage,
    pageSize,
    total,
    totalPages,
    pageItems,
    setPage: (p) => setPage(Math.max(1, Math.min(Number(p), totalPages))),
    setPageSize: (size) => {
      setPage(1);
      setPageSize(Number(size));
    },
    nextPage: () => setPage((p) => Math.min(p + 1, totalPages)),
    previousPage: () => setPage((p) => Math.max(1, p - 1)),
  };
}
