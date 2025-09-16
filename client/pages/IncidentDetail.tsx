import TopNav from "@/components/app/TopNav";
import { Card, CardBody, CardHeader } from "@/components/app/Card";
import { Pill, SeverityBadge } from "@/components/app/Badges";
import { Table, TD, TH, THead, TR } from "@/components/app/Table";
import { useParams, Link, useNavigate } from "react-router-dom";

export default function IncidentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(221,28%,12%)] via-[hsl(220,26%,11%)] to-[hsl(220,24%,10%)] text-foreground">
      <TopNav />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-cyan-400" />
            <h1 className="text-lg font-semibold tracking-wide">Incident Correlation - {id ?? "INC-2025-001234"}</h1>
          </div>
          <div className="flex items-center gap-3">
            <Pill color="amber" className="hidden sm:inline-flex">
              <span className="inline-flex h-2 w-2 rounded-full bg-amber-400" /> SLA: 00:12:45
            </Pill>
            <button onClick={() => navigate(-1)} className="inline-flex items-center rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20">Back</button>
          </div>
        </div>

        {/* Summary ribbon */}
        <div className="rounded-xl p-[1px] bg-gradient-to-r from-cyan-500/40 to-fuchsia-500/40">
          <div className="rounded-[0.70rem] bg-card/70 border border-border/60">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4">
              <SummaryItem label="Incident ID" value={id ?? "INC-2025-001234"} mono />
              <SummaryItem label="Related Alerts" value={<span className="font-semibold">4</span>} />
              <SummaryItem label="Risk Score" value={<SeverityBadge level="High" />} />
              <SummaryItem label="AI Confidence" value={<span className="text-emerald-400 font-semibold">94%</span>} />
              <SummaryItem label="Duration" value={<span className="tabular-nums">00:05:32</span>} />
            </div>
          </div>
        </div>

        {/* AI Incident Analysis */}
        <Card>
          <CardHeader title={<div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-fuchsia-400"/> AI Incident Analysis</div>} />
          <CardBody>
            <div className="flex items-start justify-between gap-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                This appears to be a <span className="rounded bg-red-500/20 px-1">phishing campaign leading to data exfiltration attempt</span>. The attack began with a malicious email containing a weaponized PDF attachment sent to a finance department user. Upon execution, the malware established command and control communication and attempted to exfiltrate sensitive financial data. The incident was successfully contained by automated EDR response and firewall blocking rules.
              </p>
              <Pill color="emerald">High Confidence</Pill>
            </div>
          </CardBody>
        </Card>

        {/* Graph + Timeline */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader title={<div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-cyan-400"/> Correlation Graph</div>} />
            <CardBody className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <MiniPanel title="Entities" items={["john.doe@company.com","192.168.1.100","WS-FINANCE-05"]} />
                <MiniPanel title="Attack Vector" items={["Phishing Email","Malicious Attachment","Data Exfiltration"]} warn />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={<div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-400"/> Event Timeline</div>} />
            <CardBody className="space-y-4">
              {[
                {t:"14:30:15", name:"Email Received", color:"bg-amber-400"},
                {t:"14:32:02", name:"Attachment Opened", color:"bg-fuchsia-400"},
                {t:"14:32:35", name:"Process Execution", color:"bg-amber-400"},
                {t:"14:33:20", name:"Data Exfiltration", color:"bg-emerald-400"},
                {t:"14:33:43", name:"Network Block", color:"bg-cyan-400"},
                {t:"14:36:47", name:"Incident Created", color:"bg-indigo-400"},
              ].map((e)=> (
                <div key={e.t} className="flex items-start gap-3">
                  <span className={`mt-1 inline-flex h-2 w-2 rounded-full ${e.color}`} />
                  <div>
                    <div className="text-sm font-semibold">{e.name}</div>
                    <div className="text-xs text-muted-foreground">{e.t} UTC</div>
                  </div>
                </div>
              ))}
              <div className="rounded-lg border border-border/60 bg-secondary/20 p-3">
                <div className="text-sm font-semibold mb-1">Impact Assessment</div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-300">Finance Records</span>
                  <span className="rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-red-300">High</span>
                </div>
              </div>
            </CardBody>
          </Card>
        </section>

        {/* Correlated Alerts table */}
        <section>
          <Card>
            <CardHeader title={<div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-cyan-400"/> Correlated Alerts</div>} />
            <CardBody>
              <Table>
                <THead>
                  <TR>
                    <TH>Alert ID</TH>
                    <TH>Source</TH>
                    <TH>Severity</TH>
                    <TH>Description</TH>
                    <TH>Time</TH>
                    <TH>Status</TH>
                  </TR>
                </THead>
                <tbody>
                  {[
                    {id:"ALT-2025-001234", src:"O365", sev:"Medium", desc:"Suspicious email received", time:"14:30:15", status:"Received"},
                    {id:"ALT-2025-001235", src:"DLP", sev:"High", desc:"Data exfiltration attempt detected", time:"14:33:40", status:"Blocked"},
                  ].map((r)=> (
                    <TR key={r.id}>
                      <TD className="font-mono"><Link to={`/alert/${r.id}`} className="underline decoration-cyan-500/40 hover:text-cyan-300">{r.id}</Link></TD>
                      <TD>
                        <span className="rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-xs text-indigo-300">{r.src}</span>
                      </TD>
                      <TD><SeverityBadge level={r.sev as any}/></TD>
                      <TD className="text-sm text-muted-foreground">{r.desc}</TD>
                      <TD className="tabular-nums text-muted-foreground">{r.time}</TD>
                      <TD className="text-emerald-300">{r.status}</TD>
                    </TR>
                  ))}
                </tbody>
              </Table>
            </CardBody>
          </Card>
        </section>
      </main>
    </div>
  );
}

function SummaryItem({ label, value, mono }: { label: string; value: any; mono?: boolean }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      {typeof value === "string" ? (
        <div className={`text-sm ${mono ? "font-mono" : "font-semibold"}`}>{value}</div>
      ) : (
        value
      )}
    </div>
  );
}

function Node({ label, className = "", color = "bg-cyan-400" }: { label: string; className?: string; color?: string }) {
  return (
    <div className={`absolute ${className}`}>
      <div className={`mx-auto h-10 w-10 rounded-full ${color} opacity-90`} />
      <div className="mt-1 text-center text-[10px] text-muted-foreground">{label}</div>
    </div>
  );
}

function CenterNode({ label }: { label: string }) {
  return (
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
      <div className="h-16 w-16 rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 shadow-inner" />
      <div className="mt-1 text-center text-sm font-semibold">{label}</div>
    </div>
  );
}

function MiniPanel({ title, items, warn }: { title: string; items: string[]; warn?: boolean }) {
  return (
    <div className={`rounded-lg border p-3 ${warn ? "border-red-500/30 bg-red-500/10" : "border-border/60 bg-secondary/20"}`}>
      <div className="text-sm font-semibold mb-2">{title}</div>
      <ul className="text-xs text-muted-foreground space-y-1">
        {items.map((i)=> (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}
