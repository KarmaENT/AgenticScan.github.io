# Security Specification: AgenticAudit Forensic Scanner

## 1. Data Invariants
- **Write Consistency**: A lead cannot be submitted without an active Firebase Auth session (Anonymous or Identified).
- **Temporal Integrity**: The `timestamp` field MUST match the server's `request.time`.
- **Identity Integrity**: The `uid` field must accurately reflect the requester's ID.
- **Data Isolation**: Leads are "Write-Only" for the client. No listing or reading is permitted to prevent email scraping.

## 2. The Dirty Dozen (Forbidden Payloads)
1. **The ID Poison**: Sending a 2MB string as `{leadId}`.
2. **The Spoof**: Setting `uid` to a different user's ID.
3. **The Time Warp**: Providing a client-side `timestamp` from the past.
4. **The Ghost Field**: Adding `isVerified: true` to the payload.
5. **The Missing Link**: Omitting `forensic_id`.
6. **The Overflow**: Sending a `log_preview` that exceeds the 1MB document limit.
7. **The Scraper**: Attempting to `list` the `/leads/` collection.
8. **The Hijack**: Attempting to `delete` a lead after it is written.
9. **The Enum Breach**: Setting `source` to `malicious_script`.
10. **The Format Trap**: Sending `email` as a Boolean.
11. **The Recursive Cost**: Sending hundreds of nested Maps to trigger rule timeout.
12. **The Null Auth**: Sending a write without `request.auth`.
