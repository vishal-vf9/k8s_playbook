# E-Commerce Clothing Store - Kubernetes Project

## Project Overview

A full-stack e-commerce platform for a clothing store built with:
- **Frontend:** React.js (UI)
- **Backend:** Node.js + Express (REST API)
- **Database:** PostgreSQL (data persistence)
- **Orchestration:** Kubernetes (via Minikube)
- **Container Runtime:** Podman (Linux VM for containers)

---

## Tech Stack Rationale

| Component | Technology | Why |
|-----------|-----------|-----|
| Frontend | React.js | Fast, component-based, SEO-friendly with Next.js later |
| Backend | Node.js + Express | Fast I/O, JavaScript, large ecosystem |
| Database | PostgreSQL | ACID transactions, reliable for e-commerce |
| Containers | Podman | Lightweight, rootless, secure alternative to Docker |
| Orchestration | Kubernetes (Minikube) | Service management, scaling, networking |
| Networking | Nginx Ingress | Route external traffic to services |

---

## System Architecture

```
Internet/Client
    ↓
Ingress (Nginx) - Routes traffic
    ↓
┌─────────────────────────────────┐
│  Minikube Kubernetes Cluster     │
│  (running in Podman VM)          │
├─────────────────────────────────┤
│                                   │
│  Frontend Service    Backend Service    Database Service
│  (React in Nginx)    (Node.js API)      (PostgreSQL)
│  :80                 :5000              :5432
│                                   │
│  ↓                               ↓
│  Persistent Volume (Database Storage)
│                                   │
└─────────────────────────────────┘
```

### Key Concepts
- **Minikube:** Local Kubernetes cluster for development
- **Podman:** Container runtime (replaces Docker on macOS)
- **Services:** Internal networking between pods
- **Ingress:** External traffic entry point
- **PersistentVolume:** Database data storage

---

## Prerequisites for M1 MacBook (8GB RAM)

### Installed
- ✅ Minikube v1.25.2
- ✅ Podman v5.8.1
- ✅ M1 MacBook with 8GB RAM

### Resource Allocation Strategy
```
Total RAM: 8GB
├─ macOS System: 2-3GB (always needed)
├─ Podman VM: 3GB RAM, 2 CPUs (Linux container)
└─ Minikube: 2GB RAM, 2 CPUs (K8s cluster inside Podman)
```

**Important:** Minikube memory ≤ Podman VM memory (Minikube runs inside Podman)
This configuration allows running all 3 tiers simultaneously while keeping system responsive.

---

## Setup Instructions

### 1. Initialize Podman (Linux VM for containers)

```bash
# Create Podman machine (Linux VM) with 3GB
podman machine init --cpus=2 --memory=3072 --disk-size=50

# Start Podman
podman machine start

# Verify
podman --version
```

**Why:** macOS cannot run Linux natively. Podman creates a Linux VM to run containers.

### 2. Delete Old Minikube & Create New With Podman

```bash
# Delete existing Minikube cluster (if any)
minikube delete

# Start Minikube with Podman driver (2GB - within Podman's 3GB)
minikube start --driver=podman --cpus=2 --memory=2048

# Make Podman the default driver
minikube config set driver podman

# Verify
minikube status
```

### 3. Enable Essential Addons

```bash
# Ingress controller (for external traffic routing)
minikube addons enable ingress

# Metrics server (for resource monitoring)
minikube addons enable metrics-server

# Verify
minikube addons list
```

### 4. Get Cluster Information

```bash
# Check cluster is running
kubectl cluster-info
kubectl get nodes

# Get Minikube IP (useful for accessing services)
minikube ip

# View cluster resources
kubectl get all --all-namespaces
```

---

## Project Structure

```
ecommerce-clothing-store/
├── frontend/                    # React UI
│   ├── Dockerfile
│   ├── package.json
│   ├── src/
│   │   ├── components/         # ProductCard, Cart, Header, Footer
│   │   ├── pages/              # Home, Products, ProductDetail, Cart, Checkout
│   │   ├── services/           # api.js (API calls)
│   │   └── App.jsx
│
├── backend/                     # Node.js API
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js               # Entry point
│   ├── routes/                 # products, users, orders, cart
│   ├── models/                 # Product, User, Order, Cart
│   ├── middleware/             # auth, errorHandler
│   └── config/                 # database, env
│
├── database/                    # PostgreSQL
│   ├── Dockerfile
│   ├── init.sql               # Schema & seed data
│   └── README.md
│
├── k8s/                        # Kubernetes manifests
│   ├── frontend/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   └── ingress.yaml
│   ├── backend/
│   │   ├── deployment.yaml
│   │   └── service.yaml
│   ├── database/
│   │   ├── statefulset.yaml
│   │   ├── service.yaml
│   │   ├── pvc.yaml
│   │   └── configmap.yaml
│   └── namespace.yaml
│
├── scripts/
│   ├── setup-minikube.sh
│   ├── deploy.sh
│   ├── logs.sh
│   └── clean.sh
│
├── docker-compose.yml          # Local development
└── README.md
```

---

## Development Phases

### Phase 1: Frontend UI (Days 1-2)
**Goals:** Build responsive product listing interface
- Components: ProductCard, ShoppingCart, Header, Footer
- Pages: Home, Products, ProductDetail, Cart, Checkout
- Storage: localStorage for cart initially
- **Tech:** React.js (`create-react-app`)

### Phase 2: Backend API (Days 3-4)
**Goals:** Create REST endpoints for data operations
- **Endpoints:**
  ```
  GET    /api/products           List all products
  GET    /api/products/:id       Product details
  POST   /api/register           User registration
  POST   /api/login              User login (JWT)
  GET    /api/cart               Get cart items
  POST   /api/cart               Add to cart
  POST   /api/orders             Create order
  GET    /api/orders/:id         Get order details
  ```
- **Auth:** JWT tokens for user sessions
- **Tech:** Node.js + Express

### Phase 3: Database (Days 4-5)
**Goals:** Setup PostgreSQL with data persistence
- **Tables:** Products, Users, Orders, OrderItems
- **Features:** Schema migrations, seed data
- **Tech:** PostgreSQL 14

### Phase 4: Local Integration (Days 5-6)
**Goals:** Connect all components locally
- Frontend calls Backend API
- Backend queries PostgreSQL
- Test with docker-compose

### Phase 5: Dockerization (Days 6-7)
**Goals:** Create Docker images for each component
- Build Docker images: frontend, backend, database
- Test with `podman run`
- Push to registry (optional)

### Phase 6: Kubernetes Deployment (Days 7-8)
**Goals:** Deploy to Minikube cluster
- Create Deployment manifests
- Create Service manifests
- Setup Ingress for routing
- Verify inter-service communication

### Phase 6+: Enhanced Features (Optional)
- User profiles & authentication
- Product search & filtering
- Payment integration (Stripe/PayPal)
- Order tracking
- Admin dashboard
- Redis caching
- Email notifications

---

## Container Communication in Kubernetes

### Service Discovery
Services are discoverable via Kubernetes DNS:

```
<service-name>.<namespace>.svc.cluster.local:<port>
```

### Examples
```
Frontend → Backend:
  http://backend-service:5000/api/...

Backend → Database:
  postgresql://postgres-service:5432/ecommerce
```

### Service Types Used
- **ClusterIP:** Internal communication only (used for all)
- **Ingress:** External traffic entry point

---

## Essential Kubernetes Commands

```bash
# Deployment
kubectl apply -f k8s/                    # Deploy all manifests
kubectl apply -f k8s/frontend/           # Deploy specific component

# Status
kubectl get pods                         # List pods
kubectl get svc                          # List services
kubectl get deployment                   # List deployments
kubectl describe pod <name>              # Pod details
kubectl get all -A                       # All resources in all namespaces

# Debugging
kubectl logs <pod-name>                  # View pod logs
kubectl logs <pod-name> -f               # Follow logs in real-time
kubectl exec -it <pod-name> -- /bin/sh   # Shell into pod
kubectl port-forward svc/<svc> 8080:80   # Port forward locally

# Cleanup
kubectl delete -f k8s/                   # Delete all resources
kubectl delete pod <name>                # Delete specific pod
```

---

## Minikube Useful Commands

```bash
# Cluster Management
minikube start                           # Start cluster
minikube stop                            # Stop cluster
minikube delete                          # Delete cluster
minikube status                          # Check status
minikube restart                         # Restart cluster

# Access
minikube ip                              # Get cluster IP
minikube ssh                             # SSH into cluster
minikube dashboard                       # Open Kubernetes Dashboard
minikube service <svc-name>              # Open service in browser

# Configuration
minikube config view                     # View all settings
minikube config set <key> <value>        # Set configuration
minikube addons list                     # List available addons
minikube addons enable <addon>           # Enable addon

# Debugging
minikube logs                            # View cluster logs
minikube docker-env                      # Docker environment variables
```

---

## Podman Commands Reference

```bash
# Machine Management
podman machine init                      # Initialize machine
podman machine start                     # Start machine
podman machine stop                      # Stop machine
podman machine list                      # List machines
podman machine rm <name>                 # Delete machine
podman machine info                      # Machine info

# Docker-like Commands
podman ps                                # List running containers
podman images                            # List images
podman build -t name:tag .               # Build image
podman run -d name:tag                   # Run container
podman logs <container>                  # View logs
```

---

## Interview Quick Summary

### Problem Statement
"Build a scalable e-commerce platform for a clothing store deployable on Kubernetes."

### Solution Approach
1. **Architecture:** 3-tier (Frontend/Backend/Database) microservices
2. **Technology:** React, Node.js, PostgreSQL, Kubernetes
3. **Deployment:** Containerized with Docker/Podman, orchestrated with Minikube
4. **Development:** Phased approach (UI → API → DB → Integration → Deploy)

### Key Technologies Explained
- **Kubernetes:** Container orchestration, auto-scaling, self-healing
- **Minikube:** Local K8s development environment
- **Podman:** Container runtime (security-focused, rootless)
- **Microservices:** Loose coupling, independent scaling, fault isolation
- **Ingress:** API Gateway pattern for external traffic management

### Challenges & Solutions
| Challenge | Solution |
|-----------|----------|
| macOS can't run Linux | Use Podman VM as driver |
| Limited 8GB RAM | Optimize resource allocation (2CPU/3GB per service) |
| Data persistence | PersistentVolumes & StatefulSets for database |
| Service communication | Kubernetes DNS & Service abstraction |
| Multiple environments | Separate manifests for dev/staging/prod |

### Design Patterns Used
- **Service Discovery:** Kubernetes DNS
- **API Gateway:** Nginx Ingress
- **Containerization:** Docker/Podman for consistency
- **Infrastructure as Code:** YAML manifests
- **Separation of Concerns:** Frontend/Backend/Database isolation

---

## Common Development Workflow

```bash
# 0. Initialize and start Podman (one-time setup)
podman machine init --cpus=2 --memory=3072 --disk-size=50
podman machine start

# 1. Start environment
minikube start --driver=podman --cpus=2 --memory=2048
minikube addons enable ingress

# 2. Develop locally
cd frontend && npm start        # Terminal 1: React dev server
cd backend && npm start         # Terminal 2: Node server
# PostgreSQL locally or Docker

# 3. Test endpoints
curl http://localhost:5000/api/products
# Frontend at http://localhost:3000

# 4. Build Docker images
podman build -t frontend:latest ./frontend
podman build -t backend:latest ./backend

# 5. Deploy to Minikube
kubectl apply -f k8s/

# 6. Verify deployment
kubectl get pods
kubectl logs <pod-name>

# 7. Access service
kubectl port-forward svc/frontend 3000:80
# Visit http://localhost:3000
```

---

## Troubleshooting Quick Reference

### Minikube Won't Start
```bash
minikube delete
podman machine stop
podman machine start
minikube start --driver=podman --cpus=2 --memory=2048
```

### Pods Not Communicating
```bash
# Check service DNS
kubectl exec -it <pod> -- nslookup backend-service
# Check service endpoints
kubectl describe svc backend-service
```

### Out of Memory
```bash
# Check resource usage
kubectl top nodes
kubectl top pods
# Scale down or increase allocation
minikube stop
podman machine stop
# Increase memory, then restart
```

### Can't Access Service
```bash
# Check ingress
kubectl get ingress
kubectl describe ingress
# Port forward as workaround
kubectl port-forward svc/frontend 3000:80
```

---

## Resources & References

- **Minikube Docs:** https://minikube.sigs.k8s.io/
- **Kubernetes Docs:** https://kubernetes.io/docs/
- **Podman Docs:** https://podman.io/
- **React Docs:** https://react.dev/
- **Express.js Docs:** https://expressjs.com/
- **PostgreSQL Docs:** https://www.postgresql.org/docs/

---

## Interview Talking Points

1. **System Design:** Explain the 3-tier architecture and why each component is necessary
2. **Kubernetes Choice:** Local development with Minikube mirrors production (Kubernetes)
3. **Container Runtime:** Trade-offs between Docker vs Podman (security, resources)
4. **Scalability:** Can scale each service independently in production
5. **DevOps Practices:** IaC (Infrastructure as Code) with YAML manifests
6. **Development Efficiency:** Docker Compose for local dev, Kubernetes for staging/prod
7. **Resource Optimization:** Careful memory allocation on constrained M1 (8GB)
8. **Problem Solving:** How you'd handle issues like pod communication, persistence, etc.

---

**Last Updated:** April 7, 2026  
**Project Status:** Setup & Architecture Documentation Complete  
**Next Phase:** Begin Frontend Development

