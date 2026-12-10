'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Printer,
  Sliders,
  Info,
  CheckSquare,
  Square,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { DuplexMode, PrintMode, Student } from '@/types';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useStudentStore } from '@/stores/useStudentStore';
import { useTemplateStore } from '@/stores/useTemplateStore';
import { useSystemStore } from '@/stores/useSystemStore';
import { A4, CR80 } from '@/constants';
import { SVGCardRenderer, buildCardDataFromStudent } from '@/components/cards/SVGCardRenderer';
import { Badge, Button, Card, FieldLabel, inputClass } from '@/components/ui/Primitives';

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

export function PrintCenterModule({
  adminScopeId,
  schoolScopeId,
}: {
  adminScopeId?: string;
  schoolScopeId?: string;
}) {
  const schools = useSchoolStore((s) => s.schools);
  const students = useStudentStore((s) => s.students);
  const templates = useTemplateStore((s) => s.templates);
  const calibration = useSystemStore((s) => s.printCalibration);
  const setCalibration = useSystemStore((s) => s.setPrintCalibration);

  const availableSchools = schools.filter((s) => {
    if (schoolScopeId && s.id !== schoolScopeId) return false;
    if (adminScopeId && s.adminId !== adminScopeId) return false;
    return true;
  });

  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(
    schoolScopeId || availableSchools[0]?.id || 'all'
  );
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    availableSchools[0]?.assignedTemplateId || templates[0]?.id || ''
  );
  const [printMode, setPrintMode] = useState<PrintMode>('front_and_back');

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (schoolScopeId && s.schoolId !== schoolScopeId) return false;
      if (adminScopeId && s.adminId !== adminScopeId) return false;
      if (selectedSchoolId !== 'all' && s.schoolId !== selectedSchoolId) return false;
      if (selectedClass !== 'all' && s.className !== selectedClass) return false;
      return true;
    });
  }, [adminScopeId, schoolScopeId, selectedClass, selectedSchoolId, students]);

  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>(() =>
    filteredStudents.slice(0, A4.CARDS_PER_SHEET).map((s) => s.id)
  );

  // Reset selected students whenever school or class filters change so stale
  // student IDs from a previous filter never linger in selection state.
  useEffect(() => {
    setSelectedStudentIds(filteredStudents.slice(0, A4.CARDS_PER_SHEET).map((s) => s.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSchoolId, selectedClass, schoolScopeId, adminScopeId]);

  const classesForSchool = useMemo(() => {
    const set = new Set<string>();
    students
      .filter((s) => {
        if (schoolScopeId && s.schoolId !== schoolScopeId) return false;
        if (adminScopeId && s.adminId !== adminScopeId) return false;
        if (selectedSchoolId !== 'all' && s.schoolId !== selectedSchoolId) return false;
        return true;
      })
      .forEach((s) => set.add(s.className));
    return Array.from(set);
  }, [adminScopeId, schoolScopeId, selectedSchoolId, students]);

  const activeTemplate =
    templates.find((t) => t.id === selectedTemplateId) || templates[0];

  const chosenStudents = useMemo(() => {
    const chosen = filteredStudents.filter((s) => selectedStudentIds.includes(s.id));
    return chosen.length > 0 ? chosen : filteredStudents.slice(0, 10);
  }, [filteredStudents, selectedStudentIds]);

  const sheetBatches = useMemo(() => chunkArray(chosenStudents, A4.CARDS_PER_SHEET), [chosenStudents]);

  const toggleStudent = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAllFiltered = () => {
    setSelectedStudentIds(filteredStudents.map((s) => s.id));
  };

  const renderSheet = (batch: Student[], side: 'front' | 'back', sheetIndex: number) => {
    const slots: (Student | null)[] = Array.from({ length: A4.CARDS_PER_SHEET }, (_, idx) => batch[idx] || null);
    const orderedSlots =
      side === 'back' && calibration.duplexMode !== 'short_edge'
        ? slots.reduce<(Student | null)[]>((acc, _, idx) => {
            if (idx % 2 === 0) {
              acc.push(slots[idx + 1] ?? null);
              acc.push(slots[idx] ?? null);
            }
            return acc;
          }, [])
        : slots;

    const offsetX = side === 'back' ? calibration.backOffsetXMm : 0;
    const offsetY = side === 'back' ? calibration.backOffsetYMm : 0;

    return (
      <div key={`${side}-${sheetIndex}`} className="space-y-2">
        <div className="no-print flex items-center justify-between text-xs text-slate-600 px-1">
          <span className="font-semibold">
            Sheet #{sheetIndex + 1} — {side === 'front' ? 'FRONT SIDE' : 'BACK SIDE (Duplex Aligned)'}
          </span>
          <span>A4 (210 × 297 mm) • 2×5 Grid • 10 CR80 Slots</span>
        </div>

        <div
          className="a4-print-sheet relative mx-auto bg-white border border-slate-300 shadow-lg overflow-hidden"
          style={{
            width: `${A4.WIDTH_MM}mm`,
            height: `${A4.HEIGHT_MM}mm`,
          }}
        >
          {/* Registration Marks */}
          {calibration.showRegistrationMarks && (
            <>
              <div className="absolute top-[3mm] left-[3mm] w-[4mm] h-[4mm] border-t border-l border-slate-700" />
              <div className="absolute top-[3mm] right-[3mm] w-[4mm] h-[4mm] border-t border-r border-slate-700" />
              <div className="absolute bottom-[3mm] left-[3mm] w-[4mm] h-[4mm] border-b border-l border-slate-700" />
              <div className="absolute bottom-[3mm] right-[3mm] w-[4mm] h-[4mm] border-b border-r border-slate-700" />
            </>
          )}

          {/* 2 Columns x 5 Rows Exact CR80 Card Grid */}
          <div
            style={{
              position: 'absolute',
              top: `${calibration.marginTopMm + offsetY}mm`,
              left: `${calibration.marginLeftMm + offsetX}mm`,
              display: 'grid',
              gridTemplateColumns: `repeat(2, ${CR80.HORIZONTAL_WIDTH_MM}mm)`,
              gridTemplateRows: `repeat(5, ${CR80.HORIZONTAL_HEIGHT_MM}mm)`,
              columnGap: `${calibration.gapXMm}mm`,
              rowGap: `${calibration.gapYMm}mm`,
            }}
          >
            {orderedSlots.map((student, idx) => {
              const school = schools.find((s) => s.id === student?.schoolId);
              return (
                <div
                  key={idx}
                  className="cr80-card-slot relative flex items-center justify-center overflow-hidden"
                  style={{
                    width: `${CR80.HORIZONTAL_WIDTH_MM}mm`,
                    height: `${CR80.HORIZONTAL_HEIGHT_MM}mm`,
                    border: calibration.showCutGuides ? '0.25mm dashed #94A3B8' : 'none',
                  }}
                >
                  {student && activeTemplate ? (
                    activeTemplate.orientation === 'vertical' ? (
                      <div
                        style={{
                          width: `${CR80.VERTICAL_WIDTH_MM}mm`,
                          height: `${CR80.VERTICAL_HEIGHT_MM}mm`,
                          transform: 'rotate(-90deg)',
                          transformOrigin: 'center center',
                        }}
                      >
                        <SVGCardRenderer
                          template={activeTemplate}
                          side={side}
                          data={buildCardDataFromStudent(student, school)}
                          style={{
                            width: `${CR80.VERTICAL_WIDTH_MM}mm`,
                            height: `${CR80.VERTICAL_HEIGHT_MM}mm`,
                          }}
                        />
                      </div>
                    ) : (
                      <SVGCardRenderer
                        template={activeTemplate}
                        side={side}
                        data={buildCardDataFromStudent(student, school)}
                        style={{
                          width: `${CR80.HORIZONTAL_WIDTH_MM}mm`,
                          height: `${CR80.HORIZONTAL_HEIGHT_MM}mm`,
                        }}
                      />
                    )
                  ) : (
                    <span className="no-print text-[10px] font-medium text-slate-300">
                      Empty Slot #{idx + 1}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* MANDATORY BOTTOM-RIGHT PAGE BRANDING ON EVERY PRINTED A4 SHEET */}
          <div
            style={{
              position: 'absolute',
              bottom: '1.8mm',
              right: '8mm',
              fontSize: '7.5pt',
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: '#334155',
              fontFamily: 'Inter, Arial, sans-serif',
            }}
          >
            CARDEXA.CO.IN
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="grid gap-6 xl:grid-cols-12 items-start">
      {/* LEFT SIDE: LIVE A4 PRINT PREVIEW + PRINT-ONLY ROOT */}
      <div className="xl:col-span-8 print-only-root order-1">
        <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="info">Live A4 Sheet Preview</Badge>
            <span className="text-xs text-slate-500">
              {sheetBatches.length * (printMode === 'front_and_back' ? 2 : 1)} page(s) • Bottom-right branding:{' '}
              <strong className="text-slate-800">CARDEXA.CO.IN</strong>
            </span>
          </div>
        </div>

        <div className="overflow-x-auto pb-6 rounded-2xl border border-slate-200/80 bg-slate-100/70 p-4 print:p-0 print:border-none print:bg-white">
          <div className="space-y-8 min-w-[215mm]">
            {sheetBatches.map((batch, idx) => (
              <React.Fragment key={idx}>
                {(printMode === 'front_only' || printMode === 'front_and_back') &&
                  renderSheet(batch, 'front', idx)}
                {(printMode === 'back_only' || printMode === 'front_and_back') &&
                  renderSheet(batch, 'back', idx)}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: ALL PRINT CONTROLS & FUNCTIONS (Hidden during printing) */}
      <div className="no-print xl:col-span-4 space-y-4 xl:sticky xl:top-20 order-2">
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="h-4 w-4 text-brand-600" />
              Print Configuration
            </h3>
            <Badge variant="info">{chosenStudents.length} cards</Badge>
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Print A4 Sheets ({sheetBatches.length * (printMode === 'front_and_back' ? 2 : 1)} Pages)
          </Button>

          <div className="space-y-3">
            {!schoolScopeId && (
              <div>
                <FieldLabel>School</FieldLabel>
                <select
                  value={selectedSchoolId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedSchoolId(val);
                    setSelectedClass('all');
                    const sch = schools.find((s) => s.id === val);
                    if (sch) setSelectedTemplateId(sch.assignedTemplateId);
                  }}
                  className={inputClass}
                >
                  <option value="all">All Schools</option>
                  {availableSchools.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <FieldLabel>Class Filter</FieldLabel>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className={inputClass}
                >
                  <option value="all">All Classes</option>
                  {classesForSchool.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel>Template</FieldLabel>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className={inputClass}
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <FieldLabel>Print Mode</FieldLabel>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'front_only', label: 'Front Only' },
                  { id: 'back_only', label: 'Back Only' },
                  { id: 'front_and_back', label: 'Front + Back' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPrintMode(m.id as PrintMode)}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${
                      printMode === m.id
                        ? 'border-brand-600 bg-brand-50 text-brand-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <FieldLabel>Duplex Printing Mode</FieldLabel>
              <select
                value={calibration.duplexMode}
                onChange={(e) =>
                  setCalibration((c) => ({ ...c, duplexMode: e.target.value as DuplexMode }))
                }
                className={inputClass}
              >
                <option value="long_edge">Flip on Long Edge (Recommended)</option>
                <option value="short_edge">Flip on Short Edge</option>
                <option value="manual_duplex">Manual Duplex Printing</option>
              </select>
            </div>

            {calibration.duplexMode === 'manual_duplex' && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5" /> Manual Duplex Steps
                </p>
                <ol className="list-decimal list-inside space-y-0.5 text-[11px]">
                  <li>Print <strong>Front Only</strong> sheets first.</li>
                  <li>Flip stack along the long 297mm edge & reinsert face-down.</li>
                  <li>Switch to <strong>Back Only</strong> and print with offset calibration.</li>
                </ol>
              </div>
            )}
          </div>
        </Card>

        <Card className="p-5 space-y-3.5">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sliders className="h-4 w-4 text-brand-600" />
            Calibration & Marks (mm)
          </h3>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <FieldLabel>Top Margin</FieldLabel>
              <input
                type="number"
                step="0.5"
                value={calibration.marginTopMm}
                onChange={(e) => setCalibration((c) => ({ ...c, marginTopMm: Number(e.target.value) }))}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Left Margin</FieldLabel>
              <input
                type="number"
                step="0.5"
                value={calibration.marginLeftMm}
                onChange={(e) => setCalibration((c) => ({ ...c, marginLeftMm: Number(e.target.value) }))}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Gap X</FieldLabel>
              <input
                type="number"
                step="0.5"
                value={calibration.gapXMm}
                onChange={(e) => setCalibration((c) => ({ ...c, gapXMm: Number(e.target.value) }))}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Gap Y</FieldLabel>
              <input
                type="number"
                step="0.5"
                value={calibration.gapYMm}
                onChange={(e) => setCalibration((c) => ({ ...c, gapYMm: Number(e.target.value) }))}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Back Offset X</FieldLabel>
              <input
                type="number"
                step="0.5"
                value={calibration.backOffsetXMm}
                onChange={(e) => setCalibration((c) => ({ ...c, backOffsetXMm: Number(e.target.value) }))}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Back Offset Y</FieldLabel>
              <input
                type="number"
                step="0.5"
                value={calibration.backOffsetYMm}
                onChange={(e) => setCalibration((c) => ({ ...c, backOffsetYMm: Number(e.target.value) }))}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={calibration.showCutGuides}
                onChange={(e) => setCalibration((c) => ({ ...c, showCutGuides: e.target.checked }))}
                className="rounded border-slate-300 text-brand-600"
              />
              Cut Guides
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={calibration.showRegistrationMarks}
                onChange={(e) =>
                  setCalibration((c) => ({ ...c, showRegistrationMarks: e.target.checked }))
                }
                className="rounded border-slate-300 text-brand-600"
              />
              Registration Marks
            </label>
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Select Students ({filteredStudents.length})
            </h3>
            <button
              type="button"
              onClick={selectAllFiltered}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Select All
            </button>
          </div>
          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
            {filteredStudents.map((stu) => {
              const checked = selectedStudentIds.includes(stu.id);
              return (
                <button
                  key={stu.id}
                  type="button"
                  onClick={() => toggleStudent(stu.id)}
                  className={`w-full flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                    checked
                      ? 'border-brand-300 bg-brand-50/70 text-brand-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {checked ? (
                      <CheckSquare className="h-4 w-4 text-brand-600 shrink-0" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                    <span className="font-medium truncate">{stu.studentName}</span>
                  </div>
                  <span className="text-[11px] text-slate-500 shrink-0 ml-2">
                    {stu.className}-{stu.section}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-[11px] text-slate-600 flex items-start gap-2">
            <AlertCircle className="h-3.5 w-3.5 text-brand-600 shrink-0 mt-0.5" />
            <span>
              Set browser print dialog to <strong>A4</strong>, <strong>Margins: None</strong>,{' '}
              <strong>Scale: 100%</strong>, and <strong>Background Graphics: On</strong>.
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
}
