/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

/**
 * DLP Incident data structure
 */
export interface DLPIncident {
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

/**
 * AI-generated insights for security incidents
 */
export interface AIInsight {
  id: string;
  alertId: string;
  sourceSystem: string;
  toolSeverity: string;
  aiSeverity: string;
  slaTimer: string;
  slaExpires: string;
  confidence: number;
  whatHappened: string;
  whyItMatters: string;
  suggestedSteps: string[];
  analystActions: string[];
}

/**
 * Combined alert detail response
 */
export interface AlertDetailResponse {
  incident: DLPIncident;
  aiInsights: AIInsight;
}

// AI Agent interfaces removed - all processing happens silently in background
// Users only see the final AI insights, never the processing details
