const openai = require('../config/openai');

class VoiceAgentService {
  async processPatientIntake(callData) {
    const response = await openai.createChatCompletion({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are a healthcare intake assistant' },
        { role: 'user', content: callData.transcription }
      ],
      temperature: 0.7,
      max_tokens: 500
    });
    return response.data.choices[0].message.content;
  }

  async detectEmergency(transcript) {
    const response = await openai.createChatCompletion({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: `Is this a medical emergency? ${transcript}` }],
      temperature: 0.3,
      max_tokens: 200
    });
    return JSON.parse(response.data.choices[0].message.content);
  }
}

module.exports = new VoiceAgentService();
