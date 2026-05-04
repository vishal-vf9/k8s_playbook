# Minikube Commands Reference

## Cluster Management

### Start Minikube
```bash
minikube start                          # Start with default settings
minikube start --cpus=4                 # Specify CPU cores
minikube start --memory=8192            # Specify memory in MB
minikube start --driver=docker          # Specify driver (docker, virtualbox, etc.)
minikube start --profile=myprofile      # Start with custom profile name
```

### Check Cluster Status
```bash
minikube status                         # Show cluster status
minikube status --format=json           # Get status in JSON format
```

### Stop Minikube
```bash
minikube stop                           # Stop the cluster (keeps data)
minikube stop --all                     # Stop all profiles
```

### Delete Minikube
```bash
minikube delete                         # Delete cluster and VM
minikube delete --all                   # Delete all profiles
```

### Restart Minikube
```bash
minikube restart                        # Restart cluster
minikube restart --soft                 # Soft restart without stopping VM
```

## Configuration

### Cluster Information
```bash
minikube version                        # Show Minikube version
minikube config view                    # View all configuration settings
minikube config get <property>          # Get specific config property
minikube config set <property> <value>  # Set configuration property
```

### Resource Management
```bash
minikube config set cpus 4              # Set default CPU cores
minikube config set memory 8192         # Set default memory in MB
minikube config set disk-size 50g       # Set disk size
minikube addons list                    # Show available addons and status
```

## Addons

### Enable/Disable Addons
```bash
minikube addons enable ingress          # Enable Ingress controller (important!)
minikube addons enable dashboard        # Enable Kubernetes Dashboard
minikube addons enable metrics-server   # Enable metrics for resource monitoring
minikube addons enable storage-provisioner  # Enable storage provisioning
minikube addons disable <addon>         # Disable specific addon
minikube addons list                    # List all available addons
```

## Networking & Access

### Port Forwarding
```bash
minikube service <service-name>                    # Open service in browser
minikube service <service-name> -n <namespace>    # Access service in specific namespace
minikube service list                              # List all services
```

### Access Minikube IP
```bash
minikube ip                             # Get Minikube cluster IP address
```

### Dashboard
```bash
minikube dashboard                      # Open Kubernetes Dashboard in browser
minikube dashboard --url                # Get Dashboard URL without opening browser
```

### SSH Access
```bash
minikube ssh                            # SSH into Minikube VM
minikube ssh -c '<command>'             # Run command inside Minikube VM
```

## Docker & Images

### Docker Integration
```bash
eval $(minikube docker-env)             # Configure shell to use Minikube Docker
minikube docker-env                     # Show docker environment variables
docker ps                               # List Docker containers (within Minikube)
```

### Image Management
```bash
minikube image load <image>             # Load local Docker image into Minikube
minikube image list                     # List all images in Minikube
minikube image rm <image>               # Remove image from Minikube
```

## Kubernetes Commands (kubectl)

### Cluster Context
```bash
kubectl cluster-info                    # Show cluster information
kubectl config current-context          # Show active context
kubectl config use-context minikube     # Switch to Minikube context
kubectl get nodes                       # List cluster nodes
```

### Deploy & Manage Workloads
```bash
kubectl apply -f <file.yaml>            # Apply manifest file(s)
kubectl apply -f <directory>/           # Apply all yamls in directory
kubectl get pods                        # List all pods
kubectl get svc                         # List all services
kubectl get deployment                  # List all deployments
kubectl describe pod <pod-name>         # Get pod details
kubectl logs <pod-name>                 # View pod logs
kubectl delete pod <pod-name>           # Delete pod
```

### Expose Services
```bash
kubectl expose deployment <name> --type=LoadBalancer --port=8080      # Expose deployment
kubectl port-forward svc/<service> 8080:80                            # Forward local port to service
```

## Debugging & Troubleshooting

### Cluster Status
```bash
minikube logs                           # View Minikube logs
minikube logs --tail=100                # View last 100 log lines
minikube update-check                   # Check for Minikube updates
```

### Kubernetes Diagnostics
```bash
kubectl get events                      # Show cluster events
kubectl top nodes                       # Show node resource usage
kubectl top pods                        # Show pod resource usage
kubectl get all                         # Show all resources in cluster
kubectl get all -A                      # Show all resources in all namespaces
```

### Pod Debugging
```bash
kubectl exec -it <pod-name> -- /bin/sh  # Interactive shell in pod
kubectl cp <pod>:/path/file ./file      # Copy file from pod to local
kubectl describe node minikube          # Get node resource details
```

## Profiles (Multiple Clusters)

### Manage Profiles
```bash
minikube profile list                   # List all profiles
minikube start -p <profile-name>        # Start cluster with specific profile
minikube delete -p <profile-name>       # Delete specific profile
```

## Quick Setup Checklist

For a fresh Minikube setup:
```bash
# 1. Start cluster with adequate resources
minikube start --cpus=4 --memory=8192

# 2. Enable essential addons
minikube addons enable ingress
minikube addons enable metrics-server

# 3. Verify cluster is ready
kubectl cluster-info
kubectl get nodes

# 4. (Optional) Open dashboard
minikube dashboard

# 5. Start deploying
kubectl apply -f your-manifest.yaml
```

## Useful Tips & Tricks

- **Faster startup:** `minikube start --cpu=4 --memory=8192` with adequate resources
- **Persistent storage:** Mount local directory with `minikube mount /path/to/dir:/mnt/data`
- **Use local images:** Enable docker env with `eval $(minikube docker-env)`, build image, then deploy
- **Help for any command:** `minikube <command> --help` or `kubectl <command> --help`
- **Restart without losing data:** `minikube stop && minikube start` (much faster than delete/restart)

## Common Workflows

### Deploy Application
```bash
minikube start --cpus=4 --memory=8192
minikube addons enable ingress
kubectl apply -f deployment.yaml
kubectl apply -f service.yaml
kubectl apply -f ingress.yaml
minikube service <service-name>
```

### Access via Minikube IP
```bash
MINIKUBE_IP=$(minikube ip)
curl http://$MINIKUBE_IP:port/path
```

### Test with Local Docker Image
```bash
eval $(minikube docker-env)
docker build -t myapp:latest .
kubectl run myapp --image=myapp:latest --image-pull-policy=Never
```
