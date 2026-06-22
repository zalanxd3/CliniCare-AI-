const express = require('express');
const Patient = require('../../models/Patient');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/v1/patients
 * Create new patient
 */
router.post('/', authenticate, async (req, res, next) => {
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json({
      message: 'Patient created successfully',
      patient
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/patients/:patientId
 * Get patient details
 */
router.get('/:patientId', authenticate, async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.patientId);
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    res.json({ patient });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/patients/:patientId/medical-history
 * Get patient medical history
 */
router.get('/:patientId/medical-history', authenticate, async (req, res, next) => {
  try {
    const history = await Patient.getMedicalHistory(req.params.patientId);
    res.json({ history });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
