import axios from 'axios';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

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

interface AIInsight {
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

class DeterministicAIAgents {
  private readonly baseUrl: string;
  private readonly model: string;
  private readonly cacheFile: string;
  private cache: Map<number, AIInsight>;
  private processingQueue: Map<number, Promise<AIInsight>>; // Prevent duplicate processing

  constructor() {
    this.baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.model = process.env.OLLAMA_MODEL || 'llama3.1:8b';
    this.cacheFile = join(process.cwd(), 'server', 'data', 'ai-insights.json');
    this.cache = new Map();
    this.processingQueue = new Map(); // Track ongoing processing
    
    console.log('🤖 Initializing Deterministic AI Agents with race-condition protection');
    this.loadCache();
  }

  private loadCache(): void {
    try {
      if (existsSync(this.cacheFile)) {
        const fileContent = readFileSync(this.cacheFile, 'utf-8');
        const insights: Record<number, AIInsight> = JSON.parse(fileContent);
        
        for (const [alertId, insight] of Object.entries(insights)) {
          this.cache.set(parseInt(alertId), insight);
        }
        
        console.log(`📂 Loaded ${this.cache.size} cached AI insights`);
      } else {
        console.log('📂 No existing cache found, starting fresh');
      }
    } catch (error) {
      console.warn('⚠️ Could not load cache, starting fresh:', error);
      this.cache.clear();
    }
  }

  private saveToCache(alertId: number, insight: AIInsight): void {
    try {
      // Update memory cache FIRST (immediate availability)
      this.cache.set(alertId, insight);
      console.log(`💾 Memory cached: Alert ${alertId} - Confidence: ${insight.confidence}%, Severity: ${insight.aiSeverity}`);
      
      // Convert Map to Object for JSON storage
      const cacheObject: Record<number, AIInsight> = {};
      for (const [key, value] of this.cache.entries()) {
        cacheObject[key] = value;
      }
      
      // Save to file (persistent storage)
      writeFileSync(this.cacheFile, JSON.stringify(cacheObject, null, 2), 'utf-8');
      console.log(`� File cached: Alert ${alertId} persisted to disk`);
      
    } catch (error) {
      console.error(`❌ Failed to save cache for alert ${alertId}:`, error);
    }
  }

  async processAlert(incident: DLPIncident): Promise<AIInsight> {
    // STEP 1: Check cache first - NEVER regenerate if cached
    const cached = this.cache.get(incident.ID);
    if (cached) {
      console.log(`✅ CACHE HIT: Returning cached result for alert ${incident.ID} - Confidence: ${cached.confidence}%, Severity: ${cached.aiSeverity}`);
      return cached;
    }

    // STEP 2: Check if already processing (prevent race conditions)
    const existingProcess = this.processingQueue.get(incident.ID);
    if (existingProcess) {
      console.log(`⏳ WAITING: Alert ${incident.ID} is already being processed, waiting for completion...`);
      return await existingProcess;
    }

    // STEP 3: Start new processing and track it
    console.log(`🚨 NEW PROCESSING: Starting AI analysis for alert ${incident.ID} (this should only happen ONCE per alert)`);
    
    const processingPromise = this.generateAndCacheInsight(incident);
    this.processingQueue.set(incident.ID, processingPromise);
    
    try {
      const result = await processingPromise;
      console.log(`✅ PROCESSING COMPLETE: Alert ${incident.ID} - Confidence: ${result.confidence}%, Severity: ${result.aiSeverity}`);
      return result;
    } finally {
      // Clean up processing queue
      this.processingQueue.delete(incident.ID);
    }
  }

  private async generateAndCacheInsight(incident: DLPIncident): Promise<AIInsight> {
    try {
      // Create deterministic analysis
      const insight = await this.generateDeterministicInsight(incident);
      
      // Save to cache immediately
      this.saveToCache(incident.ID, insight);
      
      return insight;
      
    } catch (error) {
      console.error(`❌ Failed to generate AI insight for alert ${incident.ID}:`, error);
      const fallback = this.generateFallbackInsight(incident);
      this.saveToCache(incident.ID, fallback);
      return fallback;
    }
  }

  private async generateDeterministicInsight(incident: DLPIncident): Promise<AIInsight> {
    const prompt = this.createDeterministicPrompt(incident);
    
    try {
      const response = await axios.post(`${this.baseUrl}/api/generate`, {
        model: this.model,
        prompt,
        stream: false,
        options: {
          temperature: 0.0,  // ZERO temperature for maximum determinism
          top_p: 1.0,        // No randomness in token selection
          repeat_penalty: 1.0,
          seed: incident.ID,  // Use alert ID as seed for deterministic results per alert
          num_predict: 1000   // Consistent output length
        }
      });

      return this.parseAIResponse(response.data.response, incident);
      
    } catch (error) {
      console.error('❌ LLM API call failed:', error);
      throw error;
    }
  }

  private createDeterministicPrompt(incident: DLPIncident): string {
    return `You are a cybersecurity expert. Analyze this DLP incident and provide a deterministic assessment.

INCIDENT DATA:
ID: ${incident.ID}
Type: ${incident.Incident}
Source: ${incident.Source}
Channel: ${incident.Channel}
Destination: ${incident.Destination}
Original Tool Severity: ${incident.Severity}
File: ${incident["File Name"]}
Size: ${incident["Transaction Size"]} bytes
Policies: ${incident.Policies}
Details: ${incident.Details}
Triggers: ${incident["Violation Triggers"]}

ASSESSMENT RULES:
1. AI Severity (independent of tool severity):
   - Critical: Confirmed data exfiltration to external domains, PII/PHI/financial data, large volumes >10KB
   - High: Sensitive data to semi-trusted destinations, moderate volumes 1-10KB, policy violations
   - Medium: Internal violations, small volumes <1KB, unclear intent, first-time incidents
   - Low: Legitimate business use, trusted destinations, minimal risk, likely false positives

2. AI Confidence (based on evidence quality and specific factors):
   BE REALISTIC WITH CONFIDENCE - Most real-world incidents should be 60-80%
   - 85-95%: Only for VERY clear cases: SSN to gmail.com + Large files + Multiple violations
   - 75-84%: Clear violations: PII to external domains + Medium files + Clear intent
   - 65-74%: Moderate evidence: Policy violations + Some external risk + Standard patterns  
   - 55-64%: Mixed signals: Internal destinations OR small files OR ambiguous context
   - 45-54%: Low evidence: Minimal risk + Trusted destinations + Very small files
   - 35-44%: Likely false positive: Internal legitimate use + Trusted systems

IMPORTANT: Vary your confidence scores! Don't always pick the highest range.

CONFIDENCE FACTORS TO CONSIDER:
- File Size: >100KB (+high), 10-100KB (+medium), <10KB (+low)
- Destination Risk: gmail/yahoo (+very high), business domains (+medium), microsoft.com (+low)
- Data Sensitivity: SSN (+high), general PII (+medium), other (+low)
- Match Count: >3 matches (+high), 2-3 (+medium), 1 (+low)
- User Pattern: Repeat offender (+medium), first incident (+low)

Respond with ONLY this JSON format:
{
  "severity": "Critical|High|Medium|Low",
  "confidence": 68,
  "whatHappened": "Clear explanation of the incident",
  "whyItMatters": "Business impact and risk assessment"
}

CONFIDENCE EXAMPLES:
- SSN to gmail.com, 99KB file, 5 matches = 87%
- PII to business.com, 33KB file, 2 matches = 73%  
- SSN to microsoft.com, 4KB file, 1 match = 59%
- Generic data to internal, 1KB file = 42%

Make consistent decisions based on the data provided. Same inputs should always produce identical outputs.`;
  }

  private parseAIResponse(response: string, incident: DLPIncident): AIInsight {
    try {
      // Extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in AI response');
      }

      const analysis = JSON.parse(jsonMatch[0]);
      
      return this.buildInsight(incident, analysis);
      
    } catch (error) {
      console.warn(`⚠️ Failed to parse AI response for alert ${incident.ID}, using fallback`);
      return this.generateFallbackInsight(incident);
    }
  }

  private buildInsight(incident: DLPIncident, analysis: any): AIInsight {
    // Calculate smart confidence first
    const smartConfidence = this.calculateSmartConfidence(incident, analysis.confidence || 70);
    
    // Align severity with confidence for logical consistency
    const alignedSeverity = this.alignSeverityWithConfidence(analysis.severity || 'Medium', smartConfidence);
    
    // Calculate SLA based on aligned AI severity
    const slaHours = this.getSLAHours(alignedSeverity);
    const slaExpiry = new Date(Date.now() + slaHours * 60 * 60 * 1000);

    return {
      id: `ai-${incident.ID}-deterministic`,
      alertId: `ALT-2025-${incident.ID.toString().padStart(8, '0')}`,
      sourceSystem: this.mapChannelToSystem(incident.Channel),
      toolSeverity: incident.Severity,
      aiSeverity: alignedSeverity,
      slaTimer: this.formatSLATimer(slaHours),
      slaExpires: slaExpiry.toLocaleTimeString('en-US', { 
        hour12: false, 
        timeZone: 'UTC',
        timeZoneName: 'short'
      }),
      confidence: smartConfidence,
      whatHappened: analysis.whatHappened || this.generateDefaultDescription(incident),
      whyItMatters: analysis.whyItMatters || this.generateDefaultImpact(incident),
      suggestedSteps: this.getStandardizedRecommendedActions(),
      analystActions: this.getStandardizedAnalystActions()
    };
  }

  private generateFallbackInsight(incident: DLPIncident): AIInsight {
    console.log(`🔧 Using fallback insight for alert ${incident.ID}`);
    
    // Calculate smart confidence first
    const confidence = this.calculateFallbackConfidence(incident);
    
    // Align severity with confidence for logical consistency
    const originalSeverity = this.calculateFallbackSeverity(incident);
    const alignedSeverity = this.alignSeverityWithConfidence(originalSeverity, confidence);
    
    return {
      id: `ai-${incident.ID}-fallback`,
      alertId: `ALT-2025-${incident.ID.toString().padStart(8, '0')}`,
      sourceSystem: this.mapChannelToSystem(incident.Channel),
      toolSeverity: incident.Severity,
      aiSeverity: alignedSeverity,
      slaTimer: this.formatSLATimer(this.getSLAHours(alignedSeverity)),
      slaExpires: new Date(Date.now() + this.getSLAHours(alignedSeverity) * 60 * 60 * 1000).toLocaleTimeString('en-US', { 
        hour12: false, 
        timeZone: 'UTC',
        timeZoneName: 'short'
      }),
      confidence,
      whatHappened: this.generateDefaultDescription(incident),
      whyItMatters: this.generateDefaultImpact(incident),
      suggestedSteps: this.getStandardizedRecommendedActions(),
      analystActions: this.getStandardizedAnalystActions()
    };
  }

  private calculateSmartConfidence(incident: DLPIncident, baseConfidence: number): number {
    // Start with base confidence from AI or fallback (typically 40-90)
    let confidence = Math.max(25, Math.min(95, baseConfidence));
    
    // Data sensitivity adjustments
    if (incident.Policies.includes('Social Security')) {
      confidence += incident.Severity === 'Critical' ? 8 : 5; // SSN is high-risk
    } else if (incident.Policies.includes('Card Holder Data')) {
      confidence += incident.Severity === 'Critical' ? 6 : 4; // Credit cards moderate-high
    } else if (incident.Policies.includes('outbound mail')) {
      confidence -= 5; // General monitoring, often false positives
    }
    
    // Action taken adjustment (inverse relationship - more restrictive = lower confidence in threat)
    if (incident.Action === 'Permitted' || incident.Action === 'Permited') {
      confidence += 4; // Data actually left - higher confidence it's real
    } else if (incident.Action === 'Logged') {
      confidence += 1; // Just monitoring - some uncertainty
    } else if (incident.Action === 'Quarantined') {
      confidence -= 2; // System caught it - might be false positive
    } else if (incident.Action === 'Blocked' || incident.Action === 'Restricted') {
      confidence -= 4; // System blocked it - higher chance of false positive
    }
    
    // Destination trust level
    const trustedDomains = ['microsoft.com', 'outlook.com', 'teams.microsoft.com'];
    const semiTrustedDomains = ['dropbox.com', 'box.com', 'google.com', 'aws.amazon.com'];
    
    if (trustedDomains.some(domain => incident.Destination.includes(domain))) {
      confidence -= 6; // Microsoft/internal domains - likely legitimate business use
    } else if (semiTrustedDomains.some(domain => incident.Destination.includes(domain))) {
      confidence -= 2; // Known cloud providers - moderate risk
    } else {
      confidence += 3; // Unknown/external domains - higher risk
    }
    
    // File size pattern (very large or very small files are suspicious)
    const size = incident["Transaction Size"];
    if (size > 100) {
      confidence += 3; // Large files - more likely intentional exfiltration
    } else if (size < 1) {
      confidence -= 4; // Tiny files - often test data or false positives
    }
    
    // Channel risk assessment
    if (incident.Channel === 'USB Device') {
      confidence += 4; // USB transfers are high risk
    } else if (incident.Channel === 'Web Upload') {
      confidence += 2; // Direct uploads somewhat risky
    } else if (incident.Channel === 'Email') {
      confidence -= 1; // Email often has business justification
    }
    
    // Multiple matches indicate pattern/bulk data
    if (incident["Maximum Matches"] > 5) {
      confidence += 5; // Many matches = likely real violation
    } else if (incident["Maximum Matches"] === 1) {
      confidence -= 3; // Single match might be accidental
    }
    
    // Add some deterministic variation based on incident ID
    const idVariation = (incident.ID % 7) - 3; // Range: -3 to +3
    confidence += idVariation;
    
    // Apply non-overlapping confidence ranges that will be aligned with severity
    // Don't constrain by original severity here - let alignment method handle it
    confidence = Math.max(25, Math.min(95, confidence));
    
    return Math.round(confidence);
  }

  private alignSeverityWithConfidence(originalSeverity: string, confidence: number): string {
    // Non-overlapping confidence ranges for logical consistency
    // Critical: 80-95%, High: 65-79%, Medium: 50-64%, Low: 25-49%

    if (confidence >= 80) {
      // Very high confidence (80-95%) = Critical severity only
      return 'Critical';
    } 
    else if (confidence >= 70) {
      // High confidence (65-80%) = High severity only
      return 'High';
    } 
    else if (confidence >= 50) {
      // Medium confidence (50-64%) = Medium severity only
      return 'Medium';
    } 
    else {
      // Low confidence (25-49%) = Low severity only
      return 'Low';
    }
  }

  private calculateFallbackConfidence(incident: DLPIncident): number {
    // Use the same smart logic as the main confidence calculation
    // Start with a reasonable fallback base confidence (50-70%)
    const baseConfidence = 50 + (incident.ID % 20); // 50-69% base range
    
    // Apply the same smart confidence calculation
    return this.calculateSmartConfidence(incident, baseConfidence);
  }

  private calculateFallbackSeverity(incident: DLPIncident): string {
    // Deterministic severity based on incident characteristics
    if (incident.Policies.includes('SSN') && incident["Transaction Size"] > 5000) return 'Critical';
    if (incident.Policies.includes('PII') && incident.Destination.includes('.com')) return 'High';
    if (incident["Transaction Size"] > 1000) return 'Medium';
    return 'Low';
  }

  private mapChannelToSystem(channel: string): string {
    const channelMap: { [key: string]: string } = {
      'Email': 'Office 365',
      'HTTPS': 'Web Gateway', 
      'Endpoint': 'Endpoint DLP',
      'SharePoint': 'Microsoft 365',
      'Teams': 'Microsoft Teams'
    };
    return channelMap[channel] || channel;
  }

  private getSLAHours(severity: string): number {
    const slaMap: { [key: string]: number } = {
      'Critical': 2,
      'High': 4, 
      'Medium': 8,
      'Low': 24
    };
    return slaMap[severity] || 8;
  }

  private formatSLATimer(hours: number): string {
    return `${hours.toString().padStart(2, '0')}:00:00`;
  }

  private generateDefaultDescription(incident: DLPIncident): string {
    return `${incident.Incident} detected via ${incident.Channel} involving ${incident["File Name"]} (${incident["Transaction Size"]} bytes) to ${incident.Destination}`;
  }

  private generateDefaultImpact(incident: DLPIncident): string {
    return `Potential ${incident.Policies} policy violation requiring review of data handling practices and user behavior patterns.`;
  }

  private getStandardizedRecommendedActions(): string[] {
    return [
      'Validate if any personal information is shared externally',
      'Was the data shared through encrypted channel? TLS/encrypted email - If no, report the incident to Data Breach Team - If yes, please check the business justification for sharing the personal information',
      'Validate the business process by asking user to share an SOP approved by BU Head and compliance team covering the process'
    ];
  }

  private getStandardizedAnalystActions(): string[] {
    return [
      'Escalate to L2',
      'Contain Threat',
      'Mark False Positive',
      'Assign to IR Team'
    ];
  }

  getCacheStats(): { cached: number, total: number } {
    return {
      cached: this.cache.size,
      total: this.cache.size
    };
  }
}

// Create singleton instance
const deterministicAI = new DeterministicAIAgents();
export default deterministicAI;