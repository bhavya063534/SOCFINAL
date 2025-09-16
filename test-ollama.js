#!/usr/bin/env node

/**
 * Test script to demonstrate Ollama integration with SOC Dashboard
 * Run with: node test-ollama.js
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:8080';

async function testOllamaIntegration() {
  console.log('🔍 Testing SOC Dashboard Ollama Integration\n');

  try {
    // Test 1: Check Ollama Health
    console.log('1. Checking Ollama health...');
    const healthResponse = await axios.get(`${BASE_URL}/api/ollama/health`);
    console.log('✅ Ollama Status:', healthResponse.data.ollama.status);
    console.log('   URL:', healthResponse.data.ollama.url);
    console.log('   Model:', healthResponse.data.ollama.model);
    console.log('');

    // Test 2: Get DLP Incidents
    console.log('2. Fetching DLP incidents...');
    const incidentsResponse = await axios.get(`${BASE_URL}/api/dlp-incidents`);
    const incidents = incidentsResponse.data;
    console.log(`✅ Found ${incidents.length} DLP incidents`);
    incidents.forEach(incident => {
      console.log(`   - ID: ${incident.ID}, Severity: ${incident.Severity}, Source: ${incident.Source}`);
    });
    console.log('');

    // Test 3: Generate AI Insights for each incident
    console.log('3. Generating AI insights with Ollama...');
    
    for (const incident of incidents.slice(0, 2)) { // Test first 2 incidents
      console.log(`\n📊 Analyzing Incident ${incident.ID}...`);
      
      try {
        const alertResponse = await axios.get(`${BASE_URL}/api/alerts/${incident.ID}`);
        const { aiInsights } = alertResponse.data;
        
        console.log(`✅ Generated insights (${aiInsights.confidence}% confidence):`);
        console.log(`   AI Severity: ${aiInsights.aiSeverity}`);
        console.log(`   What Happened: ${aiInsights.whatHappened.substring(0, 100)}...`);
        console.log(`   Suggested Steps: ${aiInsights.suggestedSteps.length} recommendations`);
        
      } catch (error) {
        console.log(`❌ Failed to generate insights: ${error.message}`);
      }
    }

    console.log('\n🎉 Test completed successfully!');
    console.log('\n💡 To view the full dashboard:');
    console.log('   1. Visit http://localhost:8080');
    console.log('   2. Login with any username/password');
    console.log('   3. Go to Alerts page');
    console.log('   4. Click "View" on any alert to see AI insights');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Make sure to:');
      console.log('   1. Start the development server: npm run dev');
      console.log('   2. Install and start Ollama: ollama serve');
      console.log('   3. Pull a model: ollama pull llama3.1:8b');
    }
  }
}

// Run the test
testOllamaIntegration().catch(console.error);