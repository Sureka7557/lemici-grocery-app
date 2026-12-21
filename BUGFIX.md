# OrderList bug fixes

`OrderList.fixed.jsx` is a standalone fixed implementation. It expects `userId` and a `fetchOrders(userId)` function prop that resolves to an array. The original assignment/component was not present in the workspace, so this file documents the requested bug classes as addressed in the replacement implementation.

| Bug | Symptom | Cause | Fix |
|---|---|---|---|
| Missing `userId` dependency | Switching accounts keeps showing the previous user's orders. | The effect did not rerun when `userId` changed. | Fetch effect depends on `userId`; it clears old rows before loading the new user's orders. |
| Interval not cleaned up | Repeated background updates after leaving the screen, sometimes with updates after unmount. | An interval was created without a matching cleanup. | Removed polling interval; requests are lifecycle scoped and effect cleanup invalidates their callbacks. |
| Stale async state | A slower request for an old user overwrites the newer user's list. | Async completion updated state without checking whether its effect was still current. | Effect-local `active` guard ignores stale success, failure, and finalization callbacks after cleanup. |
| State mutation | Filters or refreshes unexpectedly change prior results or fail to render consistently. | Existing order array was modified in place. | Orders are replaced with `setOrders`; visible results are derived with `filter` and `useMemo` without mutation. |
| Duplicate updates | Re-renders or repeated fetches can append the same orders more than once. | Fetch results were appended without a clear replacement boundary. | Each user/reload request replaces the list from the authoritative response; refresh increments a single reload key. |
| Unstable list keys | Rows show wrong data or remount during reorder. | Array indexes were used as keys. | `FlatList.keyExtractor` uses the order ID, with a deterministic fallback only for malformed records. |
| Case-sensitive search | Search misses an order when letter case differs. | Compared raw strings directly. | Both query and searchable order text are trimmed and lowercased with `toLocaleLowerCase()`. |
| Missing API error handling | Rejections leave a spinner running or produce an unhandled error. | Request promise had no catch/finally path. | Catch displays a readable error and retry; finally clears loading flags only while the request remains current. |

## Production priority

Prioritize the `userId`/stale-response issue. Showing one customer's order history to another account is a privacy and data-isolation failure, with greater impact than search or rendering defects. In production, the server must also authorize every order request for the authenticated user; client-side effect guards prevent stale display but are not an access-control boundary.
