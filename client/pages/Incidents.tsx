import TopNav from "@/components/app/TopNav";
import { Card, CardBody, CardHeader } from "@/components/app/Card";
import { Table, THead, TR, TH, TD } from "@/components/app/Table";
import { Link, useNavigate } from "react-router-dom";

export default function Incidents() {
  const navigate = useNavigate();
  const data = [
    { id: "INC-2024-045", title: "Phishing → Data Exfiltration Chain", sev: "High", chips: ["O365", "DLP", "XDR"] },
    { id: "INC-2024-046", title: "Lateral Movement Detection", sev: "Medium", chips: ["FW", "XDR"] },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(221,28%,12%)] via-[hsl(220,26%,11%)] to-[hsl(220,24%,10%)] text-foreground">
      <TopNav />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-lg font-semibold">Top Correlated Incidents</h1>
          <div>
            <button onClick={() => navigate(-1)} className="inline-flex items-center rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20">Back</button>
          </div>
        </div>

        <Card>
          <CardHeader title={<div className="flex items-center gap-2">Top Correlated Incidents</div>} />
          <CardBody>
            <Table>
              <THead>
                <TR>
                  <TH>Incident ID</TH>
                  <TH>Title</TH>
                  <TH>Severity</TH>
                  <TH>Sources</TH>
                  <TH>Actions</TH>
                </TR>
              </THead>
              <tbody>
                {data.map((r) => (
                  <TR key={r.id}>
                    <TD className="font-mono">{r.id}</TD>
                    <TD className="text-sm">{r.title}</TD>
                    <TD><span className={`rounded-md px-2 py-0.5 text-xs ${r.sev === 'High' ? 'bg-red-500/10 border border-red-500/30 text-red-300' : 'bg-amber-500/10 border border-amber-500/30 text-amber-300'}`}>{r.sev}</span></TD>
                    <TD className="flex gap-2">
                      {r.chips.map(c => <span key={c} className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-xs text-cyan-300">{c}</span>)}
                    </TD>
                    <TD>
                      <Link to={`/incident/${r.id}`} className="inline-flex items-center rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20">View</Link>
                    </TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          </CardBody>
        </Card>
      </main>
    </div>
  );
}
