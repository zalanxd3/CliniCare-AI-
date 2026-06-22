const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class Clinic {
  /**
   * Create a new clinic
   */
  static async create(clinicData) {
    const { clinicName, clinicType, address, phone, email, licenseNumber } = clinicData;
    const clinicId = uuidv4();

    const query = `
      INSERT INTO clinics (id, clinic_name, clinic_type, address, phone, email, license_number, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
      RETURNING *
    `;

    const result = await pool.query(query, [
      clinicId,
      clinicName,
      clinicType,
      address,
      phone,
      email,
      licenseNumber
    ]);
    return result.rows[0];
  }

  /**
   * Find clinic by ID
   */
  static async findById(clinicId) {
    const query = 'SELECT * FROM clinics WHERE id = $1';
    const result = await pool.query(query, [clinicId]);
    return result.rows[0];
  }

  /**
   * Update clinic
   */
  static async update(clinicId, updateData) {
    const fields = Object.keys(updateData);
    const values = Object.values(updateData);
    
    const setClause = fields.map((field, index) => `${field} = $${index + 1}`).join(', ');
    const query = `UPDATE clinics SET ${setClause} WHERE id = $${fields.length + 1} RETURNING *`;
    
    const result = await pool.query(query, [...values, clinicId]);
    return result.rows[0];
  }
}

module.exports = Clinic;
