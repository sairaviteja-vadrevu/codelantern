import paramiko


class OnlyThisServer(paramiko.MissingHostKeyPolicy):
    """Without this check, you could be talking to an impostor."""

    def __init__(self, fingerprint):
        self.fingerprint = fingerprint

    def missing_host_key(self, client, hostname, key):
        if key.fingerprint != self.fingerprint:
            raise paramiko.SSHException(f'Wrong host key: {key.fingerprint}')


# Runs one command on a server and gives back what it printed
def run(command, *, host, username, key_file, fingerprint, port=22):
    with paramiko.SSHClient() as ssh:
        ssh.set_missing_host_key_policy(OnlyThisServer(fingerprint))
        ssh.connect(
            host, port, username, key_filename=key_file,
            allow_agent=False, look_for_keys=False, timeout=10,
        )
        _, out, problems = ssh.exec_command(command)
        text = out.read().decode()
        code = out.channel.recv_exit_status()
        if code != 0:
            raise RuntimeError(f'Exit code {code}: {problems.read().decode()}')
        return text
