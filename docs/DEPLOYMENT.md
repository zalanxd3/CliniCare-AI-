# Deployment Guide - CliniCare AI

## Local Development Setup

### Prerequisites
- Node.js 16+
- PostgreSQL 13+
- Redis 7+

### Installation

1. **Clone Repository**
   ```bash
   git clone https://github.com/zalanxd3/CliniCare-AI-.git
   cd CliniCare-AI
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

4. **Initialize Database**
   ```bash
   psql -U postgres -c "CREATE DATABASE clinicare_ai"
   psql -U postgres -d clinicare_ai < src/database/schema.sql
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```

## Docker Compose (Recommended)

### Quick Start

1. **Configure Environment**
   ```bash
   cp .env.example .env
   ```

2. **Start Services**
   ```bash
   docker-compose up -d
   ```

3. **Verify Setup**
   ```bash
   docker-compose ps
   curl http://localhost:3000/health
   ```

4. **View Logs**
   ```bash
   docker-compose logs -f api
   ```

## Production Deployment

### AWS ECS Fargate

1. **Build Docker Image**
   ```bash
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com
   
   docker build -t clinicare:latest .
   docker tag clinicare:latest YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/clinicare:latest
   docker push YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/clinicare:latest
   ```

2. **Create RDS PostgreSQL**
   ```bash
   aws rds create-db-instance \
     --db-instance-identifier clinicare-db \
     --db-instance-class db.t3.medium \
     --engine postgres \
     --master-username postgres \
     --master-user-password YOUR_PASSWORD \
     --allocated-storage 100 \
     --backup-retention-period 30
   ```

3. **Create ElastiCache Redis**
   ```bash
   aws elasticache create-cache-cluster \
     --cache-cluster-id clinicare-redis \
     --cache-node-type cache.t3.micro \
     --engine redis \
     --num-cache-nodes 1
   ```

4. **Create ECS Task Definition**
   - Container image: from ECR
   - Memory: 512 MB
   - CPU: 256 units
   - Environment variables from .env

5. **Create ECS Service**
   - Load balancer: ALB
   - Port: 3000
   - Health check: /health
   - Auto-scaling: 2-4 tasks

### Kubernetes Deployment

1. **Create Namespace**
   ```bash
   kubectl create namespace clinicare
   ```

2. **Create ConfigMap & Secrets**
   ```bash
   kubectl create configmap clinicare-config \
     --from-env-file=.env \
     -n clinicare
   
   kubectl create secret generic clinicare-secrets \
     --from-literal=JWT_SECRET=your_secret \
     -n clinicare
   ```

3. **Deploy PostgreSQL**
   ```bash
   kubectl apply -f k8s/postgres-statefulset.yaml -n clinicare
   ```

4. **Deploy Redis**
   ```bash
   kubectl apply -f k8s/redis-deployment.yaml -n clinicare
   ```

5. **Deploy API**
   ```bash
   kubectl apply -f k8s/api-deployment.yaml -n clinicare
   kubectl apply -f k8s/api-service.yaml -n clinicare
   ```

## SSL/TLS Setup

### Let's Encrypt with Nginx

1. **Install Certbot**
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   ```

2. **Generate Certificate**
   ```bash
   sudo certbot certonly --nginx -d api.clinicare.com
   ```

3. **Configure Nginx**
   ```nginx
   server {
       listen 443 ssl http2;
       server_name api.clinicare.com;
       
       ssl_certificate /etc/letsencrypt/live/api.clinicare.com/fullchain.pem;
       ssl_certificate_key /etc/letsencrypt/live/api.clinicare.com/privkey.pem;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

## HIPAA Compliance Setup

### Data Encryption
- Generate 32-character encryption key
- Set ENCRYPTION_KEY in .env
- All PII automatically encrypted at rest

### Audit Logging
- All access logged to audit_logs table
- Includes user, action, entity, timestamp
- Retention: 2555 days (7 years)

### Access Control
- RBAC: admin, doctor, nurse, receptionist
- JWT token authentication
- Session management

### Monitoring & Logging

```bash
# View logs
docker-compose logs -f api

# Health check
curl http://localhost:3000/health

# CloudWatch (AWS)
aws logs tail /clinicare/api --follow
```

## Backup & Recovery

### Database Backup
```bash
pg_dump -h localhost -U postgres clinicare_ai > backup.sql
```

### Database Restore
```bash
psql -h localhost -U postgres clinicare_ai < backup.sql
```

### Automated Backups (AWS)
```bash
aws rds create-db-snapshot \
  --db-instance-identifier clinicare-db \
  --db-snapshot-identifier clinicare-backup-$(date +%Y%m%d)
```
