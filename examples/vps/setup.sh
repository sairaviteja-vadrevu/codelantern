#!/usr/bin/env bash
# First ten minutes on a new Ubuntu server. Run it once, as root.
set -euo pipefail

# Install the latest fixes, and keep installing them
apt-get update
apt-get upgrade -y
apt-get install -y ufw unattended-upgrades rsync
systemctl enable --now unattended-upgrades

# Make a normal user, so nobody works as root
adduser --disabled-password --gecos "" deploy
usermod -aG sudo deploy
echo "Choose a password for deploy. sudo will ask for it."
passwd deploy

# Let the key you logged in with open this account too
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
install -m 600 -o deploy -g deploy /root/.ssh/authorized_keys /home/deploy/.ssh/

# Close every door except SSH and the web
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
