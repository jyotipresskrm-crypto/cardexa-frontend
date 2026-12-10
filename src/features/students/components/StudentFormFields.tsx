'use client';

import React from 'react';
import { FieldLabel, inputClass } from '@/components/ui/Primitives';
import { BLOOD_GROUPS, StudentFormValues } from '../studentSchema';

export interface StudentFormFieldsProps {
  values: StudentFormValues;
  onChange: (patch: Partial<StudentFormValues>) => void;
  errors?: Partial<Record<keyof StudentFormValues, string>>;
  disableAdmissionNumber?: boolean;
  showMotherName?: boolean;
  showAddress?: boolean;
  bloodGroupMode?: 'select' | 'input';
  lockedSchoolInfo?: { name: string; academicSession: string };
  gridClassName?: string;
}

export function StudentFormFields({
  values,
  onChange,
  errors,
  disableAdmissionNumber = false,
  showMotherName = true,
  showAddress = true,
  bloodGroupMode = 'select',
  lockedSchoolInfo,
  gridClassName = 'grid gap-3 sm:grid-cols-2',
}: StudentFormFieldsProps) {
  return (
    <div className={gridClassName}>
      <div>
        <FieldLabel required>Student Full Name</FieldLabel>
        <input
          required
          value={values.studentName}
          onChange={(e) => onChange({ studentName: e.target.value })}
          className={inputClass}
          placeholder="e.g., Aarav Mishra"
        />
        {errors?.studentName && (
          <p className="mt-1 text-[11px] text-red-600">{errors.studentName}</p>
        )}
      </div>

      <div>
        <FieldLabel required>Father&apos;s Name</FieldLabel>
        <input
          required
          value={values.fatherName}
          onChange={(e) => onChange({ fatherName: e.target.value })}
          className={inputClass}
          placeholder="e.g., Rajesh Mishra"
        />
        {errors?.fatherName && (
          <p className="mt-1 text-[11px] text-red-600">{errors.fatherName}</p>
        )}
      </div>

      {showMotherName && (
        <div>
          <FieldLabel>Mother&apos;s Name</FieldLabel>
          <input
            value={values.motherName || ''}
            onChange={(e) => onChange({ motherName: e.target.value })}
            className={inputClass}
            placeholder="e.g., Sunita Mishra"
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <FieldLabel required>Class</FieldLabel>
          <input
            required
            value={values.className}
            onChange={(e) => onChange({ className: e.target.value })}
            className={inputClass}
            placeholder="Class 8"
          />
          {errors?.className && (
            <p className="mt-1 text-[11px] text-red-600">{errors.className}</p>
          )}
        </div>
        <div>
          <FieldLabel required>Section</FieldLabel>
          <input
            required
            value={values.section}
            onChange={(e) => onChange({ section: e.target.value })}
            className={inputClass}
            placeholder="A"
          />
          {errors?.section && (
            <p className="mt-1 text-[11px] text-red-600">{errors.section}</p>
          )}
        </div>
      </div>

      <div>
        <FieldLabel required>Roll Number</FieldLabel>
        <input
          required
          value={values.rollNumber}
          onChange={(e) => onChange({ rollNumber: e.target.value })}
          className={inputClass}
          placeholder="24"
        />
        {errors?.rollNumber && (
          <p className="mt-1 text-[11px] text-red-600">{errors.rollNumber}</p>
        )}
      </div>

      <div>
        <FieldLabel required>Admission No.</FieldLabel>
        <input
          required
          disabled={disableAdmissionNumber}
          value={values.admissionNumber}
          onChange={(e) => onChange({ admissionNumber: e.target.value })}
          className={`${inputClass} ${disableAdmissionNumber ? 'bg-slate-50 text-slate-500' : ''}`}
          placeholder="CMA-26-0999"
        />
        {errors?.admissionNumber && (
          <p className="mt-1 text-[11px] text-red-600">{errors.admissionNumber}</p>
        )}
      </div>

      <div>
        <FieldLabel required>Date of Birth</FieldLabel>
        <input
          type="date"
          required
          value={values.dob}
          onChange={(e) => onChange({ dob: e.target.value })}
          className={inputClass}
        />
        {errors?.dob && (
          <p className="mt-1 text-[11px] text-red-600">{errors.dob}</p>
        )}
      </div>

      <div>
        <FieldLabel>Blood Group</FieldLabel>
        {bloodGroupMode === 'select' ? (
          <select
            value={values.bloodGroup || 'B+'}
            onChange={(e) => onChange({ bloodGroup: e.target.value })}
            className={inputClass}
          >
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        ) : (
          <input
            value={values.bloodGroup || ''}
            onChange={(e) => onChange({ bloodGroup: e.target.value })}
            className={inputClass}
            placeholder="B+"
          />
        )}
      </div>

      <div>
        <FieldLabel>Mobile Number</FieldLabel>
        <input
          value={values.mobile || ''}
          onChange={(e) => onChange({ mobile: e.target.value })}
          className={inputClass}
          placeholder="+91 98390 11223"
        />
      </div>

      {showAddress && (
        <div>
          <FieldLabel>Address</FieldLabel>
          <input
            value={values.address || ''}
            onChange={(e) => onChange({ address: e.target.value })}
            className={inputClass}
            placeholder="Gomti Nagar, Lucknow"
          />
        </div>
      )}

      {lockedSchoolInfo && (
        <>
          <div>
            <FieldLabel>School Name (Locked)</FieldLabel>
            <input
              value={lockedSchoolInfo.name}
              disabled
              className={`${inputClass} bg-slate-50 text-slate-500`}
            />
          </div>
          <div>
            <FieldLabel>Academic Session</FieldLabel>
            <input
              value={lockedSchoolInfo.academicSession}
              disabled
              className={`${inputClass} bg-slate-50 text-slate-500`}
            />
          </div>
        </>
      )}
    </div>
  );
}
