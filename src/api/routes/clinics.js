const express = require('express');
const Clinic = require('../../models/Clinic');
const { authenticate, authorize } = require('../middleware/auth');
const { validateClinic } = require('../middleware/validation');

const router = express.Router();

/**
 * POST /api/v1/clinics
 * Create a new clinic
 */
router.post('/', validateClinic, async (req, res, next) => {
  try {
    const clinicData = req.body;
    const clinic = await Clinic.create(clinicData);

    res.status(201).json({
      message: 'Clinic created successfully',
      clinic
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/clinics/:clinicId
 * Get clinic details
 */
router.get('/:clinicId', authenticate, async (req, res, next) => {
  try {
    const clinic = await Clinic.findById(req.params.clinicId);
    
    if (!clinic) {
      return res.status(404).json({ error: 'Clinic not found' });
    }

    res.json({ clinic });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/v1/clinics/:clinicId
 * Update clinic settings
 */
router.put('/:clinicId', authenticate, authorize(['admin']), async (req, res, next) => {
  try {
    const clinic = await Clinic.update(req.params.clinicId, req.body);
    res.json({ message: 'Clinic updated', clinic });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
