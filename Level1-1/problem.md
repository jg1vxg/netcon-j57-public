# Level1-1

## Topology
- RT-01: eth1 -> PC-01 (192.168.10.50/24), eth2 -> PC-02 (192.168.20.10/24)

## Problem
ACL on RT-01 permits only 192.168.10.0/24, blocking traffic to/from 192.168.20.0/24.
Need to fix ACL to allow PC-01 to ping PC-02 (192.168.20.10).

## Constraints
- Cannot remove access-list application on interfaces
- Cannot add interfaces (loopback etc.)

## Goal
- PC-01 can ping PC-02 (192.168.20.10)
- Proper ACL configuration
