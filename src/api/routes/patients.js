const express = require('express');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.post('/', authenticate, (req, res) => {
  res.status(201).json({ message: 'Patient created', patient: req.body });
});

router.get('/:patientId', authenticate, (req, res) => {
  res.json({ patient: { id: req.params.patientId } });
});

module.exports = router;
