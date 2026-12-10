/**
 * CARDEXA Enterprise Owner Super Admin — REST API Contract Registry
 * Target Path: src/services/api/ownerEndpoints.ts
 *
 * Backend Integration Contract for Node.js + Express.js + PostgreSQL.
 * Every mutating financial/security endpoint requires:
 *  - Server-side RBAC middleware (Primary Owner / authorized Backup Super Admin)
 *  - Idempotency-Key header for financial & migration writes
 *  - PostgreSQL ACID transaction with row-level locks (`SELECT ... FOR UPDATE`)
 *  - Immutable audit_logs insertion inside the same DB transaction
 */

export const OWNER_API_ENDPOINTS = {
  dashboard: {
    overview: '/api/owner/dashboard',
    analytics: '/api/owner/dashboard/analytics',
    systemHealth: '/api/owner/dashboard/health',
  },

  admins: {
    list: '/api/owner/admins',
    create: '/api/owner/admins',
    byId: (adminId: string) => `/api/owner/admins/${adminId}`,
    updateStatus: (adminId: string) => `/api/owner/admins/${adminId}/status`,
    sendPasswordReset: (adminId: string) => `/api/owner/admins/${adminId}/password-reset`,
    schools: (adminId: string) => `/api/owner/admins/${adminId}/schools`,
    students: (adminId: string) => `/api/owner/admins/${adminId}/students`,
    idCards: (adminId: string) => `/api/owner/admins/${adminId}/id-cards`,
    orders: (adminId: string) => `/api/owner/admins/${adminId}/orders`,
    activity: (adminId: string) => `/api/owner/admins/${adminId}/activity`,
  },

  permissions: {
    byAdminId: (adminId: string) => `/api/owner/permissions/${adminId}`,
    presets: '/api/owner/permissions/presets',
    reset: (adminId: string) => `/api/owner/permissions/${adminId}/reset`,
  },

  schools: {
    list: '/api/owner/schools',
    byId: (schoolId: string) => `/api/owner/schools/${schoolId}`,
  },

  students: {
    list: '/api/owner/students',
    byId: (studentId: string) => `/api/owner/students/${studentId}`,
    idCards: '/api/owner/students/id-cards',
  },

  orders: {
    list: '/api/owner/orders',
    byId: (orderId: string) => `/api/owner/orders/${orderId}`,
  },

  templates: {
    list: '/api/owner/templates',
    create: '/api/owner/templates',
    byId: (templateId: string) => `/api/owner/templates/${templateId}`,
    publish: (templateId: string) => `/api/owner/templates/${templateId}/publish`,
    unpublish: (templateId: string) => `/api/owner/templates/${templateId}/unpublish`,
    archive: (templateId: string) => `/api/owner/templates/${templateId}/archive`,
    pricing: (templateId: string) => `/api/owner/templates/${templateId}/pricing`,
    marketplace: '/api/owner/templates/marketplace',
    usage: (templateId: string) => `/api/owner/templates/${templateId}/usage`,
  },

  templateVersions: {
    listByTemplate: (templateId: string) => `/api/owner/template-versions?templateId=${templateId}`,
    byVersionId: (versionId: string) => `/api/owner/template-versions/${versionId}`,
    compare: (fromVersionId: string, toVersionId: string) =>
      `/api/owner/template-versions/compare?from=${fromVersionId}&to=${toVersionId}`,
    restoreDraft: (versionId: string) => `/api/owner/template-versions/${versionId}/restore`,
  },

  templateMigrations: {
    list: '/api/owner/template-migrations',
    validate: '/api/owner/template-migrations/validate',
    execute: '/api/owner/template-migrations',
    rollback: (migrationId: string) => `/api/owner/template-migrations/${migrationId}/rollback`,
  },

  wallets: {
    summary: '/api/owner/wallets',
    byAdminId: (adminId: string) => `/api/owner/wallets/${adminId}`,
    adjust: (adminId: string) => `/api/owner/wallets/${adminId}/adjust`,
    freeze: (adminId: string) => `/api/owner/wallets/${adminId}/freeze`,
    unfreeze: (adminId: string) => `/api/owner/wallets/${adminId}/unfreeze`,
    exportStatement: (adminId: string) => `/api/owner/wallets/${adminId}/statement`,
  },

  walletTransactions: {
    list: '/api/owner/wallet-transactions',
    byId: (txnId: string) => `/api/owner/wallet-transactions/${txnId}`,
    reverse: (txnId: string) => `/api/owner/wallet-transactions/${txnId}/reverse`,
  },

  payments: {
    list: '/api/owner/payments',
    rechargeRequests: '/api/owner/payments/recharges',
    verifyAndApprove: (paymentId: string) => `/api/owner/payments/${paymentId}/approve`,
    reject: (paymentId: string) => `/api/owner/payments/${paymentId}/reject`,
    refund: (paymentId: string) => `/api/owner/payments/${paymentId}/refund`,
    revenueReports: '/api/owner/payments/revenue-reports',
  },

  supportSessions: {
    list: '/api/owner/support-sessions',
    start: '/api/owner/support-sessions',
    elevate: (sessionId: string) => `/api/owner/support-sessions/${sessionId}/elevate`,
    logAction: (sessionId: string) => `/api/owner/support-sessions/${sessionId}/actions`,
    end: (sessionId: string) => `/api/owner/support-sessions/${sessionId}/end`,
  },

  recovery: {
    backupAdmins: '/api/owner/recovery/backup-admins',
    backupAdminById: (id: string) => `/api/owner/recovery/backup-admins/${id}`,
    methods: '/api/owner/recovery/methods',
    regenerateCodes: '/api/owner/recovery/codes/regenerate',
    requests: '/api/owner/recovery/requests',
    approveRequest: (id: string) => `/api/owner/recovery/requests/${id}/approve`,
    rejectRequest: (id: string) => `/api/owner/recovery/requests/${id}/reject`,
    alerts: '/api/owner/recovery/alerts',
  },

  auditLogs: {
    list: '/api/owner/audit-logs',
    export: '/api/owner/audit-logs/export',
  },

  settings: {
    platform: '/api/owner/settings',
    subscriptionPlans: '/api/owner/settings/plans',
    featureControls: '/api/owner/settings/features',
    announcements: '/api/owner/settings/announcements',
    supportTickets: '/api/owner/settings/tickets',
    storage: '/api/owner/settings/storage',
    backups: '/api/owner/settings/backups',
    ownerProfile: '/api/owner/settings/profile',
    activeSessions: '/api/owner/settings/sessions',
    twoFactor: '/api/owner/settings/2fa',
  },
} as const;

/**
 * Mandatory PostgreSQL Transaction Requirements for Backend Implementation
 * (Documented alongside endpoints so frontend & backend stay aligned)
 */
export const BACKEND_TRANSACTION_CONTRACT = {
  walletAdjustment:
    'BEGIN; SELECT balance, is_frozen FROM wallets WHERE admin_id=$1 FOR UPDATE; INSERT INTO wallet_transactions (... UNIQUE idempotency_key); UPDATE wallets SET balance=$new; INSERT INTO audit_logs; COMMIT;',
  templateMigration:
    'BEGIN; Snapshot previous student/school template_version_id into template_migrations.rollback_snapshot; UPDATE affected records; INSERT INTO audit_logs; COMMIT;',
  supportModeElevation:
    'Verify Owner re-auth token + non-expired support_session_id; log before/after JSON diff in support_session_actions and audit_logs.',
  ownerRecovery:
    'Verify Backup Super Admin password + 2FA TOTP + rate limit + time-limited token; never return plaintext recovery codes after initial creation.',
} as const;