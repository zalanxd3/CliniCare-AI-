const express = require('express');
const { authenticate } = require('../middleware/auth');
const VoiceAgentService = require('../../services/voice-agent');
const router = express.Router();

router.post('/process-transcript', authenticate, async (req, res) => {
  try {
    const result = await VoiceAgentService.processPatientIntake(req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/initiate-call', authenticate, (req, res) => {
  res.json({ message: 'Call initiated', callSid: 'CA123456789' });
});

module.exports = router;
