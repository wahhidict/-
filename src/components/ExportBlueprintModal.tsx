import { useState } from 'react';
import { X, Copy, Check, Download, Database, FileText, Braces } from 'lucide-react';
import {
  ARCHITECTURE_JSON,
  ARCHITECTURE_MARKDOWN,
  SUPABASE_SQL_SCHEMA,
} from '../data/exportBlueprint';

interface ExportBlueprintModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ExportTab = 'sql' | 'markdown' | 'json';

export function ExportBlueprintModal({ isOpen, onClose }: ExportBlueprintModalProps) {
  const [tab, setTab] = useState<ExportTab>('sql');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const contentMap: Record<ExportTab, { content: string; filename: string; mime: string }> = {
    sql: {
      content: SUPABASE_SQL_SCHEMA,
      filename: 'mithaq_supabase_schema.sql',
      mime: 'text/sql;charset=utf-8',
    },
    markdown: {
      content: ARCHITECTURE_MARKDOWN,
      filename: 'mithaq_flutter_architecture.md',
      mime: 'text/markdown;charset=utf-8',
    },
    json: {
      content: ARCHITECTURE_JSON,
      filename: 'mithaq_blueprint.json',
      mime: 'application/json;charset=utf-8',
    },
  };

  const active = contentMap[tab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = active.content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([active.content], { type: active.mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = active.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="تصدير مواصفات المشروع لـ Flutter و Supabase"
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-[#071D12]/60 backdrop-blur-sm animate-fade-in"
    >
      <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-sheet-up">
        {/* Header */}
        <div className="shrink-0 bg-[#0F5132] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold">
              مواصفات التصدير لـ Flutter و Supabase
            </h2>
            <p className="text-xs text-[#DCE9E2]">
              مخطط SQL مع سياسات الحماية RLS ودليل المعمارية الجاهز للنسخ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التصدير"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary RLS Strip */}
        <div className="shrink-0 bg-[#F7F1E3] border-b border-[#EADAB5] px-5 py-2.5 text-[11px] sm:text-xs text-[#6B5426] leading-relaxed">
          <span className="font-bold">ملخص قواعد الأمان (RLS):</span>{' '}
          لا يمكن مراسلة أي حساب قبل قبول الطلب وإنشاء توافق · الصور في حاوية خاصة · قرارات التوثيق والحظر محصورة بصلاحية الإدارة عبر{' '}
          <span className="font-mono text-[11px]" dir="ltr">
            public.is_admin()
          </span>
        </div>

        {/* Tabs + Actions Bar */}
        <div className="shrink-0 px-5 py-3 border-b border-[#E3E7E4] flex flex-wrap items-center justify-between gap-2 bg-[#F8F9FA]">
          <div className="flex items-center gap-1 p-1 bg-[#E9EEEB] rounded-xl">
            <button
              type="button"
              onClick={() => {
                setTab('sql');
                setCopied(false);
              }}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                tab === 'sql' ? 'bg-white text-[#0F5132] shadow-xs' : 'text-[#45564D]'
              }`}
            >
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              <span>SQL + RLS</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('markdown');
                setCopied(false);
              }}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                tab === 'markdown' ? 'bg-white text-[#0F5132] shadow-xs' : 'text-[#45564D]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>دليل Flutter</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('json');
                setCopied(false);
              }}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                tab === 'json' ? 'bg-white text-[#0F5132] shadow-xs' : 'text-[#45564D]'
              }`}
            >
              <Braces className="w-3.5 h-3.5" aria-hidden="true" />
              <span>JSON</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="min-h-[36px] px-3 rounded-xl bg-white border border-[#D4DCD7] hover:bg-[#F2F5F3] text-[#16231D] text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>تحميل الملف</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[36px] px-3.5 rounded-xl bg-[#0F5132] hover:bg-[#0B4027] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>نسخ المحتوى</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Code Display */}
        <div className="flex-1 overflow-auto bg-[#101C16] text-[#DCE9E2] p-4 sm:p-5" dir="ltr">
          <pre className="font-mono text-[11px] sm:text-xs leading-6 whitespace-pre-wrap break-words">
            {active.content}
          </pre>
        </div>
      </div>
    </div>
  );
}
