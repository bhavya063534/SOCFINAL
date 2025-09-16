/**
 * Simple test to demonstrate Ollama integration with DLP data
 * This shows how the AI insights are generated from the actual DLP incident data
 */

// Sample DLP incident data (same as in your server/data/dlp-incidents.json)
const incident = {
  "ID": 40787855594,
  "Incident": "2025/09/04 21:52:00",
  "Source": "Joshua, Hill",
  "Policies": "Monitor | ForceTLS mail sent notifier; Monitoring | Card Holder Data; Monitor | outbound mail, print and fax",
  "Channel": "Email",
  "Destination": "box.com",
  "Severity": "High",
  "Action": "Logged",
  "Maximum Matches": 7,
  "Transaction Size": 79.8,
  "File Name": "Invoice.pdf",
  "Details": "Credit Card Detection",
  "Violation Triggers": "****-****-****-2617"
};

// This is the prompt that gets sent to Ollama
const prompt = `You are a cybersecurity analyst reviewing a Data Loss Prevention (DLP) incident. Analyze the following incident and provide security insights in JSON format.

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

console.log("=".repeat(80));
console.log("🤖 OLLAMA AI ANALYSIS DEMO");
console.log("=".repeat(80));
console.log("\n📊 DLP INCIDENT DATA:");
console.log(JSON.stringify(incident, null, 2));

console.log("\n🧠 PROMPT SENT TO OLLAMA:");
console.log("-".repeat(60));
console.log(prompt);
console.log("-".repeat(60));

console.log("\n💡 OLLAMA WILL GENERATE:");
console.log("✅ Confidence Score (e.g., 92%)");
console.log("✅ What Happened (detailed analysis)");
console.log("✅ Why It Matters (risk assessment)");
console.log("✅ Suggested Steps (actionable recommendations)");

console.log("\n🎯 EXAMPLE AI RESPONSE:");
console.log(`{
  "confidence": 94,
  "aiSeverity": "Critical",
  "whatHappened": "Employee Joshua Hill transmitted an invoice PDF containing credit card information (ending in 2617) via email to external cloud storage service box.com. The transmission involved 7 matches of sensitive payment card data totaling 79.8 MB, representing unauthorized sharing of regulated financial information with a third-party service outside organizational control.",
  "whyItMatters": "This incident constitutes a serious PCI DSS compliance violation involving unauthorized transmission of cardholder data to an external vendor. The large file size and multiple matches suggest significant exposure of sensitive payment information, creating substantial regulatory penalties, customer trust damage, and potential fraud liability if the data is compromised at the destination.",
  "suggestedSteps": [
    "Immediately contact Joshua Hill to determine business justification and halt any ongoing transmissions",
    "Conduct forensic analysis of Invoice.pdf to catalog all exposed cardholder data and assess breach scope",
    "Review box.com data processing agreement and security controls to determine third-party risk exposure",
    "Implement enhanced email DLP rules specifically targeting payment card data patterns and external cloud destinations"
  ]
}`);

console.log("\n🚀 TO TEST LIVE OLLAMA GENERATION:");
console.log("1. Make sure Ollama is running (✅ Already confirmed!)");
console.log("2. Install dependencies: npm install");
console.log("3. Start dev server: npm run dev");
console.log("4. Visit: http://localhost:8080");
console.log("5. Go to Alerts → View incident 40787855594");
console.log("6. Watch Ollama generate unique insights in real-time!");

console.log("\n" + "=".repeat(80));