# Level1-14 Progress

## Status: SOLVED - 100/100 (100%)

## Problem Summary
- broken.test returns SERVFAIL, good.test returns NOERROR
- DNSSEC validation enabled on unbound
- Constraint: unbound config changes forbidden, client resolved config changes forbidden

## Root Cause
The unbound server had `/etc/default/faketime` set to `FAKETIME="-7d"`, making the system clock 7 days behind the actual time. This caused DNSSEC RRSIG validation to fail for broken.test because the signature inception/expiration times didn't match unbound's perceived current time. good.test was unaffected because unbound config had `domain-insecure: "good.test"` which skips DNSSEC validation for that zone.

## Fix Applied
1. Changed `/etc/default/faketime` from `FAKETIME="-7d"` to `FAKETIME="+0d"` on unbound node
2. Sourced the new config: `source /etc/default/faketime`
3. Restarted unbound: `pkill -9 unbound` (auto-restart via start script)

## Key Observations
- `dig @10.0.0.10 broken.test` returned SERVFAIL (DNSSEC validation failure)
- `dig @10.0.0.10 broken.test +cd` returned NOERROR (DNSSEC check disabled = data is fine)
- unbound date showed Feb 3 while actual date was Feb 10 (7 day difference)
- Only 2 nodes accessible: client, unbound (auth-dns not directly accessible)

## Files
- investigate.exp - Initial investigation script
- fix.exp - First fix attempt (FAKETIME="0" - invalid format)
- fix2.exp - Successful fix (FAKETIME="+0d")
- Level1-14-ans.md - Submitted answer
