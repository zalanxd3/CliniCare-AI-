const pool = require('../config/database');
const openai = require('../config/openai');

class PredictiveAnalyticsService {
  /**
   * Predict patient readmission risk
   */
  async predictReadmissionRisk(patientId) {
    try {
      const query = `
        SELECT 
          a.id,
          COUNT(CASE WHEN a.status = 'completed' THEN 1 END) as visit_count,
          COUNT(CASE WHEN a.status = 'cancelled' THEN 1 END) as cancellations,
          AVG(EXTRACT(EPOCH FROM (a.appointment_time - CURRENT_TIMESTAMP))/3600/24) as days_since_visit,
          (SELECT COUNT(*) FROM patient_diagnoses WHERE patient_id = $1) as diagnosis_count,
          (SELECT COUNT(*) FROM patient_medications WHERE patient_id = $1) as medication_count
        FROM appointments a
        WHERE a.patient_id = $1
        GROUP BY a.id
      `;

      const result = await pool.query(query, [patientId]);
      const data = result.rows[0];

      // Calculate risk score (0-100)
      let riskScore = 0;
      if (data.visit_count < 2) riskScore += 20;
      if (data.cancellations > 2) riskScore += 15;
      if (data.diagnosis_count > 3) riskScore += 20;
      if (data.medication_count > 5) riskScore += 15;
      if (data.days_since_visit > 180) riskScore += 10;

      return {
        patientId,
        readmissionRiskScore: Math.min(riskScore, 100),
        riskLevel: riskScore > 70 ? 'High' : riskScore > 40 ? 'Medium' : 'Low',
        recommendation: riskScore > 70 ? 'Schedule follow-up call' : 'Monitor'
      };
    } catch (error) {
      throw new Error(`Readmission prediction failed: ${error.message}`);
    }
  }

  /**
   * Forecast appointment demand
   */
  async forecastDemand(clinicId, days = 30) {
    try {
      const query = `
        SELECT 
          DATE(appointment_time) as date,
          COUNT(*) as appointment_count,
          EXTRACT(DOW FROM appointment_time) as day_of_week
        FROM appointments
        WHERE clinic_id = $1 
        AND DATE(appointment_time) >= CURRENT_DATE - INTERVAL '90 days'
        GROUP BY DATE(appointment_time), EXTRACT(DOW FROM appointment_time)
        ORDER BY date DESC
      `;

      const result = await pool.query(query, [clinicId]);
      
      // Simple moving average forecast
      const avgByDayOfWeek = {};
      result.rows.forEach(row => {
        if (!avgByDayOfWeek[row.day_of_week]) {
          avgByDayOfWeek[row.day_of_week] = [];
        }
        avgByDayOfWeek[row.day_of_week].push(row.appointment_count);
      });

      const forecast = [];
      for (let i = 0; i < days; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        const dayOfWeek = date.getDay();
        const avg = avgByDayOfWeek[dayOfWeek] 
          ? Math.round(avgByDayOfWeek[dayOfWeek].reduce((a, b) => a + b, 0) / avgByDayOfWeek[dayOfWeek].length)
          : 10;
        
        forecast.push({
          date: date.toISOString().split('T')[0],
          expectedAppointments: avg
        });
      }

      return forecast;
    } catch (error) {
      throw new Error(`Demand forecasting failed: ${error.message}`);
    }
  }

  /**
   * Identify high-risk patients
   */
  async identifyHighRiskPatients(clinicId) {
    try {
      const query = `
        SELECT 
          p.id,
          p.first_name,
          p.last_name,
          COUNT(a.id) as appointment_count,
          SUM(CASE WHEN a.status = 'no_show' THEN 1 ELSE 0 END) as no_show_count,
          COUNT(pd.id) as diagnosis_count
        FROM patients p
        LEFT JOIN appointments a ON p.id = a.patient_id AND a.clinic_id = $1
        LEFT JOIN patient_diagnoses pd ON p.id = pd.patient_id
        GROUP BY p.id, p.first_name, p.last_name
        HAVING COUNT(a.id) > 0
        ORDER BY no_show_count DESC
        LIMIT 20
      `;

      const result = await pool.query(query, [clinicId]);
      return result.rows;
    } catch (error) {
      throw new Error(`High-risk patient identification failed: ${error.message}`);
    }
  }

  /**
   * Generate health insights
   */
  async generateHealthInsights(patientId) {
    try {
      const diagnosesQuery = `
        SELECT diagnosis_code, diagnosis_name, diagnosed_date
        FROM patient_diagnoses
        WHERE patient_id = $1
        ORDER BY diagnosed_date DESC
      `;

      const medsQuery = `
        SELECT medication_name, dosage, frequency
        FROM patient_medications
        WHERE patient_id = $1
      `;

      const diagnoses = await pool.query(diagnosesQuery, [patientId]);
      const medications = await pool.query(medsQuery, [patientId]);

      const prompt = `Generate clinical insights for a patient with:
        Diagnoses: ${diagnoses.rows.map(d => d.diagnosis_name).join(', ')}
        Medications: ${medications.rows.map(m => m.medication_name).join(', ')}
        
        Provide: 1) Key health concerns, 2) Medication interactions to watch, 3) Recommended follow-ups`;

      const response = await openai.createChatCompletion({
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.5,
        max_tokens: 300
      });

      return response.data.choices[0].message.content;
    } catch (error) {
      throw new Error(`Health insights generation failed: ${error.message}`);
    }
  }
}

module.exports = new PredictiveAnalyticsService();
