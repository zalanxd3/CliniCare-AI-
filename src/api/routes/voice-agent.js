const express = require('express');
const twilioClient = require('../../config/twilio');
const VoiceAgentService = require('../../services/voice-agent');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/v1/voice-agent/initiate-call
 * Initiate outbound call
 */
router.post('/initiate-call', authenticate, async (req, res, next) => {
  try {
    const { patientPhone, clinicPhone } = req.body;

    const call = await twilioClient.calls.create({
      url: `${process.env.API_BASE_URL}/api/v1/voice-agent/handle-call`,
      to: patientPhone,
      from: clinicPhone || process.env.TWILIO_PHONE_NUMBER
    });

    res.json({
      message: 'Call initiated',
      callSid: call.sid,
      status: call.status
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/voice-agent/handle-call
 * Handle incoming/outgoing call
 */
router.post('/handle-call', async (req, res, next) => {
  try {
    const response = new (require('twilio').twiml.VoiceResponse)();
    
    response.gather({
      numDigits: 1,
      action: `${process.env.API_BASE_URL}/api/v1/voice-agent/process-input`,
      method: 'POST'
    }).say('Thank you for calling. Press 1 for appointment booking, 2 for insurance verification, or 3 for patient intake.');

    res.type('text/xml');
    res.send(response.toString());
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/voice-agent/process-transcript
 * Process call transcript
 */
router.post('/process-transcript', authenticate, async (req, res, next) => {
  try {
    const { transcript, callType } = req.body;

    let result;
    if (callType === 'intake') {
      result = await VoiceAgentService.extractPatientInfo(transcript);
    } else if (callType === 'emergency-check') {
      result = await VoiceAgentService.detectEmergency(transcript);
    } else {
      result = await VoiceAgentService.processPatientIntake({
        transcription: transcript
      });
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
