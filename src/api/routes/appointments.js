const express = require('express');
const { authenticate } = require('../middleware/auth');
const AppointmentBookingService = require('../../services/appointment-booking');
const router = express.Router();

router.get('/available/:clinicId', authenticate, async (req, res) => {
  try {
    const slots = await AppointmentBookingService.getAvailableSlots(req.params.clinicId, req.query.date);
    res.json({ slots });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const appointment = await AppointmentBookingService.bookAppointment(req.body);
    res.status(201).json({ message: 'Appointment booked', appointment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
