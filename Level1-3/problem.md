# Level1-3 Problem

## Problem Summary
- RT01 (IOS XR) has a preconfigured interface GigabitEthernet0/0/0/0
- The description was set incorrectly: `to ISP_A Primary Link` (underscore)
- Correct description should be: `to ISP-A Primary Link` (hyphen)

## Solution
Changed the description from `to ISP_A Primary Link` to `to ISP-A Primary Link` using:
```
configure terminal
interface preconfigure GigabitEthernet0/0/0/0
description to ISP-A Primary Link
commit
end
```

## Verification
```
RP/0/RP0/CPU0:RT01#show running-config interface preconfigure GigabitEthernet0/0/0/0
interface preconfigure GigabitEthernet0/0/0/0
 description to ISP-A Primary Link
 ipv4 address 192.0.2.1 255.255.255.0
!
```
