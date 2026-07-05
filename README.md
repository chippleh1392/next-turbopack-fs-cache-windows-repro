# Turbopack persistent dev cache failure on Windows

Minimal reproduction for a Windows-only bug: with `experimental.turbopackFileSystemCacheForDev`
enabled, every `next dev` session fails its first cache commit with `Access is denied. (os error 5)`
and permanently disables persistence for the session. Because memory eviction depends on the
filesystem cache, `experimental.turbopackMemoryEviction` never engages on Windows.

## Steps

Windows only. Any local NTFS path works.

```bash
npm install
npm run dev
```

Load http://localhost:3000 a few times and wait about 10 seconds.

## Actual behavior

stderr shows:

```
Persisting failed: Unable to commit operations

Caused by:
    Access is denied. (os error 5)
Persisting is disabled for this session due to an unrecoverable error. Stopping the background persisting process.
```

`.next/dev/cache/turbopack/<version>/` contains only `CURRENT`, no SST files.

## Expected behavior

The cache commit succeeds and `.next/dev/cache/turbopack/<version>/` accumulates cache files, as
it does on macOS and Linux.

## Root cause

`turbo-persistence`'s `commit()` syncs the database directory with
`File::open(&self.path)?.sync_data()?` (unconditional, no platform guard). On Windows this is
`CreateFileW(GENERIC_READ | FILE_FLAG_BACKUP_SEMANTICS)` followed by `FlushFileBuffers`, and
`FlushFileBuffers` always fails with `ERROR_ACCESS_DENIED` on a handle opened without write
access. The failure is deterministic on every Windows machine; it is not caused by antivirus,
folder permissions, or the project path.
