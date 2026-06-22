const express = require('express');
const InsuranceBillingService = require('../../services/insurance-billing');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/v1/insurance/verify
 * Verify patient insurance
 */
router.post('/verify', authenticate, async (req, res, next) => {
  try {
    const verification = await InsuranceBillingService.verifyInsurance(req.body);
    res.json(verification);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/insurance/submit-claim
 * Submit insurance claim
 */
router.post('/submit-claim', authenticate, authorize(['admin', 'nurse']), async (req, res, next) => {
  try {
    const claim = await InsuranceBillingService.processClaim(req.body);
    res.status(201).json({
      message: 'Claim submitted successfully',
      claim
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/insurance/claim/:claimId
 * Check claim status
 */
router.get('/claim/:claimId', authenticate, async (req, res, next) => {
  try {
    const claim = await InsuranceBillingService.checkClaimStatus(req.params.claimId);
    res.json(claim);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/insurance/calculate-responsibility
 * Calculate patient responsibility
 */
router.post('/calculate-responsibility', authenticate, async (req, res, next) => {
  try {
    const { patientId, serviceAmount } = req.body;
    const responsibility = await InsuranceBillingService.calculateResponsibility(
      patientId,
      serviceAmount
    );
    res.json(responsibility);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/insurance/billing-report/:clinicId
 * Generate billing report
 */
router.get('/billing-report/:clinicId', authenticate, authorize(['admin']), async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await InsuranceBillingService.generateBillingReport(
      req.params.clinicId,
      startDate,
      endDate
    );
    res.json({ report });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
