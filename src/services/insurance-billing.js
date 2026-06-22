const pool = require('../config/database');
const axios = require('axios');

class InsuranceBillingService {
  /**
   * Verify patient insurance
   */
  async verifyInsurance(insuranceData) {
    try {
      const query = `
        SELECT * FROM patient_insurance
        WHERE patient_id = $1 AND status = 'active'
        LIMIT 1
      `;

      const result = await pool.query(query, [insuranceData.patientId]);
      
      if (result.rows.length === 0) {
        return { verified: false, message: 'No active insurance found' };
      }

      const insurance = result.rows[0];
      return {
        verified: true,
        insuranceProvider: insurance.provider,
        memberId: insurance.member_id,
        groupId: insurance.group_id,
        effectiveDate: insurance.effective_date,
        copay: insurance.copay,
        deductible: insurance.deductible
      };
    } catch (error) {
      throw new Error(`Insurance verification failed: ${error.message}`);
    }
  }

  /**
   * Process insurance claim
   */
  async processClaim(claimData) {
    try {
      const { patientId, appointmentId, serviceCode, amount } = claimData;

      const query = `
        INSERT INTO insurance_claims
        (patient_id, appointment_id, service_code, amount, status, created_at)
        VALUES ($1, $2, $3, $4, $5, NOW())
        RETURNING *
      `;

      const result = await pool.query(query, [
        patientId,
        appointmentId,
        serviceCode,
        amount,
        'pending'
      ]);

      return result.rows[0];
    } catch (error) {
      throw new Error(`Claim processing failed: ${error.message}`);
    }
  }

  /**
   * Check claim status
   */
  async checkClaimStatus(claimId) {
    try {
      const query = `
        SELECT * FROM insurance_claims WHERE id = $1
      `;

      const result = await pool.query(query, [claimId]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to check claim status: ${error.message}`);
    }
  }

  /**
   * Calculate patient responsibility
   */
  async calculateResponsibility(patientId, serviceAmount) {
    try {
      const insuranceQuery = `
        SELECT copay, deductible, out_of_pocket_max
        FROM patient_insurance
        WHERE patient_id = $1 AND status = 'active'
      `;

      const result = await pool.query(insuranceQuery, [patientId]);
      
      if (result.rows.length === 0) {
        return { patientResponsibility: serviceAmount, breakdown: 'No insurance' };
      }

      const insurance = result.rows[0];
      const insurancePortion = serviceAmount - insurance.copay;
      const patientResponsibility = Math.min(insurance.copay, insurance.out_of_pocket_max);

      return {
        totalAmount: serviceAmount,
        insurancePortion: insurancePortion,
        patientResponsibility: patientResponsibility,
        breakdown: {
          copay: insurance.copay,
          deductible: insurance.deductible
        }
      };
    } catch (error) {
      throw new Error(`Responsibility calculation failed: ${error.message}`);
    }
  }

  /**
   * Generate billing report
   */
  async generateBillingReport(clinicId, startDate, endDate) {
    try {
      const query = `
        SELECT 
          COUNT(*) as total_claims,
          SUM(amount) as total_amount,
          SUM(CASE WHEN status = 'approved' THEN amount ELSE 0 END) as approved_amount,
          SUM(CASE WHEN status = 'denied' THEN amount ELSE 0 END) as denied_amount,
          SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END) as pending_amount,
          ROUND(SUM(CASE WHEN status = 'approved' THEN amount ELSE 0 END)::numeric / COUNT(*) * 100, 2) as approval_rate
        FROM insurance_claims
        WHERE clinic_id = $1 
        AND DATE(created_at) BETWEEN $2 AND $3
      `;

      const result = await pool.query(query, [clinicId, startDate, endDate]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to generate billing report: ${error.message}`);
    }
  }
}

module.exports = new InsuranceBillingService();
