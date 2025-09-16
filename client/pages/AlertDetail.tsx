import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import TopNav from "@/components/app/TopNav";
import { Card, CardBody, CardHeader } from "@/components/app/Card";
import { Pill, SeverityBadge } from "@/components/app/Badges";
import type { AlertDetailResponse } from "@shared/api";

interface ActionButtonProps {
  label: string;
  color: 'red' | 'amber' | 'emerald' | 'blue';
}

function ActionButton({ label, color }: ActionButtonProps) {
  const colors = {
    red: "border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20",
    amber: "border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20", 
    emerald: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20",
    blue: "border-blue-500/40 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20"
  };

  return (
    <button className={`w-full inline-flex items-center justify-center rounded-md border px-3 py-2 text-sm font-semibold transition-colors ${colors[color]}`}>
      {label}
    </button>
  );
}

interface ChipProps {
  label: string;
  color?: 'indigo' | 'cyan' | 'purple' | 'green' | 'amber';
}

function AlertChip({ label, color = "indigo" }: ChipProps) {
  const colors = {
    indigo: "bg-indigo-500/20 text-indigo-300 border-indigo-500/40",
    cyan: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
    purple: "bg-purple-500/20 text-purple-300 border-purple-500/40",
    green: "bg-green-500/20 text-green-300 border-green-500/40",
    amber: "bg-amber-500/20 text-amber-300 border-amber-500/40"
  };

  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium ${colors[color]}`}>
      {label}
    </span>
  );
}

interface SummaryItemProps {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}

function SummaryItem({ label, value, mono = false }: SummaryItemProps) {
  return (
    <div>
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      <div className={mono ? "font-mono text-sm font-semibold" : "font-semibold"}>{value}</div>
    </div>
  );
}

export default function AlertDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [alertData, setAlertData] = useState<AlertDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    
    const fetchAlertData = async () => {
      try {
        const response = await fetch(`/api/alerts/${id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch alert data');
        }
        const data = await response.json();
        setAlertData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchAlertData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[hsl(221,28%,12%)] via-[hsl(220,26%,11%)] to-[hsl(220,24%,10%)] text-foreground">
        <TopNav />
        <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">Loading alert details...</div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !alertData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[hsl(221,28%,12%)] via-[hsl(220,26%,11%)] to-[hsl(220,24%,10%)] text-foreground">
        <TopNav />
        <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center text-red-400">{error || 'Alert not found'}</div>
          </div>
        </main>
      </div>
    );
  }

  const { incident, aiInsights } = alertData;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(221,28%,12%)] via-[hsl(220,26%,11%)] to-[hsl(220,24%,10%)] text-foreground">
      <TopNav />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Page title row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-cyan-400" />
            <h1 className="text-lg font-semibold tracking-wide">SOC Dashboard</h1>
            <span className="text-xs text-muted-foreground">Takakunchi Security Command Center</span>
          </div>
          <div className="flex items-center gap-3">
            <Pill color="amber" className="hidden sm:inline-flex">
              <span className="inline-flex h-2 w-2 rounded-full bg-amber-400" /> SLA Alerts: 12
            </Pill>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-semibold">T</div>
              <div className="text-sm">
                <div className="text-white font-medium">Tirth</div>
                <div className="text-xs text-gray-400">analyst</div>
              </div>
              <button className="ml-2 text-xs text-cyan-400 hover:text-cyan-300">Sign out</button>
            </div>
          </div>
        </div>

        {/* Summary ribbon */}
        <div className="rounded-xl p-[1px] bg-gradient-to-r from-fuchsia-500/40 to-cyan-500/40">
          <div className="rounded-[0.70rem] bg-card/70 border border-border/60">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4">
              <SummaryItem 
                label="Alert ID" 
                value={`ALT-2025-${incident.ID}`} 
                mono 
              />
              <SummaryItem 
                label="Source System" 
                value={<AlertChip label="Endpoint DLP" color="indigo" />} 
              />
              <SummaryItem 
                label="Tool Severity" 
                value={<SeverityBadge level={incident.Severity as "Low" | "Medium" | "High" | "Critical"} />} 
              />
              <SummaryItem 
                label="AI Severity" 
                value={<SeverityBadge level={aiInsights.aiSeverity as "Low" | "Medium" | "High" | "Critical"} />} 
              />
              <div>
                <div className="text-xs text-muted-foreground mb-1">SLA Timer</div>
                <div className="flex items-center justify-between">
                  <div className="font-semibold tabular-nums">{aiInsights.slaTimer}</div>
                  <span className="text-[10px] text-muted-foreground">Expires at {aiInsights.slaExpires}</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-secondary/40 overflow-hidden">
                  <div className="h-full w-2/5 rounded-full bg-amber-400" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Analysis Results */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader title={
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-fuchsia-400"/>
                  AI Insights
                  <span className="ml-auto rounded-md bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                    {Math.round(aiInsights.confidence)}% Confidence
                  </span>
                </div>
              } />
              <CardBody className="space-y-6">
                {/* What Happened */}
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold mb-3">
                    <span className="h-2 w-2 rounded-full bg-cyan-400"/>
                    What Happened
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {aiInsights.whatHappened}
                  </p>
                </div>

                {/* Why It Matters */}
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold mb-3">
                    <span className="h-2 w-2 rounded-full bg-amber-400"/>
                    Why It Matters
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {aiInsights.whyItMatters}
                  </p>
                </div>

                {/* Suggested Next Steps */}
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold mb-3">
                    <span className="h-2 w-2 rounded-full bg-emerald-400"/>
                    Recommended Actions
                  </h3>
                  <div className="space-y-2">
                    {aiInsights.suggestedSteps.map((step: string, index: number) => (
                      <div key={index} className="flex items-center gap-3 p-3 rounded-lg border border-border/60 bg-secondary/30">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 text-xs font-semibold">
                          {index + 1}
                        </span>
                        <span className="text-sm">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Analyst Actions */}
          <div className="space-y-6">
            <Card>
              <CardHeader title={
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-cyan-400"/>
                  Analyst Actions
                </div>
              } />
              <CardBody className="space-y-3">
                {aiInsights.analystActions.map((action, index) => (
                  <ActionButton 
                    key={index}
                    label={action} 
                    color={index === 0 ? 'red' : index === 1 ? 'amber' : index === 2 ? 'emerald' : 'blue'} 
                  />
                ))}
              </CardBody>
            </Card>

            <Card>
              <CardHeader title={
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-400"/>
                  Analyst Notes
                </div>
              } />
              <CardBody>
                <textarea 
                  className="w-full min-h-32 rounded-lg bg-secondary/30 border border-border/60 p-3 outline-none focus:ring-2 focus:ring-cyan-500 resize-none" 
                  placeholder="Add your investigation notes here..." 
                />
                <div className="mt-3 flex justify-end">
                  <button className="inline-flex items-center rounded-md border border-fuchsia-500/40 bg-fuchsia-500/10 px-3 py-1.5 text-sm font-semibold text-fuchsia-300 hover:bg-fuchsia-500/20">
                    Save Notes
                  </button>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>

        {/* Incident Details */}
        <Card>
          <CardHeader title={
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-indigo-400"/>
              Incident Details
            </div>
          } />
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Incident ID</div>
                <div className="font-mono text-sm font-semibold">{incident.ID}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Source</div>
                <div className="text-sm font-semibold">{incident.Source}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Channel</div>
                <div className="text-sm font-semibold">{incident.Channel}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Destination</div>
                <div className="text-sm font-semibold">{incident.Destination}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">File Name</div>
                <div className="text-sm font-semibold">{incident["File Name"]}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Action Taken</div>
                <div className="text-sm font-semibold">{incident.Action}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Matches</div>
                <div className="text-sm font-semibold">{incident["Maximum Matches"]}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Transaction Size</div>
                <div className="text-sm font-semibold">{incident["Transaction Size"]} MB</div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border/60">
              <div className="text-xs text-muted-foreground mb-2">Violation Triggers</div>
              <AlertChip label={incident["Violation Triggers"]} color="amber" />
            </div>
          </CardBody>
        </Card>
      </main>
    </div>
  );
}