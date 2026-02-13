import pexpect
import time
import sys

logfile = open('/home/hoge/netcon-j57-9rn5/Level2-4/investigate-srl5.log', 'wb')

child = pexpect.spawn('ssh -o StrictHostKeyChecking=no -p 2222 nc_inu-002-sczs4@203.0.113.1',
                       encoding='utf-8', timeout=60)
child.logfile_read = sys.stdout  # Print everything we receive

child.expect('password:')
child.sendline('P@ssw0rd')
child.expect('Your select:')

# RT-01
child.sendline('1')
time.sleep(8)  # Wait for SR Linux to be ready

# Try to enter bash
child.sendline('bash')
time.sleep(3)

# Now from bash, run sr_cli commands that output to stdout
child.sendline('sr_cli -ec "info network-instance default protocols bgp"')
time.sleep(5)

child.sendline('sr_cli -ec "show network-instance default protocols bgp neighbor"')
time.sleep(5)

child.sendline('sr_cli -ec "info routing-policy"')
time.sleep(5)

child.sendline('sr_cli -ec "info interface ethernet-1/1"')
time.sleep(3)

# Exit bash
child.sendline('exit')
time.sleep(2)

# Quit SR Linux
child.sendline('quit')
time.sleep(3)

# Wait for menu
try:
    child.expect('Your select:', timeout=10)
except:
    pass

# RT-02
child.sendline('2')
time.sleep(8)

child.sendline('bash')
time.sleep(3)

child.sendline('sr_cli -ec "info network-instance default protocols bgp"')
time.sleep(5)

child.sendline('sr_cli -ec "show network-instance default protocols bgp neighbor"')
time.sleep(5)

child.sendline('sr_cli -ec "info routing-policy"')
time.sleep(5)

child.sendline('sr_cli -ec "info interface ethernet-1/1"')
time.sleep(3)

child.sendline('exit')
time.sleep(2)
child.sendline('quit')
time.sleep(3)

try:
    child.expect('Your select:', timeout=10)
except:
    pass
child.sendline('0')
time.sleep(2)

# Capture everything 
print("\n\n=== FULL BUFFER ===")
try:
    child.expect(pexpect.EOF, timeout=10)
except:
    pass

logfile.close()
