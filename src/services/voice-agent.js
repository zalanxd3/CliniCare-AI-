const openai = require('../config/openai');
const pool = require('../config/database');
const redis = require('../config/redis');

class VoiceAgentService {
  /**
   * Process patient intake through voice
   */
  async processPatientIntake(callData) {
    try {
      const systemPrompt = `You are a professional healthcare intake assistant. 
        Your role is to:
        1. Greet the patient warmly
        2. Ask for basic information (name, DOB, insurance)
        3. Understand reason for visit
        4. Collect medical history
        5. Identify any urgent concerns
        
        Be empathetic, clear, and professional. If urgent, escalate to human staff.`;

      const response = await openai.createChatCompletion({
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: callData.transcription }
        ],
        temperature: 0.7,
        max_tokens: 500
      });

      return response.data.choices[0].message.content;
    } catch (error) {
      throw new Error(`Voice intake processing failed: ${error.message}`);
    }
  }

  /**
   * Handle emergency detection
   */
  async detectEmergency(transcript) {
    try {
      const emergencyPrompt = `Analyze this patient statement and determine if it indicates a medical emergency.
        Response format: {"isEmergency": boolean, "severity": 1-5, "reason": "string"}
        
        Patient statement: ${transcript}`;

      const response = await openai.createChatCompletion({
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: emergencyPrompt }],
        temperature: 0.3,
        max_tokens: 200
      });

      const result = JSON.parse(response.data.choices[0].message.content);
      return result;
    } catch (error) {
      throw new Error(`Emergency detection failed: ${error.message}`);
    }
  }

  /**
   * Generate contextual responses
   */
  async generateVoiceResponse(context) {
    try {
      const prompt = `Generate a brief, natural-sounding response for a healthcare voice agent.
        Context: ${JSON.stringify(context)}
        
        Response should be:
        - Concise (under 100 words)
        - Professional but friendly
        - Action-oriented
        - HIPAA compliant`;

      const response = await openai.createChatCompletion({
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.6,
        max_tokens: 150
      });

      return response.data.choices[0].message.content;
    } catch (error) {
      throw new Error(`Voice response generation failed: ${error.message}`);
    }
  }

  /**
   * Extract patient information from call
   */
  async extractPatientInfo(transcript) {
    try {
      const extractionPrompt = `Extract patient information from this call transcript.
        Return JSON format:
        {
          "name": "string",
          "dateOfBirth": "YYYY-MM-DD",
          "phoneNumber": "string",
          "insurance": "string",
          "reasonForVisit": "string",
          "symptoms": ["array of symptoms"],
          "lastVisit": "date or null",
          "medications": ["array of medications"]
        }
        
        Transcript: ${transcript}`;

      const response = await openai.createChatCompletion({
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: extractionPrompt }],
        temperature: 0.3,
        max_tokens: 400
      });

      return JSON.parse(response.data.choices[0].message.content);
    } catch (error) {
      throw new Error(`Patient info extraction failed: ${error.message}`);
    }
  }
}

module.exports = new VoiceAgentService();
