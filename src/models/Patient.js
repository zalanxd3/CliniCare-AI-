const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const EncryptionService = require('../services/encryption');

class Patient {
  /**
   * Create a new patient
   */
  static async create(patientData) {
    const { clinicId, firstName, lastName, dateOfBirth, email, phoneNumber, insuranceId } = patientData;
    const patientId = uuidv4();

    const query = `
      INSERT INTO patients 
      (id, clinic_id, first_name, last_name, date_of_birth, email, phone_number, insurance_id, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
      RETURNING *
    `;

    const result = await pool.query(query, [
      patientId,
      clinicId,
      firstName,
      lastName,
      dateOfBirth,
      EncryptionService.encrypt(email),
      EncryptionService.encrypt(phoneNumber),
      insuranceId
    ]);
    return result.rows[0];
  }

  /**
   * Find patient by ID
   */
  static async findById(patientId) {
    const query = 'SELECT * FROM patients WHERE id = $1';
    const result = await pool.query(query, [patientId]);
    if (result.rows[0]) {
      result.rows[0].email = EncryptionService.decrypt(result.rows[0].email);
      result.rows[0].phone_number = EncryptionService.decrypt(result.rows[0].phone_number);
    }
    return result.rows[0];
  }

  /**
   * Get patient medical history
   */
  static async getMedicalHistory(patientId) {
    const query = `
      SELECT 
        (SELECT json_agg(to_json(d.*)) FROM patient_diagnoses d WHERE d.patient_id = $1) as diagnoses,
        (SELECT json_agg(to_json(m.*)) FROM patient_medications m WHERE m.patient_id = $1) as medications,
        (SELECT json_agg(to_json(a.*)) FROM appointments a WHERE a.patient_id = $1 LIMIT 10) as recent_visits
    `;
    
    const result = await pool.query(query, [patientId]);
    return result.rows[0];
  }
}

module.exports = Patient;
