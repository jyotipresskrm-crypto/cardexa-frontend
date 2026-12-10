export const CR80 = {
  HORIZONTAL_WIDTH_MM: 85.6,
  HORIZONTAL_HEIGHT_MM: 54,
  VERTICAL_WIDTH_MM: 54,
  VERTICAL_HEIGHT_MM: 85.6,
} as const;

export const A4 = {
  WIDTH_MM: 210,
  HEIGHT_MM: 297,
  COLUMNS: 2,
  ROWS: 5,
  CARDS_PER_SHEET: 10,
  DEFAULT_MARGIN_LEFT_MM: 14.4, // (210 - (85.6*2 + 10)) / 2 = 14.4mm
  DEFAULT_MARGIN_TOP_MM: 5.5,   // (297 - (54*5 + 4*4)) / 2 = 5.5mm
  DEFAULT_GAP_X_MM: 10,
  DEFAULT_GAP_Y_MM: 4,
} as const;

export const WALLET_CHARGE_NEW_STUDENT = 2; // ₹2 per unique new student submission

export const FIELD_LABELS: Record<string, string> = {
  '{{student_name}}': 'Student Name',
  '{{father_name}}': "Father's Name",
  '{{class}}': 'Class',
  '{{section}}': 'Section',
  '{{roll_number}}': 'Roll Number',
  '{{admission_number}}': 'Admission No.',
  '{{dob}}': 'Date of Birth',
  '{{blood_group}}': 'Blood Group',
  '{{school_name}}': 'School Name',
  '{{school_address}}': 'School Address',
  '{{mobile}}': 'Mobile',
  '{{session}}': 'Academic Session',
};

export function formatDynamicFieldLabels(text: string | undefined): string {
  if (!text) return '';
  return text.replace(/\{\{[a-z_]+\}\}/g, (match) => FIELD_LABELS[match] || match);
}

export const DYNAMIC_FIELDS = [
  { token: '{{student_name}}', label: 'Student Name', sample: 'Aarav Mishra' },
  { token: '{{father_name}}', label: "Father's Name", sample: 'Rajesh Mishra' },
  { token: '{{class}}', label: 'Class', sample: 'Class 8' },
  { token: '{{section}}', label: 'Section', sample: 'A' },
  { token: '{{roll_number}}', label: 'Roll Number', sample: '24' },
  { token: '{{admission_number}}', label: 'Admission No.', sample: 'DPS-2026-0142' },
  { token: '{{dob}}', label: 'Date of Birth', sample: '14 Aug 2013' },
  { token: '{{blood_group}}', label: 'Blood Group', sample: 'B+' },
  { token: '{{school_name}}', label: 'School Name', sample: 'City Montessori Academy' },
  { token: '{{school_address}}', label: 'School Address', sample: 'Gomti Nagar, Lucknow, UP' },
  { token: '{{mobile}}', label: 'Mobile', sample: '+91 98390 11223' },
  { token: '{{session}}', label: 'Academic Session', sample: '2026-27' },
] as const;

export const TEMPLATE_CATEGORIES = [
  'School ID Cards',
  'College ID Cards',
  'Coaching ID Cards',
  'Staff ID Cards',
  'Teacher ID Cards',
  'Visitor ID Cards',
] as const;
