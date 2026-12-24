# python check.py example.com
import socket
import ssl
import sys
import time

import dns.resolver

name = sys.argv[1] if len(sys.argv) > 1 else 'example.com'

# Where does the name point, and how long may others remember it?
answer = dns.resolver.resolve(name, 'A')
for record in answer:
    print(f'{name} is {record}, remembered for {answer.rrset.ttl} more seconds')

# When does the certificate run out?
try:
    with socket.create_connection((name, 443), timeout=10) as plain:
        with ssl.create_default_context().wrap_socket(plain, server_hostname=name) as safe:
            ends = ssl.cert_time_to_seconds(safe.getpeercert()['notAfter'])
except OSError as err:
    sys.exit(f'No safe connection: {err}')

days = int((ends - time.time()) / 86_400)
print(f'The certificate has {days} days left')
if days < 14:
    sys.exit(1)  # lets a daily job raise the alarm
