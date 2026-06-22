const express = require('express');
const { authenticate } = require('../middleware/auth');
const PredictiveAnalyticsService = require('../../services/predictive-analytics');
const router = express.Router();

router.get('/readmission-risk/:patientId', authenticate, async (req, res) => {
  try {
    const prediction = await PredictiveAnalyticsService.predictReadmissionRisk(req.params.patientId);
    res.json(prediction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/demand-forecast/:clinicId', authenticate, async (req, res) => {
  try {
    const forecast = await PredictiveAnalyticsService.forecastDemand(req.params.clinicId, req.query.days);
    res.json({ forecast });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
