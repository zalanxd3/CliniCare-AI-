const pool = require('../config/database');

class InsuranceBillingService {
  async verifyInsurance(insuranceData) {
    const query = `
      SELECT * FROM patient_insurance
      WHERE patient_id = $1 AND status = 'active' LIMIT 1
    `;
    const result = await pool.query(query, [insuranceData.patientId]);
    if (result.rows.length === 0) {
      return { verified: false, message: 'No active insurance' };
    }
    return { verified: true, ...result.rows[0] };
  }

  async processClaim(claimData) {
    const query = `
      INSERT INTO insurance_claims (patient_id, appointment_id, service_code, amount, status, created_at)
      VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING *
    `;
    const result = await pool.query(query, [
      claimData.patientId,
      claimData.appointmentId,
      claimData.serviceCode,
      claimData.amount,
      'pending'
    ]);
    return result.rows[0];
  }
}

module.exports = new InsuranceBillingService();
