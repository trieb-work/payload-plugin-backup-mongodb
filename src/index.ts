export { createTarGzip, resolveTarGzip } from './core/archive.js'
export {
  createBackup,
  createMediaBackupFile,
  listBackups,
  resolveBackupListToken,
} from './core/backup.js'
export { getBackupSourcePreviewForManual } from './core/backupSourcePreview.js'

export type { BackupSourcePreviewResponse } from './core/backupSourcePreview.js'
export { getDb } from './core/db.js'
export type { MongoDb } from './core/db.js'
export { restoreBackup } from './core/restore.js'
export type { RestoreBackupOptions, RestoreBackupResult } from './core/restore.js'
export {
  buildCollectionPreviewGroups,
  buildRestorePreviewGroups,
  getRestorePreviewForAdminRestore,
  loadRestoreBackupIndex,
  navVisibleCollectionOrderIndex,
} from './core/restorePreview.js'
export type {
  RestorePreviewAdminHiddenReason,
  RestorePreviewFileKind,
  RestorePreviewGroup,
  RestorePreviewResponse,
} from './core/restorePreview.js'
export {
  buildRestoreWarnings,
  formatRestoreSummary,
  restoreTaskStatus,
} from './core/restoreResult.js'
export type {
  RestoreArchiveKind,
  RestoreCollectionOutcome,
  RestoreMediaOutcome,
} from './core/restoreResult.js'
export {
  completeBackupTask,
  completeRestoreBackupTask,
  createBackupTask,
  failBackupTask,
  getBackupTask,
  pollSecretsMatch,
  stripPollSecretForClient,
  updateBackupTask,
} from './core/taskProgress.js'
export type {
  BackupTaskKind,
  BackupTaskProgress,
  BackupTaskStatus,
  BackupTaskWithPollSecret,
} from './core/taskProgress.js'
export { backupMongodbPlugin } from './plugin.js'
export { backupPluginPublicApiPaths } from './publicApiPaths.js'
export type { BackupPluginOptions } from './types.js'

export { createBlobName, getBackupSortTimeMs, transformBlobName } from './utils/blobName.js'
export { formatBytes } from './utils/formatBytes.js'
export { getCurrentDbName, getCurrentHostname } from './utils/hostname.js'
