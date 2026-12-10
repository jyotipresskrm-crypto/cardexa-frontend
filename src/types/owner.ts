/**
 * CARDEXA Enterprise Owner Super Admin — Core TypeScript Domain Models
 * Target Path: src/types/owner.ts
 *
 * Extends (does not break) existing src/types/index.ts models.
 * Zero `any` policy enforced.
 */

import type {
  AccountStatus,
  CardOrientation,
  CardSideDesign,
  DesignerElement,
  TemplateCategory,
} from './index';

/* ============================================================================
 * 1. OWNER, BACKUP SUPER ADMIN & SESSIONS
 * ========================================================================== */

export interface OwnerAccount {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: 'primary_owner' | 'backup_super_admin';
  twoFactorEnabled: boolean;
  twoFactorMethod: 'authenticator_app' | 'sms' | 'email';
  lastLoginAt: string;
  createdAt: string;
}

export interface BackupSuperAdmin {
  id: string;
  name: string;
  email: string;
  mobile: string;
  status: 'Active' | 'Standby' | 'Restricted' | 'Revoked';
  twoFactorEnabled: boolean;
  recoveryEmailVerified: boolean;
  recoveryMobileVerified: boolean;
  lastVerifiedAt: string;
  createdAt: string;
}

export interface OwnerActiveSession {
  id: string;
  ownerId: string;
  device: string;
  browser: string;
  ipAddress: string;
  location: string;
  lastActiveAt: string;
  isCurrent: boolean;
}

/* ============================================================================
 * 2. GRANULAR ADMIN PERMISSIONS & QUOTAS (13 MODULES × 7 ACTIONS)
 * ========================================================================== */

export type AdminPermissionModule =
  | 'dashboard'
  | 'schools'
  | 'students'
  | 'designer'
  | 'templates'
  | 'printCenter'
  | 'orders'
  | 'wallet'
  | 'subAdmins'
  | 'reports'
  | 'exports'
  | 'notifications'
  | 'settings';

export interface AdminPermissionActions {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  export: boolean;
  print: boolean;
  approve: boolean;
}

export interface AdminQuotaLimits {
  maxSchools: number; // -1 for unlimited
  maxStudents: number; // -1 for unlimited
  storageLimitMb: number;
  premiumTemplateAccess: boolean;
}

export interface AdminPermissionConfig {
  adminId: string;
  presetName?: 'Starter' | 'Standard Press' | 'Enterprise Press' | 'Read-Only' | 'Custom';
  modules: Record<AdminPermissionModule, AdminPermissionActions>;
  limits: AdminQuotaLimits;
  updatedAt: string;
  updatedBy: string;
}

export interface PermissionPreset {
  id: string;
  name: NonNullable<AdminPermissionConfig['presetName']>;
  description: string;
  modules: Record<AdminPermissionModule, AdminPermissionActions>;
  limits: AdminQuotaLimits;
}

/* ============================================================================
 * 3. SMART AUTO LAYOUT ENGINE & NORMALIZED COORDINATES
 * ========================================================================== */

export type ElementAnchor =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

/**
 * Priority 1 (highest — always preserved) to 7 (lowest — moved/hidden first when space is tight):
 * 1: School Logo
 * 2: Student Photo
 * 3: Student Name
 * 4: Important Student Details (Class, Section, Roll, Admission No, Father/Mother)
 * 5: QR Code / Barcode
 * 6: Additional Information (DOB, Blood Group, Address, Mobile)
 * 7: Decorative Elements (Shapes, Borders, Lines, Watermarks)
 */
export type ElementPriority = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface NormalizedBox {
  x: number; // 0..1 relative to card width
  y: number; // 0..1 relative to card height
  width: number; // 0..1 relative to card width
  height: number; // 0..1 relative to card height
}

export interface SmartDesignerElement extends DesignerElement {
  normalized: NormalizedBox;
  anchor: ElementAnchor;
  priority: ElementPriority;
  minFontSizeMm?: number;
  maxFontSizeMm?: number;
  allowWrap?: boolean;
  preserveAspectRatio?: boolean;
}

export type SmartLayoutPreset =
  | 'school_classic'
  | 'modern_vertical'
  | 'modern_horizontal'
  | 'photo_left'
  | 'photo_right'
  | 'centered_layout'
  | 'minimal_layout'
  | 'professional_corporate';

export type LayoutIssueSeverity = 'error' | 'warning' | 'info';

export interface LayoutIssue {
  id: string;
  code:
    | 'ELEMENT_OVERLAP'
    | 'OUT_OF_BOUNDS'
    | 'TEXT_OVERFLOW'
    | 'UNREADABLE_FONT'
    | 'INSUFFICIENT_MARGIN'
    | 'ELEMENT_DOES_NOT_FIT';
  severity: LayoutIssueSeverity;
  elementIds: string[];
  message: string;
  suggestion: string;
}

export type LayoutQualityRating = 'Excellent' | 'Good' | 'Needs Attention';

export interface LayoutQualityReport {
  score: number; // 0..100
  rating: LayoutQualityRating;
  issues: LayoutIssue[];
}

export interface OrientationConversionPreview {
  sourceOrientation: CardOrientation;
  targetOrientation: CardOrientation;
  originalFront: CardSideDesign;
  originalBack: CardSideDesign;
  convertedFront: CardSideDesign;
  convertedBack: CardSideDesign;
  changesDetected: string[];
  frontQuality: LayoutQualityReport;
  backQuality: LayoutQualityReport;
}

/* ============================================================================
 * 4. GLOBAL TEMPLATE MARKETPLACE, IMMUTABLE VERSIONS & MIGRATION
 * ========================================================================== */

export type GlobalTemplateCategory = TemplateCategory | 'Custom';
export type TemplatePublishStatus = 'Draft' | 'Published' | 'Unpublished' | 'Archived';
export type TemplatePricingTier = 'Free' | 'Premium';

export interface GlobalTemplateMeta {
  id: string;
  name: string;
  category: GlobalTemplateCategory;
  orientation: CardOrientation;
  hasBackSide: boolean;
  accentColor: string;
  pricingTier: TemplatePricingTier;
  priceInr: number; // 0 when Free
  status: TemplatePublishStatus;
  latestVersionNumber: number;
  latestPublishedVersionId: string | null;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface TemplateVersion {
  versionId: string; // immutable unique ID, e.g. tpl-v1-<uuid>
  templateId: string;
  versionNumber: number;
  status: 'Draft' | 'Published' | 'Archived';
  orientation: CardOrientation;
  hasBackSide: boolean;
  front: CardSideDesign;
  back: CardSideDesign;
  changelog: string;
  publishedAt?: string;
  publishedBy?: string;
  createdAt: string;
}

export type TemplateMigrationScope =
  | 'keep_existing'
  | 'selected_schools'
  | 'selected_students'
  | 'all_eligible';

export interface TemplateMigrationValidation {
  compatible: boolean;
  affectedSchoolsCount: number;
  affectedStudentsCount: number;
  missingDynamicFields: string[];
  textOverflowWarnings: string[];
  frontBackCompatible: boolean;
  layoutIssues: LayoutIssue[];
}

export interface TemplateMigrationRecord {
  id: string;
  templateId: string;
  templateName: string;
  fromVersionId: string;
  fromVersionNumber: number;
  toVersionId: string;
  toVersionNumber: number;
  scope: TemplateMigrationScope;
  affectedSchoolIds: string[];
  affectedStudentIds: string[];
  status: 'Completed' | 'Rolled Back' | 'Failed';
  performedBy: string;
  performedAt: string;
  rolledBackAt?: string;
  /** Preserved immutable snapshot mapping studentId -> previous versionId for rollback */
  rollbackSnapshot: Record<string, string>;
}

/* ============================================================================
 * 5. IMMUTABLE WALLET LEDGER & SEPARATED ACCOUNTING
 * ========================================================================== */

export type WalletLedgerType =
  | 'OWNER_CREDIT'
  | 'OWNER_DEBIT'
  | 'RECHARGE_APPROVED'
  | 'NEW_STUDENT_SUBMISSION'
  | 'TEMPLATE_PURCHASE'
  | 'REFUND'
  | 'REVERSAL';

export interface WalletLedgerEntry {
  id: string; // TXN-UNIQUE-ID
  adminId: string;
  adminName: string;
  type: WalletLedgerType;
  direction: 'credit' | 'debit';
  amount: number;
  previousBalance: number;
  newBalance: number;
  reason: string;
  performedBy: string;
  timestamp: string;
  referenceId: string;
  idempotencyKey: string;
  status: 'Completed' | 'Pending' | 'Failed' | 'Reversed';
}

/**
 * STRICT ACCOUNTING RULE:
 * Never mix Platform Revenue with Admin Wallet Liability.
 */
export interface OwnerFinanceSummary {
  platformRevenue: number; // Earned fees (₹2 student deductions + subscriptions + template sales)
  totalRecharge: number; // Gross verified recharges received
  walletLiability: number; // Unspent balances currently owed to Admins
  walletUsage: number; // Total debited from Admin wallets
  pendingPayments: number; // Unverified / pending recharge requests
  refunds: number; // Total refunded amounts
}

export interface AdminWalletState {
  adminId: string;
  balance: number;
  totalRecharge: number;
  totalUsed: number;
  isFrozen: boolean;
  frozenReason?: string;
  frozenAt?: string;
  updatedAt: string;
}

/* ============================================================================
 * 6. SECURE ADMIN SUPPORT MODE
 * ========================================================================== */

export type SupportSessionAccessMode = 'read_only' | 'elevated';

export interface SupportSessionAction {
  id: string;
  timestamp: string;
  action: string;
  resource: string;
  mode: SupportSessionAccessMode;
  beforeValue?: string;
  afterValue?: string;
}

export interface SupportSession {
  id: string; // SUP-SESSION-UNIQUE-ID
  ownerId: string;
  ownerName: string;
  targetAdminId: string;
  targetAdminName: string;
  reason: string;
  mode: SupportSessionAccessMode;
  status: 'Active' | 'Expired' | 'Ended';
  reAuthenticated: boolean;
  startedAt: string;
  expiresAt: string;
  endedAt?: string;
  actions: SupportSessionAction[];
}

/* ============================================================================
 * 7. OWNER RECOVERY CENTER
 * ========================================================================== */

export interface RecoveryMethodConfig {
  id: string;
  type: 'recovery_email' | 'recovery_mobile' | 'authenticator_app' | 'recovery_codes';
  label: string;
  maskedValue: string;
  verified: boolean;
  updatedAt: string;
}

export interface RecoveryCodeMetadata {
  totalGenerated: number;
  remainingUnused: number;
  lastGeneratedAt: string;
  /** Raw codes are NEVER stored or re-displayed; backend stores salted hashes only */
  hashesStoredOnly: true;
}

export interface RecoveryRequest {
  id: string;
  initiatedByBackupAdminId: string;
  initiatedByName: string;
  targetOwnerId: string;
  reason: string;
  twoFactorVerified: boolean;
  status: 'Pending Approval' | 'Approved' | 'Rejected' | 'Expired' | 'Completed';
  expiresAt: string;
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface SecurityAlert {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  ipAddress: string;
  timestamp: string;
  acknowledged: boolean;
}

/* ============================================================================
 * 8. CONTROL CENTER & SYSTEM OPERATIONS
 * ========================================================================== */

export interface SubscriptionPlan {
  id: string;
  name: string;
  monthlyPriceInr: number;
  yearlyPriceInr: number;
  perNewStudentFeeInr: number;
  limits: AdminQuotaLimits;
  features: string[];
  activeSubscribers: number;
  status: 'Active' | 'Archived';
}

export interface FeatureControlFlag {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
  scope: 'global' | 'enterprise_only' | 'beta';
  updatedAt: string;
}

export interface PlatformAnnouncement {
  id: string;
  title: string;
  message: string;
  audience: 'all_admins' | 'active_admins' | 'enterprise_admins';
  priority: 'info' | 'warning' | 'critical';
  publishedAt: string;
  expiresAt?: string;
  createdBy: string;
}

export interface SupportTicket {
  id: string;
  adminId: string;
  adminName: string;
  subject: string;
  category: 'Billing' | 'Template' | 'Printing' | 'Account' | 'Technical';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  createdAt: string;
  updatedAt: string;
}

export interface StorageUsageSummary {
  totalQuotaGb: number;
  usedGb: number;
  studentPhotosGb: number;
  templateAssetsGb: number;
  printExportsGb: number;
  byAdmin: {
    adminId: string;
    adminName: string;
    usedMb: number;
    limitMb: number;
  }[];
}

export interface BackupSnapshot {
  id: string;
  type: 'Automated Daily' | 'Manual Pre-Migration' | 'Manual Full';
  sizeMb: number;
  status: 'Completed' | 'In Progress' | 'Failed';
  createdAt: string;
  createdBy: string;
}

export interface OwnerAdminSummary {
  id: string;
  name: string;
  businessName: string;
  email: string;
  mobile: string;
  registrationDate: string;
  schoolsCount: number;
  studentsCount: number;
  idCardsCount: number;
  walletBalance: number;
  walletFrozen: boolean;
  status: AccountStatus;
}