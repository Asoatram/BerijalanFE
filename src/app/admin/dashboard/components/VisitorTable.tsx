import Link from "next/link";
import type { VisitorRow } from "../types";

const searchIconUrl = "https://www.figma.com/api/mcp/asset/5af2a863-221a-4800-8fce-bd0d4ae68b81";

type VisitorTableProps = {
  onPageChange: (page: number) => void;
  onQueryChange: (value: string) => void;
  onRiskLevelChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  page: number;
  query: string;
  riskLevel: string;
  rows: VisitorRow[];
  status: string;
  totalPages: number;
  totalRecords: number;
};

function statusPill(status: VisitorRow["status"], riskLevel: VisitorRow["riskLevel"]) {
  if (riskLevel === "HIGH") {
    return "bg-[#4e2013] text-white";
  }

  if (status === "ACTIVE") {
    return "bg-[#afefdd] text-[#065043]";
  }

  return "bg-[#e1e3e4] text-[#3f4945]";
}

export function VisitorTable({
  onPageChange,
  onQueryChange,
  onRiskLevelChange,
  onStatusChange,
  page,
  query,
  riskLevel,
  rows,
  status,
  totalPages,
  totalRecords,
}: VisitorTableProps) {
  const safeTotalPages = Math.max(totalPages, 1);
  const safeCurrentPage = Math.min(Math.max(page, 1), safeTotalPages);

  const maxVisiblePages = 3;
  let startPage = Math.max(1, safeCurrentPage - Math.floor(maxVisiblePages / 2));
  const endPage = Math.min(safeTotalPages, startPage + maxVisiblePages - 1);
  startPage = Math.max(1, endPage - maxVisiblePages + 1);

  const visiblePages = Array.from({ length: endPage - startPage + 1 }, (_, index) => startPage + index);

  return (
    <section className="overflow-hidden rounded-[8px] bg-white">
      <div className="flex flex-col gap-4 border-b border-[#e7e8e9] p-6 xl:flex-row xl:items-center xl:justify-between xl:p-8">
        <div className="flex flex-1 flex-col gap-3 lg:flex-row">
          <label className="relative lg:min-w-[260px] lg:max-w-[320px] lg:flex-1">
            <img alt="Search" className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2" src={searchIconUrl} />
            <input
              className="h-11 w-full rounded-[4px] bg-[#e7e8e9] pl-12 pr-4 text-sm text-[#191c1d] outline-none placeholder:text-[#6b7280]"
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Filter by name or NIK..."
              value={query}
            />
          </label>
          <select
            className="h-11 rounded-[4px] bg-[#e7e8e9] px-4 text-sm text-[#191c1d] outline-none lg:min-w-[186px]"
            onChange={(event) => onStatusChange(event.target.value)}
            value={status}
          >
            <option value="ALL">Status: All</option>
            <option value="ACTIVE">Status: Active</option>
            <option value="CHECKED_OUT">Status: Checked Out</option>
          </select>
          <select
            className="h-11 rounded-[4px] bg-[#e7e8e9] px-4 text-sm text-[#191c1d] outline-none lg:min-w-[186px]"
            onChange={(event) => onRiskLevelChange(event.target.value)}
            value={riskLevel}
          >
            <option value="ALL">Risk: All</option>
            <option value="LOW">Risk: Low</option>
            <option value="MEDIUM">Risk: Medium</option>
            <option value="HIGH">Risk: High</option>
            <option value="UNKNOWN">Risk: Unknown</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[960px] w-full">
          <thead className="bg-[#f3f4f5]">
            <tr className="text-left text-[10px] font-bold uppercase tracking-[2px] text-[#3f4945]">
              <th className="px-8 py-6">Visitor Name</th>
              <th className="px-8 py-6">NIK / ID Number</th>
              <th className="px-8 py-6">Purpose of Visit</th>
              <th className="px-8 py-6">Check-in Time</th>
              <th className="px-8 py-6 text-center">Status</th>
              <th className="px-8 py-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr className="border-b border-[#f1f3f4]" key={row.visitorId}>
                <td className="px-8 py-5">
                  <p className="text-base font-bold text-[#191c1d]">{row.name}</p>
                  <p className="text-xs font-medium text-[#3f4945]">{row.email}</p>
                </td>
                <td className="px-8 py-5 font-mono text-xs tracking-[0.6px] text-[#707975]">{row.nik}</td>
                <td className="px-8 py-5 text-sm font-medium text-[#191c1d]">{row.purpose}</td>
                <td className="px-8 py-5 text-sm font-medium text-[#191c1d]">{row.checkinTime}</td>
                <td className="px-8 py-5 text-center">
                  <span className={`rounded-[12px] px-3 py-1 text-[10px] font-bold uppercase tracking-[1px] ${statusPill(row.status, row.riskLevel)}`}>
                    {row.riskLevel === "HIGH"
                      ? "High Risk"
                      : row.status === "CHECKED_OUT"
                        ? "Checked Out"
                        : row.status.replace("_", " ")}
                  </span>
                </td>
                <td className="px-8 py-5 text-right">
                  <Link
                    className="inline-flex h-9 min-w-12 items-center justify-center rounded-[4px] bg-[#e7e8e9] px-3 text-base font-bold leading-none text-[#191c1d] transition hover:bg-[#dadddf]"
                    href={`/admin/visitors/${row.sessionId}`}
                  >
                    ...
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-[#e7e8e9] px-8 py-6 text-xs text-[#3f4945]">
        <p>Showing {rows.length} of {totalRecords} visitor records</p>
        <div className="flex items-center gap-2">
          <button
            className="px-2 py-1 disabled:opacity-50"
            disabled={safeCurrentPage <= 1}
            onClick={() => onPageChange(safeCurrentPage - 1)}
            type="button"
          >
            ‹
          </button>
          {visiblePages.map((visiblePage) => (
            <button
              className={visiblePage === safeCurrentPage ? "rounded-[2px] bg-[#00342b] px-3 py-2 text-white" : "px-3 py-2"}
              key={visiblePage}
              onClick={() => onPageChange(visiblePage)}
              type="button"
            >
              {visiblePage}
            </button>
          ))}
          <button
            className="px-2 py-1 disabled:opacity-50"
            disabled={safeCurrentPage >= safeTotalPages}
            onClick={() => onPageChange(safeCurrentPage + 1)}
            type="button"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
