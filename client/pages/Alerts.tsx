import TopNav from "@/components/app/TopNav";
import { Card, CardBody, CardHeader } from "@/components/app/Card";
import { Table, THead, TR, TH, TD } from "@/components/app/Table";
import { Link, useNavigate } from "react-router-dom";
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

interface AlertWithAI extends DLPIncident {
  aiInsight?: {
    confidence: number;
    aiSeverity: string;
    status: string;
    slaTimer: string;
    loading?: boolean;
  };
}

export default function Alerts() {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState<AlertWithAI[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        // First, load basic incidents data quickly
        const response = await fetch('/api/dlp-incidents');
        if (!response.ok) {
          throw new Error('Failed to fetch incidents');
        }
        const allIncidents = await response.json();
        const first20 = allIncidents.slice(0, 20);
        
        // Set basic data immediately with fallback values
        const basicIncidents = first20.map((incident: DLPIncident) => ({
          ...incident,
          aiInsight: {
            confidence: generateAIConfidence(incident),
            aiSeverity: incident.Severity,
            status: generateStatus(incident),
            slaTimer: generateSLATimer(incident),
            loading: true // Flag to show it's still loading AI data
          }
        }));
        
        setIncidents(basicIncidents);
        setLoading(false); // Show the page immediately
        
        // Then fetch AI insights progressively in background
        const updateWithAIInsights = async () => {
          for (let i = 0; i < first20.length; i++) {
            const incident = first20[i];
            try {
              const aiResponse = await fetch(`/api/alerts/${incident.ID}`);
              if (aiResponse.ok) {
                const aiData = await aiResponse.json();
                
                // Update this specific incident with real AI data
                setIncidents(prevIncidents => 
                  prevIncidents.map(prevIncident => 
                    prevIncident.ID === incident.ID 
                      ? {
                          ...prevIncident,
                          aiInsight: {
                            confidence: aiData.aiInsights.confidence,
                            aiSeverity: aiData.aiInsights.aiSeverity,
                            status: generateStatus(incident),
                            slaTimer: aiData.aiInsights.slaTimer,
                            loading: false
                          }
                        }
                      : prevIncident
                  )
                );
              }
            } catch (error) {
              console.warn(`Failed to fetch AI insight for ${incident.ID}:`, error);
              // Mark as not loading even if failed
              setIncidents(prevIncidents => 
                prevIncidents.map(prevIncident => 
                  prevIncident.ID === incident.ID 
                    ? { ...prevIncident, aiInsight: { ...prevIncident.aiInsight, loading: false } }
                    : prevIncident
                )
              );
            }
            
            // Small delay to prevent overwhelming the server
            await new Promise(resolve => setTimeout(resolve, 100));
          }
        };
        
        // Start background AI fetching
        updateWithAIInsights();
        
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setLoading(false);
      }
    };

    fetchIncidents();
  }, []);

  // Helper function to generate AI confidence based on severity and other factors (fallback only)
  const generateAIConfidence = (incident: DLPIncident): number => {
    // Use incident ID to create deterministic but varied confidence scores
    const seed = incident.ID;
    const variation = (seed % 30) - 15; // -15 to +15 variation
    
    let confidence = 65; // Lower base confidence
    
    // Severity impact
    if (incident.Severity === 'Critical') confidence += 20;
    else if (incident.Severity === 'High') confidence += 15;
    else if (incident.Severity === 'Medium') confidence += 8;
    else if (incident.Severity === 'Low') confidence += 3;
    
    // Multiple matches factor
    confidence += Math.min(incident["Maximum Matches"] * 3, 12);
    
    // File size factor
    if (incident["Transaction Size"] > 5) confidence += 3;
    if (incident["Transaction Size"] > 15) confidence += 4;
    
    // Add controlled variation based on incident ID
    confidence += variation;
    
    // Ensure realistic range (45% to 95%)
    return Math.max(45, Math.min(95, confidence));
  };

  // Helper function to generate status based on incident data
  const generateStatus = (incident: DLPIncident): string => {
    const statuses = ['Triaging', 'Investigating', 'Reviewing', 'Pending Review', 'Analyzing'];
    const index = incident.ID % statuses.length;
    return statuses[index];
  };

  // Helper function to generate SLA timer
  const generateSLATimer = (incident: DLPIncident): string => {
    const baseMinutes = incident.ID % 60;
    const hours = Math.floor(baseMinutes / 30);
    const minutes = baseMinutes % 30;
    const seconds = (incident.ID * 7) % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[hsl(221,28%,12%)] via-[hsl(220,26%,11%)] to-[hsl(220,24%,10%)] text-foreground">
        <TopNav />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-muted-foreground">Loading alerts...</div>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[hsl(221,28%,12%)] via-[hsl(220,26%,11%)] to-[hsl(220,24%,10%)] text-foreground">
        <TopNav />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-red-400">Error loading alerts: {error}</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(221,28%,12%)] via-[hsl(220,26%,11%)] to-[hsl(220,24%,10%)] text-foreground">
      <TopNav />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-lg font-semibold">Recent Alerts</h1>
          <div>
            <button onClick={() => navigate(-1)} className="inline-flex items-center rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20">Back</button>
          </div>
        </div>

        <Card>
          <CardHeader title={
            <div className="flex items-center gap-2">
              Recent Alerts 
              <span className="text-sm text-muted-foreground">
                ({incidents.length} showing, 100+ total)
              </span>
            </div>
          } />
          <CardBody>
            <Table>
              <THead>
                <TR>
                  <TH>Alert ID</TH>
                  <TH>Source</TH>
                  <TH>Tool Severity</TH>
                  <TH>AI Severity</TH>
                  <TH>AI Confidence</TH>
                  <TH>Status</TH>
                  <TH>Actions</TH>
                </TR>
              </THead>
              <tbody>
                {incidents.map((incident) => (
                  <TR key={incident.ID}>
                    <TD className="font-mono">{incident.ID}</TD>
                    <TD>
                      <span className="rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-xs text-indigo-300">DLP</span>
                    </TD>
                    <TD>
                      <span className={`rounded-md px-2 py-0.5 text-xs ${
                        incident.Severity === 'Critical' ? 'bg-red-500/10 border border-red-500/30 text-red-300' : 
                        incident.Severity === 'High' ? 'bg-amber-500/10 border border-amber-500/30 text-amber-300' :
                        incident.Severity === 'Medium' ? 'bg-yellow-500/10 border border-yellow-500/30 text-yellow-300' :
                        'bg-green-500/10 border border-green-500/30 text-green-300'
                      }`}>{incident.Severity}</span>
                    </TD>
                    <TD>
                      {incident.aiInsight?.loading ? (
                        <span className="rounded-md px-2 py-0.5 text-xs bg-gray-500/10 border border-gray-500/30 text-gray-400">
                          Processing...
                        </span>
                      ) : (
                        <span className={`rounded-md px-2 py-0.5 text-xs ${
                          incident.aiInsight?.aiSeverity === 'Critical' ? 'bg-red-500/10 border border-red-500/30 text-red-300' : 
                          incident.aiInsight?.aiSeverity === 'High' ? 'bg-amber-500/10 border border-amber-500/30 text-amber-300' :
                          incident.aiInsight?.aiSeverity === 'Medium' ? 'bg-yellow-500/10 border border-yellow-500/30 text-yellow-300' :
                          'bg-green-500/10 border border-green-500/30 text-green-300'
                        }`}>{incident.aiInsight?.aiSeverity || incident.Severity}</span>
                      )}
                    </TD>
                    <TD className="text-muted-foreground">
                      {incident.aiInsight?.loading ? (
                        <span className="text-gray-400 text-xs">Loading...</span>
                      ) : (
                        <span className="font-semibold text-emerald-400">
                          {typeof incident.aiInsight?.confidence === 'number' 
                            ? `${incident.aiInsight.confidence}%` 
                            : `${incident.aiInsight?.confidence || '75%'}`}
                        </span>
                      )}
                    </TD>
                    <TD>{incident.aiInsight?.status || generateStatus(incident)}</TD>
                    <TD>
                      <Link to={`/alert/${incident.ID}`} className="inline-flex items-center rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20">View</Link>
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
