import axios from 'axios';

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

class OllamaService {
  private baseUrl: string;
  private model: string;

  constructor() {
    // Default Ollama configuration
    this.baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.model = process.env.OLLAMA_MODEL || 'llama3.1:8b';
  }

  async generateInsights(incident: DLPIncident): Promise<AIInsight> {
    try {
      const prompt = this.createAnalysisPrompt(incident);
      const response = await this.callOllama(prompt);
      return this.parseOllamaResponse(response, incident);
    } catch (error) {
      console.error('Error generating insights with Ollama:', error);
      // Fallback to basic insights if Ollama fails
      return this.generateFallbackInsights(incident);
    }
  }

  private createAnalysisPrompt(incident: DLPIncident): string {
    return `You are a cybersecurity analyst reviewing a Data Loss Prevention (DLP) incident. Analyze the following incident and provide security insights in JSON format.

INCIDENT DATA:
- ID: ${incident.ID}
- Date/Time: ${incident.Incident}
- User: ${incident.Source}
- Policies Violated: ${incident.Policies}
- Channel: ${incident.Channel}
- Destination: ${incident.Destination}
- Severity: ${incident.Severity}
- Action Taken: ${incident.Action}
- Matches Found: ${incident["Maximum Matches"]}
- File Size: ${incident["Transaction Size"]} MB
- File Name: ${incident["File Name"]}
- Detection Type: ${incident.Details}
- Violation Data: ${incident["Violation Triggers"]}

Please analyze this incident and respond with ONLY a JSON object containing:
{
  "confidence": number (80-99),
  "aiSeverity": string ("Low", "Medium", "High", or "Critical"),
  "whatHappened": string (detailed 2-3 sentence description of the incident),
  "whyItMatters": string (2-3 sentence explanation of potential impact and risks),
  "suggestedSteps": array of strings (3-4 specific actionable steps for investigation/remediation)
}

Focus on:
- Data classification and sensitivity
- Potential insider threats vs accidental exposure
- Compliance implications (PCI DSS, HIPAA, GDPR)
- Business impact assessment
- Technical investigation steps

Respond with valid JSON only, no other text.`;
  }

  private async callOllama(prompt: string): Promise<any> {
    try {
      const response = await axios.post(`${this.baseUrl}/api/generate`, {
        model: this.model,
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.3,
          top_p: 0.9,
          top_k: 40
        }
      }, {
        timeout: 30000, // 30 second timeout
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return response.data.response;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNREFUSED') {
          console.error('Ollama server is not running. Please start Ollama service.');
        } else if (error.response?.status === 404) {
          console.error(`Model ${this.model} not found. Please pull the model with: ollama pull ${this.model}`);
        }
      }
      throw error;
    }
  }

  private parseOllamaResponse(response: string, incident: DLPIncident): AIInsight {
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      // Generate additional fields
      const alertId = `ALT-2025-00${Math.floor(Math.random() * 9999)}`;
      const sourceSystem = this.mapChannelToSystem(incident.Channel);
      const confidence = Math.max(80, Math.min(99, parsed.confidence || 85));
      
      return {
        id: alertId,
        alertId: alertId,
        sourceSystem: sourceSystem,
        toolSeverity: incident.Severity,
        aiSeverity: parsed.aiSeverity || incident.Severity,
        slaTimer: this.generateSLATimer(),
        slaExpires: this.generateSLAExpiration(),
        confidence: confidence,
        whatHappened: parsed.whatHappened || `DLP incident detected involving ${incident.Source}`,
        whyItMatters: parsed.whyItMatters || "This incident requires investigation to determine potential impact.",
        suggestedSteps: Array.isArray(parsed.suggestedSteps) ? parsed.suggestedSteps : [
          "Review incident details",
          "Contact affected user",
          "Investigate data sensitivity",
          "Determine appropriate response"
        ],
        analystActions: ["Escalate to L2", "Contain Threat", "Mark False-Positive", "Assign to IR Team"]
      };
    } catch (error) {
      console.error('Error parsing Ollama response:', error);
      return this.generateFallbackInsights(incident);
    }
  }

  private mapChannelToSystem(channel: string): string {
    const mapping: Record<string, string> = {
      'Email': 'Office 365',
      'Cloud Storage': 'Microsoft 365',
      'Endpoint Https': 'Endpoint DLP',
      'Web Upload': 'Web Gateway',
      'USB Device': 'Endpoint Protection'
    };
    return mapping[channel] || 'DLP System';
  }

  private generateSLATimer(): string {
    const minutes = Math.floor(Math.random() * 20);
    const seconds = Math.floor(Math.random() * 60);
    return `00:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  private generateSLAExpiration(): string {
    const now = new Date();
    now.setHours(now.getHours() + Math.floor(Math.random() * 3) + 1);
    return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')} UTC`;
  }

  private generateFallbackInsights(incident: DLPIncident): AIInsight {
    const alertId = `ALT-2025-00${Math.floor(Math.random() * 9999)}`;
    
    return {
      id: alertId,
      alertId: alertId,
      sourceSystem: this.mapChannelToSystem(incident.Channel),
      toolSeverity: incident.Severity,
      aiSeverity: incident.Severity,
      slaTimer: this.generateSLATimer(),
      slaExpires: this.generateSLAExpiration(),
      confidence: Math.floor(Math.random() * 15) + 80,
      whatHappened: `DLP incident detected involving ${incident.Source} attempting to ${incident.Action.toLowerCase()} sensitive data via ${incident.Channel}. The incident involved ${incident.Details.toLowerCase()} with ${incident["Maximum Matches"]} matches found in ${incident["File Name"]}.`,
      whyItMatters: `This incident represents a potential data loss risk involving ${incident.Severity.toLowerCase()} sensitivity data. The ${incident.Channel} channel to ${incident.Destination} requires investigation to determine if this is legitimate business activity or a potential security threat.`,
      suggestedSteps: [
        `Review ${incident["File Name"]} for data classification`,
        `Contact ${incident.Source} to verify business justification`,
        `Analyze ${incident.Destination} for approved vendor status`,
        `Implement additional monitoring if needed`
      ],
      analystActions: ["Escalate to L2", "Contain Threat", "Mark False-Positive", "Assign to IR Team"]
    };
  }

  // Health check method
  async checkOllamaHealth(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseUrl}/api/tags`, { timeout: 5000 });
      return response.status === 200;
    } catch (error) {
      console.error('Ollama health check failed:', error);
      return false;
    }
  }
}

export default new OllamaService();