# Integration Guide - CliniCare AI

## Quick Start

### Prerequisites
- Node.js 16+
- PostgreSQL 13+
- Redis 7+
- OpenAI API key
- Twilio account

## Practice Management System Integration

### Dentrix Integration

1. **Get API Credentials**
   - Log into Dentrix
   - Navigate to Admin > API Settings
   - Generate API key and secret

2. **Configure CliniCare AI**
   ```bash
   DENTRIX_API_KEY=your_api_key
   ```

3. **Sync Data**
   ```bash
   curl -X POST http://localhost:3000/api/v1/integrations/dentrix/sync \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json"
   ```

### Epic EHR Integration

1. **FHIR API Setup**
   - Enable FHIR API in Epic
   - Get OAuth 2.0 credentials
   - Whitelist CliniCare IP address

2. **OAuth Configuration**
   ```javascript
   const config = {
     clientId: 'your_epic_client_id',
     clientSecret: 'your_epic_secret',
     baseUrl: 'your_epic_fhir_endpoint'
   };
   ```

## Voice Agent Setup

### Twilio Configuration

1. **Create Twilio Account**
   - Go to twilio.com
   - Sign up for account
   - Verify phone number

2. **Get Credentials**
   ```
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

3. **Configure Webhooks**
   ```
   Voice Webhook: https://your-api.com/api/v1/voice-agent/handle-call
   Status Webhook: https://your-api.com/api/v1/voice-agent/status
   ```

### Voice Features

#### Patient Intake
```bash
curl -X POST http://localhost:3000/api/v1/voice-agent/process-transcript \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "transcript": "Hello, I have chest pain for 3 days",
    "callType": "intake"
  }'
```

#### Emergency Detection
```bash
curl -X POST http://localhost:3000/api/v1/voice-agent/process-transcript \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "transcript": "I cannot breathe",
    "callType": "emergency-check"
  }'
```

## Appointment Booking

### Check Availability
```bash
curl -X GET "http://localhost:3000/api/v1/appointments/available/clinic-id?date=2024-02-15&duration=30" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Book Appointment
```bash
curl -X POST http://localhost:3000/api/v1/appointments \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "patient-uuid",
    "clinicId": "clinic-uuid",
    "appointmentTime": "2024-02-15T14:00:00Z",
    "appointmentType": "checkup",
    "notes": "Regular dental checkup"
  }'
```

## Insurance Integration

### Verify Insurance
```bash
curl -X POST http://localhost:3000/api/v1/insurance/verify \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "patient-uuid"
  }'
```

### Submit Claim
```bash
curl -X POST http://localhost:3000/api/v1/insurance/submit-claim \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "patient-uuid",
    "appointmentId": "appointment-uuid",
    "serviceCode": "D1110",
    "amount": 150.00
  }'
```

## Analytics & Reporting

### Readmission Risk
```bash
curl -X GET http://localhost:3000/api/v1/analytics/readmission-risk/patient-uuid \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Demand Forecast
```bash
curl -X GET "http://localhost:3000/api/v1/analytics/demand-forecast/clinic-uuid?days=30" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Troubleshooting

### Voice Call Issues
- Verify Twilio credentials
- Check webhook URLs
- Enable detailed logging

### Insurance Verification Failures
- Verify patient insurance data
- Check clearinghouse credentials
- Review claim denials

### Database Encryption
- Ensure ENCRYPTION_KEY is set
- Key must be 32+ characters
- Regenerate key regularly
