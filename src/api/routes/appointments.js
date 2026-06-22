const express = require('express');
const AppointmentBookingService = require('../../services/appointment-booking');
const { authenticate, authorize } = require('../middleware/auth');
const { validateAppointment } = require('../middleware/validation');

const router = express.Router();

/**
 * GET /api/v1/appointments/available/:clinicId
 * Get available appointment slots
 */
router.get('/available/:clinicId', authenticate, async (req, res, next) => {
  try {
    const { date, duration } = req.query;
    const slots = await AppointmentBookingService.getAvailableSlots(
      req.params.clinicId,
      date,
      duration || 30
    );
    res.json({ slots });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/appointments
 * Book appointment
 */
router.post('/', authenticate, validateAppointment, async (req, res, next) => {
  try {
    const appointment = await AppointmentBookingService.bookAppointment(req.body);
    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/appointments/:appointmentId/no-show-risk
 * Check no-show prediction
 */
router.get('/:appointmentId/no-show-risk', authenticate, async (req, res, next) => {
  try {
    const { patientId } = req.query;
    const prediction = await AppointmentBookingService.predictNoShow(
      patientId,
      req.params.appointmentId
    );
    res.json(prediction);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
