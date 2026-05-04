# Troubleshooting Minikube on Podman

- **Problem statement:** Minikube fails to start on macOS with Podman, reporting `kubelet` stopped, `apiserver` stopped, and `kubeconfig` misconfigured. The cluster startup fails with Podman network creation conflicts and kubelet runtime errors such as `open /dev/kmsg: operation not permitted`.

- **Troubleshooting steps:**
  - Run `minikube delete` to remove the broken cluster state.
  - Inspect Podman networks with `podman network ls`.
  - Remove stale Minikube network if present: `podman network rm minikube`.
  - Check Podman machine status: `podman machine list`.
  - Stop and remove the Podman machine if needed: `podman machine stop && podman machine rm <name>`.
  - Recreate Podman machine with enough resources: `podman machine init --cpus=2 --memory=3072 --disk-size=50`.
  - Start Podman machine: `podman machine start`.
  - Update Minikube and Podman to the latest supported versions.
  - Start Minikube with the Podman driver: `minikube start --driver=podman --cpus=2 --memory=2048`.


- **Root cause analysis:**
  - The Minikube control plane is running inside a Podman VM, so Minikube memory must be less than or equal to Podman VM memory.
  - A stale Podman network named `minikube` can block cluster creation because Minikube tries to create the same network again.
  - The kubelet error `open /dev/kmsg: operation not permitted` indicates the runtime environment inside the Podman VM is not allowing kubelet to access kernel log devices, causing kubelet startup failure.
  - A stale or misconfigured kubeconfig (`~/.kube/config`) can cause `minikube status` to report a misconfigured cluster even if the VM host is running.
  - Using an outdated Minikube or Podman version on M1 macOS can trigger compatibility issues with Podman networking and kubelet/systemd behavior.

- **Key takeaway:** fix the runtime environment first by cleaning stale podman resources, upgrading Minikube and Podman, and ensuring Podman VM memory is sufficient before restarting the cluster.

---

## Local image not loading in Deployment (`ErrImagePull` / `ImagePullBackOff`)

- **Error seen:** Kubernetes tried to pull `backend-app:latest` from `docker.io/library/backend-app:latest` and the pod failed with `ErrImagePull` / `ImagePullBackOff`.
- **Exact issue:** the Deployment used the `latest` tag, so Kubernetes defaulted the pull behavior and attempted to fetch the image instead of using the local one.
- **Fix used:**
  - load the local image into Minikube
  - use the exact image name in the Deployment: `localhost/backend-app:latest`
  - set `imagePullPolicy: IfNotPresent`
- **Result:** the backend pod moved to `Running` once the corrected image reference was used.

---

## Frontend pod stuck in `ImagePullBackOff`

- **Error seen:** Kubernetes tried to pull `frontend-app` from `docker.io/library/frontend-app:latest`, which caused `ErrImagePull` and then `ImagePullBackOff`.
- **Exact issue:** the frontend image name in the Deployment did not match the local image available to Minikube, so Kubernetes attempted to download it from Docker Hub.
- **Fix used:**
  - load the frontend image into Minikube
  - use the exact image name in `frontend-deployment.yaml`
  - if using a local image, prefer `imagePullPolicy: IfNotPresent`
- **Important note:** `kubectl delete deployment frontend-deployment-548b5558f7-k4knn` failed because that name is a **pod name**, not a Deployment name. Use `kubectl delete pod <pod-name>` for a pod, or `kubectl delete deployment frontend-deployment` for the Deployment.

---

## Why multiple ReplicaSets exist for one Deployment

- **Observation:** one Deployment can show multiple ReplicaSets even when only one app version is currently active.
- **Reason:** every time a Deployment template is updated, Kubernetes creates a new ReplicaSet revision and may keep the older one for rollout history and rollback.
- **Example:** one ReplicaSet may show `DESIRED 1` (active), while an older one shows `DESIRED 0` (kept only for history).
- **Cleanup behavior:** you do **not** normally delete ReplicaSets manually; deleting the Deployment usually removes the owned ReplicaSets and Pods as well.

---

## Frontend image name mismatch with `localhost/...`

- **Error seen:** the pod failed with `ErrImagePull` / `ImagePullBackOff` while trying to pull `localhost/frontend-deployment:latest`.
- **Exact issue:** the image name in the Deployment did not match the actual built image name. Kubernetes then tried to reach a registry at `https://localhost/v2/...`, which failed with `connect: connection refused`.
- **Clue:** check the `image:` value carefully — the Deployment name and image name are not necessarily the same.
- **Fix used:** use the exact local image tag that exists in Podman/Minikube, such as `localhost/frontend-app:latest`, and keep `imagePullPolicy: IfNotPresent` for local testing.

---

## Difference between `ErrImagePull` and `ImagePullBackOff`

- **`ErrImagePull`** means Kubernetes tried to pull the image and the pull failed immediately.
- **`ImagePullBackOff`** means Kubernetes has already failed to pull the image and is now waiting before retrying again.
- **Typical root causes for `ErrImagePull`:** wrong image name, wrong tag, registry not reachable, private registry auth issue, or image not found.
- **Important point:** `ImagePullBackOff` is usually not a different root cause — it is the retry/backoff state that follows repeated `ErrImagePull` failures.

---

## Service selector error in `backend-service.yaml`

- **Error seen:** `Service in version "v1" cannot be handled as a Service: json: cannot unmarshal object into Go struct field ServiceSpec.spec.selector of type string`
- **Exact issue:** the Service `selector` was written using a Deployment-style structure with `matchLabels`.
- **Wrong pattern:**
  ```yaml
  selector:
    matchLabels:
      app: backend
  ```
- **Correct idea:** a Service selector must be a direct key-value mapping, such as:
  ```yaml
  selector:
    app: backend
  ```
- **Key takeaway:** `matchLabels` is used in a **Deployment selector**, not in a **Service selector**.