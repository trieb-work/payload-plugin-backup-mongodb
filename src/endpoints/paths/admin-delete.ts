import type { Endpoint } from 'payload'

import { after } from 'next/server.js'

import type { BackupPluginOptions } from '../../types.js'

import {
  getResolvedCronBackupSettings,
  resolveBackupBlobAccess,
  resolveBackupBlobToken,
} from '../../core/backupSettings.js'
import { isBackupStorageConfigured, resolveBackupStorage } from '../../core/storage/index.js'
import {
  completeBackupTask,
  createBackupTask,
  failBackupTask,
  updateBackupTask,
} from '../../core/taskProgress.js'
import { jsonError, readRequestJson, requireBackupAdmin } from '../shared.js'

export function createAdminDeleteEndpoint(options: BackupPluginOptions): Endpoint {
  return {
    handler: async (req) => {
      const auth = await requireBackupAdmin(req, options)
      if (auth instanceof Response) {
        return auth
      }

      const { payload } = req
      const settings = await getResolvedCronBackupSettings(payload)
      const blobToken = resolveBackupBlobToken(settings)
      const blobAccess = resolveBackupBlobAccess(settings)
      if (!isBackupStorageConfigured(blobToken)) {
        return jsonError('Service unavailable', 503)
      }
      const storage = resolveBackupStorage({ blobAccess, blobToken })

      const body = (await readRequestJson(req)) as { pathname?: string; url?: string }
      const blobUrl = body?.url
      const pathname = body?.pathname

      if (!blobUrl || !pathname || typeof blobUrl !== 'string' || typeof pathname !== 'string') {
        return jsonError('Missing url or pathname', 400)
      }

      const { pollSecret, taskId } = await createBackupTask(
        payload,
        'delete',
        `Queued deletion of ${pathname}`,
      )

      payload.logger.info({ pathname, taskId }, '[backup-endpoint] Delete queued')

      after(
        updateBackupTask(payload, taskId, {
          message: `Deleting backup ${pathname}`,
          status: 'running',
        })
          .then(() => storage.del({ pathname, url: blobUrl }))
          .then(() => completeBackupTask(payload, taskId, `Deleted backup ${pathname}`))
          .catch(async (error) => {
            await failBackupTask(payload, taskId, error)
            payload.logger.error(
              { err: error, pathname, taskId },
              '[backup-endpoint] Delete failed',
            )
          }),
      )

      return Response.json({ pollSecret, taskId }, { status: 202 })
    },
    method: 'post',
    path: '/backup-mongodb/admin/delete',
  }
}
