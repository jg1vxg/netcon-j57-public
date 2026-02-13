#!/bin/bash
# Use sshpass with heredoc to send commands and capture output
# First RT-01
sshpass -p 'P@ssw0rd' ssh -tt -o StrictHostKeyChecking=no -p 2222 nc_inu-002-sczs4@203.0.113.1 << 'SSHEOF' 2>&1 | tee /home/hoge/netcon-j57-9rn5/Level2-4/investigate-srl4.log
1
bash
sr_cli -o 'environment cli-engine type basic' -c 'info network-instance default protocols bgp'
sr_cli -o 'environment cli-engine type basic' -c 'show network-instance default protocols bgp neighbor'
sr_cli -o 'environment cli-engine type basic' -c 'info routing-policy'
sr_cli -o 'environment cli-engine type basic' -c 'info interface ethernet-1/1'
exit
quit
0
SSHEOF
