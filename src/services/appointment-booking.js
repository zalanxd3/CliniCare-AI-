const pool = require('../config/database');
const openai = require('../config/openai');

class AppointmentBookingService {
  /**
   * Get available appointment slots
   */
  async getAvailableSlots(clinicId, date, duration = 30) {
    try {
      const query = `
        SELECT 
          DATE(appointment_time) as date,
          EXTRACT(HOUR FROM appointment_time) as hour,
          COUNT(*) as booked_count
        FROM appointments
        WHERE clinic_id = $1 AND DATE(appointment_time) = $2 AND status != 'cancelled'
        GROUP BY DATE(appointment_time), EXTRACT(HOUR FROM appointment_time)
      `;

      const result = await pool.query(query, [clinicId, date]);
      const bookedSlots = result.rows;

      // Generate available slots (9 AM to 5 PM)
      const availableSlots = [];
      for (let hour = 9; hour < 17; hour++) {
        for (let minute = 0; minute < 60; minute += duration) {
          const slotTime = new Date(date);
          slotTime.setHours(hour, minute, 0);
          
          const isBooked = bookedSlots.some(b => b.hour === hour);
          if (!isBooked) {
            availableSlots.push({
              time: slotTime.toISOString(),
              duration: duration
            });
          }
        }
      }

      return availableSlots;
    } catch (error) {
      throw new Error(`Failed to get available slots: ${error.message}`);
    }
  }

  /**
   * Book appointment
   */
  async bookAppointment(appointmentData) {
    try {
      const { clinicId, patientId, appointmentTime, appointmentType, notes } = appointmentData;

      const query = `
        INSERT INTO appointments 
        (clinic_id, patient_id, appointment_time, appointment_type, status, notes, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, NOW())
        RETURNING *
      `;

      const result = await pool.query(query, [
        clinicId,
        patientId,
        appointmentTime,
        appointmentType,
        'confirmed',
        notes
      ]);

      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to book appointment: ${error.message}`);
    }
  }

  /**
   * Predict no-shows
   */
  async predictNoShow(patientId, appointmentId) {
    try {
      const query = `
        SELECT 
          COUNT(*) as total_appointments,
          SUM(CASE WHEN status = 'no_show' THEN 1 ELSE 0 END) as no_shows,
          MAX(appointment_time) as last_appointment
        FROM appointments
        WHERE patient_id = $1
      `;

      const result = await pool.query(query, [patientId]);
      const stats = result.rows[0];

      // Calculate no-show rate
      const noShowRate = stats.total_appointments > 0 
        ? (stats.no_shows / stats.total_appointments) * 100 
        : 0;

      return {
        appointmentId,
        noShowRiskScore: noShowRate,
        recommendation: noShowRate > 20 ? 'Send reminder call' : 'Standard reminder'
      };
    } catch (error) {
      throw new Error(`No-show prediction failed: ${error.message}`);
    }
  }

  /**
   * Send appointment reminders
   */
  async sendReminders(clinicId) {
    try {
      const query = `
        SELECT a.*, p.email, p.phone_number
        FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        WHERE a.clinic_id = $1 
        AND a.status = 'confirmed'
        AND DATE(a.appointment_time) = CURRENT_DATE + INTERVAL '1 day'
      `;

      const result = await pool.query(query, [clinicId]);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch reminder appointments: ${error.message}`);
    }
  }
}

module.exports = new AppointmentBookingService();
