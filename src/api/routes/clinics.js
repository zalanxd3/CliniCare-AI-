const express = require('express');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.get('/:clinicId', authenticate, (req, res) => {
  res.json({ clinic: { id: req.params.clinicId } });
});

router.post('/', (req, res) => {
  res.status(201).json({ message: 'Clinic created', clinic: req.body });
});

module.exports = router;
