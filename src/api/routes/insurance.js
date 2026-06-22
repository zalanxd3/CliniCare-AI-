const express = require('express');
const { authenticate } = require('../middleware/auth');
const InsuranceBillingService = require('../../services/insurance-billing');
const router = express.Router();

router.post('/verify', authenticate, async (req, res) => {
  try {
    const result = await InsuranceBillingService.verifyInsurance(req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/submit-claim', authenticate, async (req, res) => {
  try {
    const claim = await InsuranceBillingService.processClaim(req.body);
    res.status(201).json({ message: 'Claim submitted', claim });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
