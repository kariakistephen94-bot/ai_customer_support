import { FileText, Globe, Table, UploadCloud } from "lucide-react";
import { docs } from "@/lib/data";
import { Button, PageHeader } from "@/components/ui";

const icon = (t: string) => (t === "Website" ? Globe : t === "CSV" ? Table : FileText);

export default function KnowledgePage() {
  return (
    <>
      <PageHeader title="Knowledge base" subtitle="Your assistant only answers from what's here.">
        <Button variant="secondary">
          <Globe size={15} /> Add website
        </Button>
        <Button>
          <UploadCloud size={15} /> Upload files
        </Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ["Sources", "5"],
          ["Indexed chunks", "410"],
          ["Answer coverage", "91%"],
        ].map(([l, v]) => (
          <div key={l} className="card p-5">
            <p className="text-sm text-muted">{l}</p>
            <p className="mt-1 text-2xl font-semibold">{v}</p>
          </div>
        ))}
      </div>

      <div className="card mb-4 flex flex-col items-center rounded-2xl border-2 border-dashed border-border bg-raised px-6 py-10 text-center shadow-none">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <UploadCloud size={22} />
        </div>
        <p className="font-semibold">Drag and drop files here</p>
        <p className="mt-1 text-sm text-muted">PDF, Markdown, CSV, Docs · up to 25 MB each</p>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-raised text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-6 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Size</th>
              <th className="px-4 py-3 font-medium">Chunks</th>
              <th className="px-4 py-3 font-medium">Updated</th>
              <th className="px-6 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {docs.map((d) => {
              const Icon = icon(d.type);
              return (
                <tr key={d.name} className="transition hover:bg-raised">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-raised-2 text-muted">
                        <Icon size={17} />
                      </span>
                      <span className="font-medium">{d.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-soft">{d.type}</td>
                  <td className="px-4 py-4 text-soft">{d.size}</td>
                  <td className="px-4 py-4 text-soft">{d.chunks || "-"}</td>
                  <td className="px-4 py-4 text-soft">{d.updated}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        d.status === "Indexed" ? "bg-pos/10 text-pos" : "bg-warn/10 text-warn"
                      }`}
                    >
                      {d.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
