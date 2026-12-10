'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { Copy, Trash2, Edit2, Building2, Upload, FileCode2, Lock } from 'lucide-react';
import { CardOrientation, IDCardTemplate, TemplateCategory } from '@/types';
import { useTemplateStore } from '@/stores/useTemplateStore';
import { useSchoolStore } from '@/stores/useSchoolStore';
import { useToast } from '@/components/ui/ToastProvider';
import { TEMPLATE_CATEGORIES } from '@/constants';
import { buildCardDataFromStudent } from '@/components/cards/SVGCardRenderer';
import { FlippableIDCard } from '@/components/cards/FlippableIDCard';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Modal,
  PageHeader,
  FieldLabel,
  inputClass,
} from '@/components/ui/Primitives';
import { generateId } from '@/lib/utils';
import { svgToSafeDataUrl } from '@/lib/sanitizeSvg';

export function TemplatesModule({
  basePath,
  readOnly = false,
}: {
  basePath: '/owner' | '/admin';
  readOnly?: boolean;
}) {
  const templates = useTemplateStore((s) => s.templates);
  const saveTemplate = useTemplateStore((s) => s.saveTemplate);
  const duplicateTemplate = useTemplateStore((s) => s.duplicateTemplate);
  const deleteTemplate = useTemplateStore((s) => s.deleteTemplate);
  const schools = useSchoolStore((s) => s.schools);
  const assignTemplateToSchool = useSchoolStore((s) => s.assignTemplateToSchool);
  const { toast } = useToast();

  const [category, setCategory] = useState<string>('All');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [assignTemplateId, setAssignTemplateId] = useState<string | null>(null);
  const [targetSchoolId, setTargetSchoolId] = useState<string>(schools[0]?.id || '');

  // Upload SVG Template Modal state
  const [uploadOpen, setUploadOpen] = useState(false);
  const [svgName, setSvgName] = useState('');
  const [svgCategory, setSvgCategory] = useState<TemplateCategory>('School ID Cards');
  const [svgOrientation, setSvgOrientation] = useState<CardOrientation>('horizontal');
  const [frontSvgDataUrl, setFrontSvgDataUrl] = useState('');
  const [backSvgDataUrl, setBackSvgDataUrl] = useState('');
  const frontFileRef = useRef<HTMLInputElement | null>(null);
  const backFileRef = useRef<HTMLInputElement | null>(null);

  const filtered =
    category === 'All'
      ? templates
      : templates.filter((t) => t.category === category);

  const sampleData = buildCardDataFromStudent();

  const readSvgFile = (file: File, setter: (val: string) => void) => {
    const isSvg =
      file.name.toLowerCase().endsWith('.svg') || file.type === 'image/svg+xml';
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(isSvg ? svgToSafeDataUrl(reader.result) : reader.result);
      }
    };
    if (isSvg) {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
  };

  const handleSaveUploadedSvg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!svgName.trim() || !frontSvgDataUrl) {
      toast('Missing Design File', {
        description: 'Please enter a template name and upload a Front Side design file.',
        variant: 'warning',
      });
      return;
    }

    const isVert = svgOrientation === 'vertical';
    const newTpl: IDCardTemplate = {
      id: generateId('tpl').toLowerCase(),
      name: svgName.trim(),
      category: svgCategory,
      orientation: svgOrientation,
      hasBackSide: Boolean(backSvgDataUrl),
      accentColor: '#4F46E5',
      isCustomSvg: true,
      updatedAt: new Date().toISOString().slice(0, 10),
      front: {
        backgroundColor: '#FFFFFF',
        backgroundImage: frontSvgDataUrl,
        watermark: { enabled: false, opacity: 0.08, scale: 1, rotation: -18, tiled: false },
        elements: [
          {
            id: generateId('el').toLowerCase(),
            type: 'photo',
            label: 'Student Photo',
            x: isVert ? 15.5 : 5,
            y: isVert ? 20 : 17,
            width: 21,
            height: 26,
            rotation: 0,
            locked: false,
            visible: true,
            stroke: '#4338CA',
            strokeWidth: 0.45,
            borderRadius: 2,
          },
          {
            id: generateId('el').toLowerCase(),
            type: 'text',
            label: 'Student Name',
            x: isVert ? 4 : 29,
            y: isVert ? 51 : 19,
            width: isVert ? 46 : 52,
            height: 5,
            rotation: 0,
            locked: false,
            visible: true,
            text: '{{student_name}}',
            fontFamily: 'Inter, sans-serif',
            fontSize: 4.2,
            fontWeight: 'bold',
            color: '#0F172A',
            align: isVert ? 'center' : 'left',
          },
          {
            id: generateId('el').toLowerCase(),
            type: 'text',
            label: 'Class & Roll',
            x: isVert ? 4 : 29,
            y: isVert ? 57 : 25.5,
            width: isVert ? 46 : 52,
            height: 4,
            rotation: 0,
            locked: false,
            visible: true,
            text: '{{class}} - {{section}} | Roll {{roll_number}}',
            fontFamily: 'Inter, sans-serif',
            fontSize: 2.7,
            fontWeight: 'semibold',
            color: '#4338CA',
            align: isVert ? 'center' : 'left',
          },
        ],
      },
      back: {
        backgroundColor: '#FFFFFF',
        backgroundImage: backSvgDataUrl || undefined,
        elements: backSvgDataUrl
          ? []
          : [
              {
                id: generateId('el').toLowerCase(),
                type: 'barcode',
                label: 'Barcode',
                x: isVert ? 7 : 18,
                y: isVert ? 62 : 34,
                width: isVert ? 40 : 50,
                height: 11,
                rotation: 0,
                locked: false,
                visible: true,
              },
            ],
      },
    };

    saveTemplate(newTpl);
    toast('Custom Design Template Added', {
      description: `"${newTpl.name}" is now available in your Template Library and School Profile picker.`,
      variant: 'success',
    });
    setUploadOpen(false);
    setSvgName('');
    setFrontSvgDataUrl('');
    setBackSvgDataUrl('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="ID Card Template Library"
        description={
          readOnly
            ? 'Read-only overview. Editing and designing ID cards is restricted to Printing Press Admins and their authorized schools.'
            : 'Reusable CR80 ID card templates. Upload custom designs, flip to preview back sides, or assign to schools.'
        }
        actions={
          !readOnly ? (
            <>
              <Button variant="outline" onClick={() => setUploadOpen(true)}>
                <Upload className="h-4 w-4 text-brand-600" />
                Upload Custom Design
              </Button>
              <Link
                href={`${basePath}/designer`}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 transition"
              >
                Open Design Studio
              </Link>
            </>
          ) : (
            <Badge variant="warning">
              <Lock className="h-3 w-3" /> Owner View-Only (Admin Controls Design)
            </Badge>
          )
        }
      />

      <div className="flex flex-wrap gap-2">
        {['All', ...TEMPLATE_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition border ${
              category === cat
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tpl, idx) => (
          <div
            key={tpl.id}
            className="animate-fadeUp"
            style={{ animationDelay: `${Math.min(idx, 12) * 40}ms` }}
          >
            <Card className="overflow-hidden flex flex-col justify-between h-full hover:shadow-card-hover transition-shadow">
              <div className="p-5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-center min-h-[220px]">
                <FlippableIDCard
                  template={tpl}
                  data={sampleData}
                  maxWidth={230}
                  verticalMaxWidth={125}
                  showFlipButton={tpl.hasBackSide}
                />
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 truncate">{tpl.name}</h3>
                    <div className="flex items-center gap-1 shrink-0">
                      {tpl.isCustomSvg && <Badge variant="violet">Custom</Badge>}
                      <Badge variant="info">{tpl.orientation}</Badge>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tpl.category} • {tpl.hasBackSide ? 'Front + Back (3D Flip)' : 'Front Only'}
                  </p>
                </div>
                {!readOnly && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                    <Link
                      href={`${basePath}/designer`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Edit2 className="h-3 w-3" /> Edit
                    </Link>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        duplicateTemplate(tpl.id);
                        toast('Template Duplicated', { variant: 'info' });
                      }}
                    >
                      <Copy className="h-3 w-3" /> Duplicate
                    </Button>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        setAssignTemplateId(tpl.id);
                        setTargetSchoolId(schools[0]?.id || '');
                      }}
                    >
                      <Building2 className="h-3 w-3 text-brand-600" /> Assign
                    </Button>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => setDeleteId(tpl.id)}
                      className="ml-auto text-red-600 hover:bg-red-50"
                      aria-label={`Delete template ${tpl.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </div>
        ))}
      </div>

      {/* Upload Custom SVG Template Modal */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Custom ID Card Design"
        description="Import a vector or image design (from CorelDRAW, Illustrator, or Figma) into your Template Library."
      >
        <form onSubmit={handleSaveUploadedSvg} className="space-y-4">
          <div>
            <FieldLabel required>Template Name</FieldLabel>
            <input
              required
              value={svgName}
              onChange={(e) => setSvgName(e.target.value)}
              className={inputClass}
              placeholder="e.g., St. Mary Royal Blue Design"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Category</FieldLabel>
              <select
                value={svgCategory}
                onChange={(e) => setSvgCategory(e.target.value as TemplateCategory)}
                className={inputClass}
              >
                {TEMPLATE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel>Orientation</FieldLabel>
              <select
                value={svgOrientation}
                onChange={(e) => setSvgOrientation(e.target.value as CardOrientation)}
                className={inputClass}
              >
                <option value="horizontal">Horizontal (85.6 × 54 mm)</option>
                <option value="vertical">Vertical (54 × 85.6 mm)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-dashed border-brand-300 bg-brand-50/40 p-4 text-center space-y-2">
              <input
                ref={frontFileRef}
                type="file"
                accept=".svg,image/svg+xml,image/png,image/jpeg"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) readSvgFile(f, setFrontSvgDataUrl);
                }}
                className="hidden"
              />
              <FileCode2 className="h-6 w-6 text-brand-600 mx-auto" />
              <p className="text-xs font-semibold text-slate-900">Front Side Design *</p>
              <Button type="button" size="xs" variant="outline" onClick={() => frontFileRef.current?.click()}>
                {frontSvgDataUrl ? 'Replace Front Design' : 'Choose Front Design'}
              </Button>
              {frontSvgDataUrl && (
                <img src={frontSvgDataUrl} alt="Front side design" className="h-16 mx-auto rounded border border-slate-200 object-contain bg-white p-1" />
              )}
            </div>

            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-center space-y-2">
              <input
                ref={backFileRef}
                type="file"
                accept=".svg,image/svg+xml,image/png,image/jpeg"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) readSvgFile(f, setBackSvgDataUrl);
                }}
                className="hidden"
              />
              <FileCode2 className="h-6 w-6 text-slate-500 mx-auto" />
              <p className="text-xs font-semibold text-slate-800">Back Side Design (Optional)</p>
              <Button type="button" size="xs" variant="outline" onClick={() => backFileRef.current?.click()}>
                {backSvgDataUrl ? 'Replace Back Design' : 'Choose Back Design'}
              </Button>
              {backSvgDataUrl && (
                <img src={backSvgDataUrl} alt="Back side design" className="h-16 mx-auto rounded border border-slate-200 object-contain bg-white p-1" />
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save to Template Library
            </Button>
          </div>
        </form>
      </Modal>

      {/* Assign to School Modal */}
      <Modal
        open={Boolean(assignTemplateId)}
        onClose={() => setAssignTemplateId(null)}
        title="Assign Template to School"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <FieldLabel>Select School</FieldLabel>
            <select
              value={targetSchoolId}
              onChange={(e) => setTargetSchoolId(e.target.value)}
              className={inputClass}
            >
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAssignTemplateId(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (assignTemplateId && targetSchoolId) {
                  assignTemplateToSchool(targetSchoolId, assignTemplateId);
                  toast('Template Assigned', { variant: 'success' });
                }
                setAssignTemplateId(null);
              }}
            >
              Assign Template
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteTemplate(deleteId);
            toast('Template Deleted', { variant: 'warning' });
          }
        }}
        title="Delete Template"
        description="Are you sure you want to remove this ID card template from your library?"
        confirmLabel="Delete Template"
      />
    </div>
  );
}
