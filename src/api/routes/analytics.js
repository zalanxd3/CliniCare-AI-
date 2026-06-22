const express = require('express');
const PredictiveAnalyticsService = require('../../services/predictive-analytics');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/v1/analytics/readmission-risk/:patientId
 * Get patient readmission risk
 */
router.get('/readmission-risk/:patientId', authenticate, async (req, res, next) => {
  try {
    const prediction = await PredictiveAnalyticsService.predictReadmissionRisk(
      req.params.patientId
    );
    res.json(prediction);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/analytics/demand-forecast/:clinicId
 * Forecast appointment demand
 */
router.get('/demand-forecast/:clinicId', authenticate, async (req, res, next) => {
  try {
    const { days } = req.query;
    const forecast = await PredictiveAnalyticsService.forecastDemand(
      req.params.clinicId,
      days || 30
    );
    res.json({ forecast });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/analytics/high-risk-patients/:clinicId
 * Get high-risk patients list
 */
router.get('/high-risk-patients/:clinicId', authenticate, authorize(['admin', 'doctor']), async (req, res, next) => {
  try {
    const patients = await PredictiveAnalyticsService.identifyHighRiskPatients(
      req.params.clinicId
    );
    res.json({ patients });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/analytics/health-insights/:patientId
 * Get health insights for patient
 */
router.get('/health-insights/:patientId', authenticate, async (req, res, next) => {
  try {
    const insights = await PredictiveAnalyticsService.generateHealthInsights(
      req.params.patientId
    );
    res.json({ insights });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
