# SOC Dashboard with Ollama Integration

This SOC Dashboard now uses Ollama to generate AI-powered security insights from DLP incidents.

## Prerequisites

1. **Install Ollama**
   - Download and install Ollama from: https://ollama.ai/
   - Or use the command line: `curl -fsSL https://ollama.ai/install.sh | sh`

2. **Pull a Model**
   ```bash
   ollama pull llama3.2:3b
   ```
   
   Alternative models you can try:
   - `ollama pull llama3.2:1b` (smaller, faster)
   - `ollama pull llama3.1:8b` (larger, more capable)
   - `ollama pull mistral` (alternative model)

3. **Start Ollama Service**
   ```bash
   ollama serve
   ```
   
   This starts the Ollama API server on `http://localhost:11434`

## Configuration

The application uses these environment variables (all optional):

- `OLLAMA_BASE_URL`: Ollama API URL (default: `http://localhost:11434`)
- `OLLAMA_MODEL`: Model to use (default: `llama3.2:3b`)

You can set these in a `.env` file:
```bash
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b
```

## How It Works

1. **DLP Data Input**: The system uses DLP incident data from `server/data/dlp-incidents.json`

2. **AI Analysis**: When you view an alert detail, the system:
   - Sends the DLP incident data to Ollama
   - Uses a specialized cybersecurity analysis prompt
   - Generates insights including confidence scores, risk assessment, and recommended actions

3. **Fallback**: If Ollama is not available, the system provides basic fallback insights

## Testing the Integration

1. **Check Ollama Health**
   - Visit: `http://localhost:8080/api/ollama/health`
   - Should show Ollama connection status

2. **View AI Insights**
   - Start the development server: `npm run dev`
   - Navigate to the SOC Dashboard
   - Go to Alerts page
   - Click "View" on any alert to see AI-generated insights

## Sample DLP Incidents

The system includes 3 sample incidents:
- **40787855594**: Credit card data in email to external storage
- **40787855595**: Payroll data uploaded to Microsoft cloud
- **40787855607**: SSN data attempted upload to external site

Each incident will generate unique AI insights based on:
- Data sensitivity and classification
- User behavior patterns
- Compliance implications
- Risk assessment
- Recommended response actions

## Troubleshooting

**Ollama Not Found:**
- Ensure Ollama is installed and running: `ollama serve`
- Check if the model is downloaded: `ollama list`

**Model Not Found:**
- Pull the required model: `ollama pull llama3.2:3b`

**Connection Issues:**
- Verify Ollama is running on port 11434
- Check firewall/network settings
- Try accessing http://localhost:11434/api/tags directly

**Performance Issues:**
- Use a smaller model like `llama3.2:1b`
- Ensure sufficient RAM (4GB+ recommended)
- Consider adjusting temperature/parameters in the service

## Customization

To modify the AI analysis:

1. **Edit Prompts**: Update `server/services/ollama.ts` - `createAnalysisPrompt()`
2. **Add New Models**: Change `OLLAMA_MODEL` environment variable
3. **Adjust Parameters**: Modify temperature, top_p, top_k in the service
4. **Custom Insights**: Update the parsing logic in `parseOllamaResponse()`