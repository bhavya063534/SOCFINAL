import TopNav from "@/components/app/TopNav";
import { Card, CardBody, CardHeader } from "@/components/app/Card";

export default function AnalystDashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(221,28%,12%)] via-[hsl(220,26%,11%)] to-[hsl(220,24%,10%)] text-foreground">
      <TopNav />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <Card>
          <CardHeader title={<div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-cyan-400"/> SOC Analyst Dashboard</div>} />
          <CardBody>
            <p className="text-sm text-muted-foreground">
              Advanced analyst workspace focused on alert investigation and response. AI insights are integrated directly into individual alert details for contextual analysis.
            </p>
          </CardBody>
        </Card>
      </main>
    </div>
  );
}
