const pool = require('../config/database');

class PredictiveAnalyticsService {
  async predictReadmissionRisk(patientId) {
    let riskScore = 0;
    const query = `SELECT COUNT(*) as visit_count FROM appointments WHERE patient_id = $1`;
    const result = await pool.query(query, [patientId]);
    if (result.rows[0].visit_count < 2) riskScore += 30;
    return {
      patientId,
      readmissionRiskScore: riskScore,
      riskLevel: riskScore > 70 ? 'High' : 'Low'
    };
  }

  async forecastDemand(clinicId, days = 30) {
    const forecast = [];
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      forecast.push({ date: date.toISOString().split('T')[0], expectedAppointments: 10 });
    }
    return forecast;
  }
}

module.exports = new PredictiveAnalyticsService();
