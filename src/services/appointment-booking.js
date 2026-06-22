const pool = require('../config/database');

class AppointmentBookingService {
  async getAvailableSlots(clinicId, date, duration = 30) {
    const query = `
      SELECT DATE(appointment_time) as date, EXTRACT(HOUR FROM appointment_time) as hour, COUNT(*) as booked_count
      FROM appointments
      WHERE clinic_id = $1 AND DATE(appointment_time) = $2
      GROUP BY DATE(appointment_time), EXTRACT(HOUR FROM appointment_time)
    `;
    const result = await pool.query(query, [clinicId, date]);
    return result.rows;
  }

  async bookAppointment(appointmentData) {
    const query = `
      INSERT INTO appointments (clinic_id, patient_id, appointment_time, appointment_type, status, created_at)
      VALUES ($1, $2, $3, $4, $5, NOW())
      RETURNING *
    `;
    const result = await pool.query(query, [
      appointmentData.clinicId,
      appointmentData.patientId,
      appointmentData.appointmentTime,
      appointmentData.appointmentType,
      'confirmed'
    ]);
    return result.rows[0];
  }

  async predictNoShow(patientId) {
    const query = `
      SELECT COUNT(*) as total, SUM(CASE WHEN status = 'no_show' THEN 1 ELSE 0 END) as no_shows
      FROM appointments WHERE patient_id = $1
    `;
    const result = await pool.query(query, [patientId]);
    const stats = result.rows[0];
    const rate = stats.total > 0 ? (stats.no_shows / stats.total) * 100 : 0;
    return { riskScore: rate, recommendation: rate > 20 ? 'Send reminder' : 'Standard reminder' };
  }
}

module.exports = new AppointmentBookingService();
