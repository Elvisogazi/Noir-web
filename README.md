# NOIR — Bar Website

A clean, dark-luxury bar website with a Node.js/Express backend.

## Stack
- **Frontend**: Vanilla HTML/CSS/JS (no build step needed)
- **Backend**: Node.js + Express
- **API**: REST — menu, events, reservations

## Local Development

```bash
npm install
npm run dev       # uses nodemon
# visit http://localhost:3000
```

## Deploy to AWS (3 options)

### Option 1 — AWS App Runner (Easiest, ~5 min)
1. Push repo to GitHub
2. Go to **AWS App Runner** → Create service
3. Connect your GitHub repo → select `Node.js 20`
4. Set start command: `node server.js`
5. Set port: `3000`
6. Deploy → App Runner gives you a public HTTPS URL ✅

### Option 2 — Elastic Beanstalk
```bash
# Install EB CLI
pip install awsebcli
eb init -p node.js-20 noir-bar
eb create noir-bar-env
eb deploy
```

### Option 3 — ECS + Fargate (Docker)
```bash
# Build & push to ECR
aws ecr create-repository --repository-name noir-bar
docker build -t noir-bar .
docker tag noir-bar:latest <ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/noir-bar:latest
aws ecr get-login-password | docker login --username AWS --password-stdin <ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com
docker push <ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/noir-bar:latest
# Then create ECS Fargate service pointing to this image
```

## Environment Variables
| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `NODE_ENV` | `development` | Environment |

## API Endpoints
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/menu` | Full menu by category |
| GET | `/api/events` | Upcoming events |
| POST | `/api/reservations` | Create reservation |
| GET | `/health` | Health check (for ALB) |

## Scaling Notes
- Reservations are stored **in-memory** by default. For production, swap with **Amazon DynamoDB** or **RDS**.
- Add an **Application Load Balancer** in front of ECS for zero-downtime deploys.
- Use **AWS Secrets Manager** for any future API keys.

## .gitignore
```
node_modules/
.env
```
