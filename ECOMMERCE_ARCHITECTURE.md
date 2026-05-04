# E-Commerce Clothing Store - Architecture Overview

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Internet / Clients                        │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│              Minikube Cluster (Kubernetes)                   │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Ingress / Load Balancer (Nginx Ingress)            │   │
│  │  Routes to: frontend.example.com, api.example.com   │   │
│  └──────────────┬──────────────────────────────────────┘   │
│                 │                                             │
│     ┌───────────┴──────────────┬──────────────────┐         │
│     │                          │                  │         │
│  ┌──▼──────────┐  ┌──────────▼──┐  ┌────────────▼──┐      │
│  │ Frontend    │  │   Backend    │  │  Database    │      │
│  │ (React/     │  │   (Node.js/  │  │  (PostgreSQL)│      │
│  │  Next.js)   │  │   Express)   │  │              │      │
│  │             │  │              │  │              │      │
│  │ Deployment  │  │  Deployment  │  │  StatefulSet │      │
│  │ Service     │  │  Service     │  │  Service     │      │
│  │ ClusterIP   │  │  ClusterIP   │  │  ClusterIP   │      │
│  └───────────┬─┘  └──────────┬───┘  └────────┬─────┘      │
│              │               │               │              │
│              └───────────────┴───────────────┘              │
│                               │                             │
│         ┌─────────────────────▼─────────────────────┐       │
│         │   Persistent Volume (Database Storage)    │       │
│         └─────────────────────────────────────────┘       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack Recommendation

| Component | Technology | Reason |
|-----------|-----------|--------|
| **Frontend** | React.js / Next.js | Fast, component-based, SEO-friendly (Next.js) |
| **Backend** | Node.js + Express | JavaScript, fast, good for I/O, large ecosystem |
| **Database** | PostgreSQL | Reliable, ACID transactions, excellent for e-commerce |
| **Cache** | Redis (Phase 2) | Session management, product cache, cart optimization |
| **Container Runtime** | Docker | Standard containerization |
| **Orchestration** | Kubernetes (Minikube) | Service mgmt, scaling, networking |
| **Reverse Proxy** | Nginx Ingress | Route external traffic to services |

## Project Directory Structure

```
ecommerce-clothing-store/
├── README.md                          # Main project documentation
├── ARCHITECTURE.md                    # This file
├── docker-compose.yml                 # Local development with docker-compose
│
├── frontend/                          # React/Next.js UI
│   ├── Dockerfile
│   ├── package.json
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProductCard.jsx
│   │   │   ├── ShoppingCart.jsx
│   │   │   ├── Header.jsx
│   │   │   └── Footer.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── Cart.jsx
│   │   │   └── Checkout.jsx
│   │   ├── services/
│   │   │   └── api.js              # API calls to backend
│   │   └── App.jsx
│   └── .dockerignore
│
├── backend/                           # Node.js Express API
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js                     # Entry point
│   ├── config/
│   │   ├── database.js              # DB connection
│   │   └── env.js                   # Environment variables
│   ├── routes/
│   │   ├── products.js              # GET /api/products
│   │   ├── users.js                 # User management
│   │   ├── orders.js                # Order management
│   │   └── cart.js                  # Cart operations
│   ├── models/
│   │   ├── Product.js
│   │   ├── User.js
│   │   ├── Order.js
│   │   └── Cart.js
│   ├── middleware/
│   │   ├── auth.js                  # JWT authentication
│   │   └── errorHandler.js
│   └── .dockerignore
│
├── database/                          # Database initialization
│   ├── Dockerfile                    # Optional: for init container
│   ├── init.sql                      # Schema & initial data
│   └── README.md                     # DB setup docs
│
├── k8s/                               # Kubernetes manifests
│   ├── frontend/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   └── configmap.yaml            # (optional) env configs
│   ├── backend/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   └── configmap.yaml
│   ├── database/
│   │   ├── statefulset.yaml          # For postgres
│   │   ├── service.yaml
│   │   ├── pvc.yaml                  # Persistent Volume Claim
│   │   └── configmap.yaml            # SQL init scripts
│   ├── ingress/
│   │   └── ingress.yaml              # Route frontend/api
│   └── namespace.yaml                 # (optional) separate namespace
│
├── scripts/
│   ├── setup-minikube.sh             # Auto-setup script
│   ├── deploy.sh                     # Deploy to Minikube
│   ├── logs.sh                       # View logs
│   └── clean.sh                      # Cleanup
│
└── .github/
    └── copilot-instructions.md        # AI agent guidance
```

## Phased Development Approach

### **Phase 1: Project Setup & Environment** (Week 1)
**Goals:** Setup dev environment and basic infrastructure

- [ ] Setup Minikube cluster (`minikube start --cpus=4 --memory=8192`)
- [ ] Enable Minikube addons (ingress, metrics-server)
- [ ] Create project directory structure
- [ ] Setup Git repository
- [ ] Create Docker images for frontend/backend
- [ ] Test docker-compose locally

**Deliverables:**
- Working Minikube cluster
- Docker images building successfully
- Local docker-compose setup running

---

### **Phase 2: Frontend - Basic UI** (Week 2-3)
**Goals:** Create product listing and basic UI

**Features:**
- Homepage with hero section
- Product listing page (mock data first)
- Product detail page
- Shopping cart (localStorage)
- Header/Footer/Navigation

**Tech:** React.js or Next.js (recommended for SEO)

**Folder:** `frontend/`

**Deliverables:**
- Responsive UI built
- Docker image created
- Kubernetes deployment manifest

---

### **Phase 3: Backend API** (Week 3-4)
**Goals:** Create REST API for product management & orders

**Endpoints to implement:**
```
GET  /api/products              # List all products
GET  /api/products/:id          # Get product details
POST /api/users/register        # User registration
POST /api/users/login           # User login (JWT)
POST /api/cart                  # Add to cart
GET  /api/cart                  # Get cart items
POST /api/orders                # Create order
GET  /api/orders/:id            # Get order details
```

**Tech:** Node.js + Express.js

**Folder:** `backend/`

**Deliverables:**
- Working API endpoints
- JWT authentication
- API documentation
- Docker image created
- Kubernetes deployment manifest

---

### **Phase 4: Database Setup** (Week 4-5)
**Goals:** Setup PostgreSQL with persistent storage

**Database Schema:**
```sql
-- Products table
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2),
  category VARCHAR(100),
  stock_quantity INT,
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  total_amount DECIMAL(10, 2),
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Order Items table
CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INT REFERENCES orders(id),
  product_id INT REFERENCES products(id),
  quantity INT,
  price DECIMAL(10, 2)
);
```

**Folder:** `database/`

**Deliverables:**
- PostgreSQL StatefulSet in Kubernetes
- Persistent Volume for data
- Schema migrations
- Seed data (sample products)

---

### **Phase 5: Kubernetes Deployment** (Week 5-6)
**Goals:** Deploy all services to Minikube with networking

**Deploy:**
1. Database (PostgreSQL StatefulSet)
2. Backend API
3. Frontend
4. Ingress Controller (routes traffic)

**Testing:**
- Services communicate properly
- Database connections work
- Frontend can call API
- All accessible through Minikube IP

**Folder:** `k8s/`

**Deliverables:**
- All YAML manifests ready
- Services accessible
- Deployment scripts working

---

### **Phase 6: Enhanced Features** (Week 6+)
Optional features to add after core is working:

- [ ] User authentication & profiles
- [ ] Product search & filtering
- [ ] Payment integration (Stripe/PayPal)
- [ ] Order history & tracking
- [ ] Admin dashboard
- [ ] Redis caching
- [ ] Email notifications
- [ ] Product reviews & ratings
- [ ] Wishlist feature
- [ ] CI/CD pipeline

---

## Getting Started - Step by Step

### Step 1: Create Project Structure
```bash
mkdir ecommerce-clothing-store
cd ecommerce-clothing-store

# Create directories
mkdir -p frontend backend database k8s/{frontend,backend,database,ingress} scripts .github

# Create initial files
touch README.md docker-compose.yml ARCHITECTURE.md
```

### Step 2: Initialize Minikube
```bash
minikube start --cpus=4 --memory=8192
minikube addons enable ingress
minikube addons enable metrics-server
```

### Step 3: Create Frontend (React)
```bash
cd frontend
npx create-react-app .
# Add components and pages as per folder structure
```

### Step 4: Create Backend (Node.js)
```bash
cd ../backend
npm init -y
npm install express cors dotenv pg
# Create server.js and routes
```

### Step 5: Setup Database
```bash
cd ../database
# Create init.sql with schema
# Create PostgreSQL Dockerfile
```

### Step 6: Create Docker Images
```bash
docker build -t clothing-store-frontend:latest ./frontend
docker build -t clothing-store-backend:latest ./backend
docker build -t clothing-store-db:latest ./database
```

### Step 7: Deploy to Minikube
```bash
# Load images into Minikube
minikube image load clothing-store-frontend:latest
minikube image load clothing-store-backend:latest

# Deploy manifests
kubectl apply -f k8s/
kubectl get all  # Verify deployments
```

---

## Communication Between Services

**Service Discovery in Kubernetes:**
- Frontend → Backend: `http://backend-service:3000/api/...`
- Backend → Database: `postgresql://postgres-service:5432/ecommerce`

**Internal Service DNS:** `<service-name>.<namespace>.svc.cluster.local`

---

## Development vs Production Considerations

| Aspect | Development (Minikube) | Production |
|--------|-------------|-----------|
| Replicas | 1 | 2-3+ (HA) |
| Resource Limits | Low (2 CPU, 2GB RAM) | Appropriate limits set |
| Image Tags | `latest` or specific dev tags | Semantic versioning (v1.2.3) |
| Persistence | Local PV | Cloud storage (EBS, GCS, etc.) |
| Secrets | ConfigMap (for dev) | Proper secret management |
| Logging | kubectl logs | ELK/Prometheus stack |
| Monitoring | Optional | Critical |

---

## Success Criteria for Each Phase

✅ Phase 1: Minikube running, Docker images build successfully  
✅ Phase 2: Frontend running, can see product list, cart works  
✅ Phase 3: Backend API responds to requests, auth works  
✅ Phase 4: Database connected, data persists  
✅ Phase 5: All services communicate, accessible via browser  
✅ Phase 6: Full feature set implemented  

---

## Next Steps

1. **Choose your framework:** React.js (recommended) or Next.js
2. **Setup Minikube:** Follow MINIKUBE_COMMANDS.md
3. **Create frontend scaffolding:** Use create-react-app or Next.js CLI
4. **Create backend scaffolding:** Setup Express.js server
5. **Design database schema:** Review SQL above
6. **Create Dockerfiles:** For each component
7. **Write Kubernetes manifests:** Deploy to Minikube

Good luck! Let me know which phase you'd like to dive into first, and I can help with specific implementation details.
