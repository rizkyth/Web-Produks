"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";

/** Tabel dengan pencarian. `text` menentukan kata yang dapat dicari pada tiap baris. */
export function AdminTable<T extends { id: string | number }>({
  rows,
  columns,
  text,
  render,
}: {
  rows: T[];
  columns: string[];
  text: (row: T) => string;
  render: (row: T) => React.ReactNode;
}) {
  const [query, setQuery] = useState("");
  const shown = rows.filter((row) => text(row).toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="min-w-0 space-y-4">
      <Input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cari…"
        aria-label="Cari di tabel"
        className="h-11 max-w-sm"
      />
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted">
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y [&_td]:px-4 [&_td]:py-2.5">
            {shown.map((row) => (
              <tr key={row.id}>{render(row)}</tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="p-8 text-center text-muted-foreground">Tidak ada data.</p>}
      </div>
    </div>
  );
}
