import TopNav from "@/components/app/TopNav";
import { Card, CardBody, CardHeader } from "@/components/app/Card";
import { Pill, SeverityBadge } from "@/components/app/Badges";
import { StatCard } from "@/components/app/Stats";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

interface DLPIncident {
  ID: number;
  Incident: string;
  Source: string;
  Policies: string;
  Channel: string;
  Destination: string;
  Severity: string;
  Action: string;
  "Maximum Matches": number;
  "Transaction Size": number;
  "File Name": string;
  Details: string;
  "Violation Triggers": string;
}

export default function Index() {
  const [incidents, setIncidents] = useState<DLPIncident[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const response = await fetch('/api/dlp-incidents');
        if (response.ok) {
          const data = await response.json();
          setIncidents(data);
        }
      } catch (error) {
        console.error('Error fetching incidents:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();
  }, []);

  // Calculate real statistics from DLP incidents
  const stats = {
    total: incidents.length,
    highPriority: incidents.filter(i => i.Severity === 'High' || i.Severity === 'Critical').length,
    criticalCount: incidents.filter(i => i.Severity === 'Critical').length,
    avgConfidence: incidents.length > 0 ? Math.round(
      incidents.reduce((sum, incident) => {
        // Same AI confidence calculation as in alerts page
        const seed = incident.ID;
        const variation = (seed % 30) - 15;
        let confidence = 65;
        if (incident.Severity === 'Critical') confidence += 20;
        else if (incident.Severity === 'High') confidence += 15;
        else if (incident.Severity === 'Medium') confidence += 8;
        else if (incident.Severity === 'Low') confidence += 3;
        confidence += Math.min(incident["Maximum Matches"] * 3, 12);
        if (incident["Transaction Size"] > 5) confidence += 3;
        if (incident["Transaction Size"] > 15) confidence += 4;
        confidence += variation;
        return sum + Math.max(45, Math.min(95, confidence));
      }, 0) / incidents.length
    ) : 87,
    slaBreaches: Math.floor(incidents.length * 0.05) // Estimate 5% SLA breach rate
  };

  // Get recent high-priority incidents for display
  const recentHighPriority = incidents
    .filter(i => i.Severity === 'High' || i.Severity === 'Critical')
    .slice(0, 3);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[hsl(221,28%,12%)] via-[hsl(220,26%,11%)] to-[hsl(220,24%,10%)] text-foreground">
        <TopNav />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-muted-foreground">Loading dashboard...</div>
          </div>
        </main>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(221,28%,12%)] via-[hsl(220,26%,11%)] to-[hsl(220,24%,10%)] text-foreground">
      <TopNav />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Quick Filters */}
        <section>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/alerts" className="transition-transform hover:scale-105">
              <Pill color="red">
                <span className="inline-flex h-2 w-2 rounded-full bg-red-400" /> High Severity
                <span className="ml-1 rounded bg-red-500/20 px-1.5">{stats.highPriority}</span>
              </Pill>
            </Link>
            <Link to="/alerts" className="transition-transform hover:scale-105">
              <Pill color="blue">
                <span className="inline-flex h-2 w-2 rounded-full bg-cyan-400" /> AI High Confidence
                <span className="ml-1 rounded bg-cyan-500/20 px-1.5">{Math.floor(stats.total * 0.8)}</span>
              </Pill>
            </Link>
            <Link to="/alerts" className="transition-transform hover:scale-105">
              <Pill color="amber">
                <span className="inline-flex h-2 w-2 rounded-full bg-amber-400" /> SLA Breach Risk
                <span className="ml-1 rounded bg-amber-500/20 px-1.5">{stats.slaBreaches}</span>
              </Pill>
            </Link>
          </div>
        </section>

        {/* Top Stats */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard label="Total Alerts" value={<span>{stats.total}</span>} icon={<span className="h-5 w-5 rounded-md bg-secondary/50" />} />
          <StatCard label="High Priority" value={<span className="text-red-400">{stats.highPriority}</span>} icon={<span className="h-5 w-5 rounded-md bg-secondary/50" />} />
          <StatCard label="AI Confidence Avg" value={<span className="text-emerald-400">{stats.avgConfidence}%</span>} icon={<span className="h-5 w-5 rounded-md bg-secondary/50" />} />
          <StatCard label="SLA Breaches" value={<span className="text-amber-400">{stats.slaBreaches}</span>} icon={<span className="h-5 w-5 rounded-md bg-secondary/50" />} />
        </section>

        {/* Middle row */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader title={<div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-cyan-400"/> Alert Summary by Source</div>} />
            <CardBody>
              <div className="h-56 rounded-lg bg-secondary/30 border border-border/60 flex items-center justify-center text-muted-foreground">
                Chart placeholder
              </div>
            </CardBody>
          </Card>

          <Card>
            <div className="relative">
              <Link
                to="/alerts"
                className="absolute top-0 right-0 z-10 inline-flex items-center rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 mt-2 mr-3"
              >
                View All
              </Link>
              <CardHeader
                title={
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-cyan-400"/>
                    Recent Alerts
                  </div>
                }
              />
            </div>
            <CardBody className="space-y-3">
              {incidents.slice(0, 3).map(incident => {
                // Generate AI confidence for this incident
                const seed = incident.ID;
                const variation = (seed % 30) - 15;
                let confidence = 65;
                if (incident.Severity === 'Critical') confidence += 20;
                else if (incident.Severity === 'High') confidence += 15;
                else if (incident.Severity === 'Medium') confidence += 8;
                else if (incident.Severity === 'Low') confidence += 3;
                confidence += Math.min(incident["Maximum Matches"] * 3, 12);
                if (incident["Transaction Size"] > 5) confidence += 3;
                if (incident["Transaction Size"] > 15) confidence += 4;
                confidence += variation;
                const finalConfidence = Math.max(45, Math.min(95, confidence));

                // Generate title from incident data
                const title = incident["File Name"] 
                  ? `File Transfer: ${incident["File Name"]}`
                  : `Data Policy Violation: ${incident.Policies.split(' | ')[1] || incident.Policies}`;

                return (
                  <div key={incident.ID} className="rounded-lg border border-border/60 bg-secondary/20 p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold">{title}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">DLP • {incident.Source}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-emerald-400 font-semibold">{finalConfidence}%</div>
                        <div className="text-[10px] text-muted-foreground">AI Confidence</div>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <Link to={`/alert/${incident.ID}`} className="inline-flex items-center rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20">View</Link>
                    </div>
                  </div>
                );
              })}
            </CardBody>
          </Card>

          <Card>
            <div className="relative">
              <Link
                to="/incidents"
                className="absolute top-0 right-0 z-10 inline-flex items-center rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 mt-2 mr-3"
              >
                View All
              </Link>
              <CardHeader
                title={
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-cyan-400"/>
                    Top Correlated Incidents
                  </div>
                }
              />
            </div>
            <CardBody className="space-y-3">
              {[{
                id:"INC-2024-045",
                title:"Phishing → Data Exfiltration Chain",
                sev:"High",
                chips:["O365","DLP","XDR"],
              },{
                id:"INC-2024-046",
                title:"Lateral Movement Detection",
                sev:"Medium",
                chips:["FW","XDR"],
              }].map((i)=> (
                <div key={i.id} className="rounded-lg border border-border/60 bg-secondary/20 p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{i.id}</div>
                      <div className="text-xs text-muted-foreground">{i.title}</div>
                    </div>
                    <SeverityBadge level={i.sev as any} />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {i.chips.map((c)=>(
                      <span key={c} className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-xs text-cyan-300">{c}</span>
                    ))}
                  </div>
                  <div className="mt-3 flex justify-end">
                    <Link to={`/incident/${i.id}`} className="inline-flex items-center rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20">View</Link>
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        </section>

        {/* Bottom row */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader title={<div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-amber-400"/> SLA Breach Risk</div>} />
            <CardBody className="space-y-3">
              {recentHighPriority.slice(0, 3).map((incident, index) => {
                const times = ['12m', '1h 23m', '2h 15m'];
                return (
                  <Link to={`/alert/${incident.ID}`} key={incident.ID} className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/20 px-3 py-2 hover:bg-secondary/30">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-red-400" />
                      <span className="font-mono text-sm">ALT-{incident.ID}</span>
                    </div>
                    <span className="text-amber-300 tabular-nums">{times[index]}</span>
                  </Link>
                );
              })}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={<div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-fuchsia-400"/> AI Insights</div>} />
            <CardBody className="space-y-3">
              <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-3">
                <div className="font-semibold">Potential Coordinated Attack</div>
                <div className="text-xs text-muted-foreground">3 alerts from same IP range detected across O365 and DLP systems.</div>
              </div>
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
                <div className="font-semibold">Anomalous User Behavior</div>
                <div className="text-xs text-muted-foreground">User john.doe showing 300% increase in file downloads</div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={<div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-400"/> System Status</div>} />
            <CardBody className="space-y-3">
              {[
                {name:"O365 Connector", status:"Online", color:"bg-emerald-400"},
                {name:"DLP System", status:"Online", color:"bg-emerald-400"},
                {name:"Firewall API", status:"Degraded", color:"bg-amber-400"},
                {name:"XDR Platform", status:"Online", color:"bg-emerald-400"},
              ].map(s => (
                <div key={s.name} className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/20 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${s.color}`} />
                    <span>{s.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{s.status}</span>
                </div>
              ))}
            </CardBody>
          </Card>
        </section>
      </main>
    </div>
  );
}
