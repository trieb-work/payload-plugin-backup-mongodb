import type { Endpoint } from 'payload'

import { after } from 'next/server.js'

import type { BackupPluginOptions } from '../../types.js'

import { createBackup } from '../../core/backup.js'
import {
  getResolvedCronBackupSettings,
  resolveBackupBlobAccess,
  resolveBackupBlobToken,
} from '../../core/backupSettings.js'
import { isBackupStorageConfigured } from '../../core/storage/index.js'
import { requireCronBearer } from '../shared.js'

export function createCronRunEndpoint(options: BackupPluginOptions): Endpoint {
  return {
    handler: async (req) => {
      const cronErr = requireCronBearer(req)
      if (cronErr) {
        return cronErr
      }

      const { payload } = req
      const settings = await getResolvedCronBackupSettings(payload)
      const blobToken = resolveBackupBlobToken(settings)
      const blobAccess = resolveBackupBlobAccess(settings)
      if (!isBackupStorageConfigured(blobToken)) {
        return new Response('Service unavailable', { status: 503 })
      }
      payload.logger.info('[backup-endpoint] Cron backup request accepted')
      after(
        createBackup(payload, {
          backupsToKeep: options.backupsToKeep ?? settings.backupsToKeep,
          blobAccess,
          blobToken,
          cron: true,
          includeMedia: settings.includeMediaForCron,
          skipCollections: settings.skipMongoCollections,
        }).catch((error) => {
          payload.logger.error({ err: error }, '[backup-endpoint] Cron backup failed')
          throw error
        }),
      )
      payload.logger.info('[backup-endpoint] Cron backup queued')
      return new Response('Backup creation started', { status: 202 })
    },
    method: 'get',
    path: '/backup-mongodb/cron/run',
  }
}
