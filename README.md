<a href="https://karaborg.com/"><picture><source media="(max-width: 600px)" srcset="assets/profile/banner-phone.webp"><img src="assets/profile/banner.webp" width="100%" alt="Furkan Cırıt. Things I build in the open: a control panel for Linux, delivery pipelines and a home network."></picture></a>

## EdgeDeck, a control panel for Linux desktops

<a href="https://edgedeck.karaborg.com/demo/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/profile/edgedeck-still.webp"><img src="assets/profile/edgedeck.webp" width="100%" alt="EdgeDeck on a wide touch screen: the main view, then the AWS, Servers, Pi-hole and Claude Code plugins, all with sample data"></picture></a>

My most complete product. It turns a spare screen into a panel for system stats, music, servers and AWS, with 23 plugins. It's free, open source and installs with Flatpak. I steer, test and review it; most of the code is written with Claude Code.

<a href="https://edgedeck.karaborg.com/demo/"><img src="assets/profile/button-demo.webp" height="42" alt="Try the live demo"></a>&nbsp; <a href="https://edgedeck.karaborg.com/"><img src="assets/profile/button-edgedeck.webp" height="42" alt="edgedeck.karaborg.com"></a>

## Platform projects

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/Karaborg/jenkins-deployment-orchestrator"><img src="assets/profile/orchestrator.webp" width="100%" alt="Jenkins deployment orchestrator: choose services, build them, publish images, update Helm values and let ArgoCD deploy to Kubernetes or on-premises"></a>
      <h4><a href="https://github.com/Karaborg/jenkins-deployment-orchestrator">Jenkins deployment orchestrator</a></h4>
      <p>One job that builds and deploys many services, in the cloud and on-premises.</p>
      <p><sub>Jenkins, Groovy, Helm, ArgoCD</sub></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/Karaborg/terraform-argocd-provisioning"><img src="assets/profile/argocd.webp" width="100%" alt="GitOps provisioning: GitHub, then Jenkins, then Terraform, then ArgoCD, then the development, staging and production clusters"></a>
      <h4><a href="https://github.com/Karaborg/terraform-argocd-provisioning">ArgoCD provisioning</a></h4>
      <p>ArgoCD applications created as code. Jenkins plans the change and applies that exact plan.</p>
      <p><sub>Terraform, Jenkins, ArgoCD</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/Karaborg/observability-infrastructure-automation"><img src="assets/profile/observability.webp" width="100%" alt="Observability automation: Jenkins runs Ansible and Terraform, Grafana Alloy collects logs on Linux hosts, Loki stores them and Grafana shows them"></a>
      <h4><a href="https://github.com/Karaborg/observability-infrastructure-automation">Observability automation</a></h4>
      <p>Ships logs to Loki with an agent on a strict budget, so it can't starve the application it watches.</p>
      <p><sub>Ansible, Terraform, Grafana Alloy, Loki</sub></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/Karaborg/homelab-network-stack"><img src="assets/profile/homelab.webp" width="100%" alt="Homelab network stack: Docker Compose runs Pi-hole, Unbound and WireGuard for devices at home and away"></a>
      <h4><a href="https://github.com/Karaborg/homelab-network-stack">Homelab network stack</a></h4>
      <p>Private DNS, ad blocking and a VPN into your home, set up by one script.</p>
      <p><sub>Docker Compose, Pi-hole, Unbound, WireGuard</sub></p>
    </td>
  </tr>
</table>

## [karaborg.com](https://karaborg.com/)

My own site has a [deployment pipeline you can run in your browser](https://karaborg.com/#pipeline), and its source is [in this repository](https://github.com/Karaborg/Karaborg/tree/main/site).

## What I work with

<picture><source media="(max-width: 600px)" srcset="assets/profile/tools-phone.webp"><img src="assets/profile/tools.webp" width="100%" alt="Platform: Kubernetes, OpenShift, Docker, AWS, Linux, Nginx. Delivery: Jenkins, ArgoCD, Helm, Harbor, Groovy, Git. Automation: Terraform, Ansible, Python, Bash. Observability: Prometheus, Grafana, Loki, Tempo, Alloy, OpenTelemetry, OpenSearch, Dynatrace. Data and access: Kafka, Flink, PostgreSQL, Redis, Elasticsearch, Keycloak."></picture>
