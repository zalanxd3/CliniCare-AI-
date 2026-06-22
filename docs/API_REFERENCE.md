# API Reference - CliniCare AI

## Base URL
```
https://api.clinicare.com/api/v1
```

## Authentication
All requests require JWT token:
```
Authorization: Bearer <jwt_token>
```

## Authentication Endpoints

### Register Staff
```http
POST /auth/register
Content-Type: application/json

{
  "email": "doctor@clinic.com",
  "password": "securepassword123",
  "firstName": "John",
  "lastName": "Doe",
  "userType": "doctor",
  "clinicId": "clinic-uuid"
}

Response: 201 Created
{
  "message": "User registered successfully",
  "user": {...},
  "token": "eyJhbGc..."
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "doctor@clinic.com",
  "password": "securepassword123"
}

Response: 200 OK
{
  "message": "Login successful",
  "user": {...},
  "token": "eyJhbGc..."
}
```

## Voice Agent Endpoints

### Initiate Call
```http
POST /voice-agent/initiate-call
Authorization: Bearer <token>
Content-Type: application/json

{
  "patientPhone": "+1234567890",
  "clinicPhone": "+1987654321"
}

Response: 200 OK
{
  "message": "Call initiated",
  "callSid": "CA1234567890abcdef",
  "status": "queued"
}
```

### Process Transcript
```http
POST /voice-agent/process-transcript
Authorization: Bearer <token>
Content-Type: application/json

{
  "transcript": "I've had a headache for 2 days",
  "callType": "intake"
}

Response: 200 OK
{
  "name": "John",
  "symptoms": ["headache"],
  "duration": "2 days",
  "severity": "moderate"
}
```

## Appointment Endpoints

### Get Available Slots
```http
GET /appointments/available/clinic-id?date=2024-02-15&duration=30
Authorization: Bearer <token>

Response: 200 OK
{
  "slots": [
    {
      "time": "2024-02-15T09:00:00Z",
      "duration": 30
    },
    {
      "time": "2024-02-15T09:30:00Z",
      "duration": 30
    }
  ]
}
```

### Book Appointment
```http
POST /appointments
Authorization: Bearer <token>
Content-Type: application/json

{
  "patientId": "patient-uuid",
  "clinicId": "clinic-uuid",
  "appointmentTime": "2024-02-15T14:00:00Z",
  "appointmentType": "checkup",
  "notes": "Regular checkup"
}

Response: 201 Created
{
  "message": "Appointment booked successfully",
  "appointment": {...}
}
```

### Check No-Show Risk
```http
GET /appointments/appointment-id/no-show-risk?patientId=patient-uuid
Authorization: Bearer <token>

Response: 200 OK
{
  "appointmentId": "appointment-uuid",
  "noShowRiskScore": 25,
  "recommendation": "Send reminder call"
}
```

## Insurance Endpoints

### Verify Insurance
```http
POST /insurance/verify
Authorization: Bearer <token>
Content-Type: application/json

{
  "patientId": "patient-uuid"
}

Response: 200 OK
{
  "verified": true,
  "insuranceProvider": "Blue Cross",
  "memberId": "BC123456789",
  "copay": 30,
  "deductible": 1000
}
```

### Submit Claim
```http
POST /insurance/submit-claim
Authorization: Bearer <token>
Content-Type: application/json

{
  "patientId": "patient-uuid",
  "appointmentId": "appointment-uuid",
  "serviceCode": "D1110",
  "amount": 150.00
}

Response: 201 Created
{
  "message": "Claim submitted successfully",
  "claim": {...}
}
```

### Get Billing Report
```http
GET /insurance/billing-report/clinic-uuid?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer <token>

Response: 200 OK
{
  "report": {
    "totalClaims": 245,
    "totalAmount": 45000,
    "approvedAmount": 42000,
    "approvalRate": 93.33
  }
}
```

## Analytics Endpoints

### Readmission Risk
```http
GET /analytics/readmission-risk/patient-uuid
Authorization: Bearer <token>

Response: 200 OK
{
  "readmissionRiskScore": 65,
  "riskLevel": "High",
  "recommendation": "Schedule follow-up call"
}
```

### Demand Forecast
```http
GET /analytics/demand-forecast/clinic-uuid?days=30
Authorization: Bearer <token>

Response: 200 OK
{
  "forecast": [
    {
      "date": "2024-02-15",
      "expectedAppointments": 12
    }
  ]
}
```

### High-Risk Patients
```http
GET /analytics/high-risk-patients/clinic-uuid
Authorization: Bearer <token>

Response: 200 OK
{
  "patients": [
    {
      "id": "patient-uuid",
      "firstName": "Jane",
      "lastName": "Doe",
      "noShowCount": 3
    }
  ]
}
```

## Error Responses

### 400 Bad Request
```json
{
  "error": "Invalid request format"
}
```

### 401 Unauthorized
```json
{
  "error": "No token provided"
}
```

### 403 Forbidden
```json
{
  "error": "Insufficient permissions"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal Server Error"
}
```
