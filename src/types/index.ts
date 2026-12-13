export type UserRole = 'owner' | 'admin' | 'sub_admin' | 'school';

export type AccountStatus = 'Active' | 'Pending' | 'Suspended';

export type StudentStatus = 'Pending Approval' | 'Approved' | 'Rejected' | 'Printed';

export type OrderStatus =
  | 'Draft'
  | 'Pending Approval'
  | 'Approved'
  | 'Ready to Print'
  | 'Printing'
  | 'Completed'
  | 'Cancelled';

export type PrintMode = 'front_only' | 'back_only' | 'front_and_back';

export type DuplexMode = 'long_edge' | 'short_edge' | 'manual_duplex';

export type CardOrientation = 'horizontal' | 'vertical';

export type TemplateCategory =
  | 'School ID Cards'
  | 'College ID Cards'
  | 'Coaching ID Cards'
  | 'Staff ID Cards'
  | 'Teacher ID Cards'
  | 'Visitor ID Cards';

export interface ModulePermission {
  view: boolean;
  add: boolean;
  edit: boolean;
  delete: boolean;
}

export interface SubAdminPermissions {
  schools: ModulePermission;
  students: ModulePermission;
  designer: ModulePermission;
  orders: ModulePermission;
  printCenter: ModulePermission;
  reports: ModulePermission;
  approveData: boolean;
  viewWalletBalance: boolean;
  manageSchoolForms: boolean;
}

export interface SchoolPanelAccess {
  enabled: boolean;
  canViewStudents: boolean;
  canAddStudents: boolean;
  canEditStudents: boolean;
  canApproveStudents: boolean;
  canEditIDCardDesign: boolean;
  canPreviewPrintSheets: boolean;
  canExportData: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: UserRole;
  roleTitle: string;
  businessName?: string;
  avatarInitials: string;
  adminId?: string;
  schoolId?: string;
  permissions?: SubAdminPermissions;
}

export interface AdminAccount {
  id: string;
  name: string;
  email: string;
  mobile: string;
  roleTitle: string;
  pressName: string;
  assignedSchoolsCount: number;
  status: AccountStatus;
  walletBalance: number;
  totalRecharge: number;
  totalUsed: number;
  createdAt: string;
  lastActive: string;
}

export interface SubAdminAccount {
  id: string;
  adminId: string;
  adminName: string;
  name: string;
  email: string;
  mobile: string;
  status: AccountStatus;
  permissions: SubAdminPermissions;
  createdAt: string;
}

export interface School {
  id: string;
  adminId: string;
  name: string;
  code: string;
  logoText: string;
  logoColor: string;
  logoUrl?: string;
  address: string;
  principalName: string;
  contactNumber: string;
  email: string;
  academicSession: string;
  totalStudents: number;
  assignedTemplateId: string;
  status: AccountStatus;
  formToken: string;
  panelAccess: SchoolPanelAccess;
  createdAt: string;
}

export interface StudentEditHistory {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  walletCharged: number;
}

export interface Student {
  id: string;
  submissionRef: string;
  schoolId: string;
  adminId: string;
  studentName: string;
  fatherName: string;
  motherName?: string;
  className: string;
  section: string;
  rollNumber: string;
  admissionNumber: string;
  dob: string;
  bloodGroup?: string;
  address?: string;
  mobile?: string;
  academicSession: string;
  photoUrl: string;
  customFields?: Record<string, string>;
  status: StudentStatus;
  printStatus: 'Not Printed' | 'Queued' | 'Printed';
  submittedAt: string;
  submittedBy: 'School Portal' | 'Admin Manual' | 'CSV Import';
  walletCharged: boolean;
  idempotencyKey: string;
  editHistory: StudentEditHistory[];
}

export type DesignerElementType =
  | 'text'
  | 'rect'
  | 'circle'
  | 'triangle'
  | 'star'
  | 'line'
  | 'photo'
  | 'logo'
  | 'svg'
  | 'image'
  | 'qr'
  | 'barcode';

export interface DesignerElement {
  id: string;
  type: DesignerElementType;
  label: string;
  x: number; // mm relative to CR80 canvas
  y: number; // mm relative to CR80 canvas
  width: number; // mm
  height: number; // mm
  rotation: number;
  locked: boolean;
  visible: boolean;
  // Text styling
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: 'normal' | 'medium' | 'semibold' | 'bold';
  fontStyle?: 'normal' | 'italic';
  textTransform?: 'none' | 'uppercase';
  letterSpacing?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  // Shape styling
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  borderRadius?: number;
  opacity?: number;
  // Uploaded SVG or raster graphic data URI
  imageUrl?: string;
}

export interface WatermarkConfig {
  enabled: boolean;
  opacity: number; // 0.04 to 0.35
  scale: number; // 0.4 to 1.6
  rotation: number; // -45 to 45
  tiled: boolean;
  customLogoUrl?: string;
}

export interface BackgroundGradient {
  enabled: boolean;
  from: string;
  to: string;
  angle: number;
  stops?: string[];
}

export interface CardSideDesign {
  backgroundColor: string;
  backgroundGradient?: BackgroundGradient;
  backgroundImage?: string;
  watermark?: WatermarkConfig;
  elements: DesignerElement[];
}

export interface IDCardTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  orientation: CardOrientation;
  hasBackSide: boolean;
  accentColor: string;
  isCustomSvg?: boolean;
  front: CardSideDesign;
  back: CardSideDesign;
  updatedAt: string;
}

export interface PrintOrder {
  id: string;
  orderNumber: string;
  adminId: string;
  schoolId: string;
  schoolName: string;
  templateId: string;
  templateName: string;
  studentIds: string[];
  totalStudents: number;
  totalCards: number;
  printMode: PrintMode;
  status: OrderStatus;
  amount: number;
  orderDate: string;
  notes?: string;
  activity: { id: string; time: string; text: string }[];
}

export interface WalletTransaction {
  id: string;
  adminId: string;
  adminName: string;
  date: string;
  description: string;
  credit: number;
  debit: number;
  balanceAfter: number;
  status: 'Completed' | 'Pending' | 'Failed';
  idempotencyKey?: string;
  reason?: string;
}

export interface RechargeRequest {
  id: string;
  adminId: string;
  adminName: string;
  amount: number;
  method: 'UPI' | 'Google Pay' | 'PhonePe' | 'Razorpay' | 'Bank Transfer';
  referenceId: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  isDemo: boolean;
}

export interface AppNotification {
  id: string;
  roleTarget: UserRole | 'all';
  title: string;
  message: string;
  type: 'submission' | 'wallet' | 'order' | 'approval' | 'system';
  read: boolean;
  createdAt: string;
  whatsappPreview?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  resource: string;
  ipAddress: string;
}

export interface PlatformSettings {
  platformName: string;
  tagline: string;
  currency: string;
  currencySymbol: string;
  walletChargePerNewStudent: number;
  allowPublicRegistration: boolean;
  lowBalanceThreshold: number;
  whatsappNotificationsEnabled: boolean;
  emailNotificationsEnabled: boolean;
}

export interface PrintCalibration {
  marginTopMm: number;
  marginLeftMm: number;
  gapXMm: number;
  gapYMm: number;
  backOffsetXMm: number;
  backOffsetYMm: number;
  showCutGuides: boolean;
  showRegistrationMarks: boolean;
  duplexMode: DuplexMode;
}
