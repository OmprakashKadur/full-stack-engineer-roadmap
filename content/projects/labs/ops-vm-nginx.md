# Lab: hardened VM with Nginx and TLS, by hand

> About 8 hours, foundation. Set up one server manually so you understand exactly what Docker, Kubernetes and Terraform automate later. You'll need a small cloud VM (Ubuntu LTS) and a domain or subdomain you control.

## Milestones

1. **Access and users.**
   - Create a non-root user with sudo; copy your SSH public key to it.
   - In `/etc/ssh/sshd_config`: `PasswordAuthentication no`, `PermitRootLogin no`; reload `sshd` and test a new session before closing the old one.
2. **Firewall.** Allow only SSH, HTTP and HTTPS:

   ```bash
   sudo ufw default deny incoming
   sudo ufw allow OpenSSH
   sudo ufw allow 'Nginx Full'
   sudo ufw enable
   ```

   Also restrict SSH in the cloud provider's security group to your IP if you can.
3. **The app as a systemd service.** Any small web app listening on `127.0.0.1:3000`. A unit file with `Restart=on-failure`, a dedicated user, and environment from a file:

   ```ini
   [Unit]
   Description=demo app
   After=network.target

   [Service]
   User=app
   EnvironmentFile=/etc/demo/env
   ExecStart=/usr/bin/node /srv/demo/server.js
   Restart=on-failure
   RestartSec=2

   [Install]
   WantedBy=multi-user.target
   ```

   `sudo systemctl enable --now demo`, then check `systemctl status demo` and `journalctl -u demo -f`.
4. **Nginx reverse proxy.** A server block proxying to `127.0.0.1:3000` with `proxy_set_header Host`, `X-Forwarded-For` and `X-Forwarded-Proto`.
5. **TLS.** Point DNS at the VM, run Certbot with the Nginx plugin, enable the HTTP→HTTPS redirect, and confirm the renewal timer with `systemctl list-timers`.
6. **Health check and log rotation.** A Bash script run by a systemd timer or cron every minute: `curl -fsS https://your-domain/health` and post to a webhook (Slack, Discord) on failure. Add a `logrotate` rule for the app's own log files.
7. **Break it.** Kill the process (`kill -9`) and watch systemd restart it; reboot the VM and confirm everything comes back; stop Nginx and watch the alert fire.

## Stretch

Rebuild the same server from nothing with cloud-init or Ansible, and compare how long it takes.

## Common mistakes

- Locking yourself out by disabling password login before the key works.
- The app listening on `0.0.0.0` so it's reachable without Nginx and TLS.
- Running the app as root.
- Forgetting that certificates expire: check the renewal timer.

## Prove it

- SSL Labs grade A for your domain.
- The service survives a crash and a reboot (write down how you tested).
- A written runbook: how to deploy, restart, read logs and renew certificates.

## In the interview

Linux and networking questions in DevOps loops ("what happens when you type a URL?", "a service won't start, what do you check?") become easy after this. Practise with the [DevOps question bank](../../questions/devops.json).
