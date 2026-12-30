import { useState } from 'react';
import { X, Copy, Check, Download, Database, FileText, Braces } from 'lucide-react';
import {
  ARCHITECTURE_JSON,
  ARCHITECTURE_MARKDOWN,
  SUPABASE_SQL_SCHEMA,
} from '../data/exportBlueprint';
import { Locale } from '../types/models';

interface ExportBlueprintModalProps {
  locale: Locale;
  isOpen: boolean;
  onClose: () => void;
}

type ExportTab = 'sql' | 'markdown' | 'json';

export function ExportBlueprintModal({ locale, isOpen, onClose }: ExportBlueprintModalProps) {
  const [tab, setTab] = useState<ExportTab>('sql');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const contentMap: Record<ExportTab, { content: string; filename: string; mime: string }> = {
    sql: {
      content: SUPABASE_SQL_SCHEMA,
      filename: 'mawadda_fix_profiles_rls_and_schema.sql',
      mime: 'text/sql;charset=utf-8',
    },
    markdown: {
      content: ARCHITECTURE_MARKDOWN,
      filename: 'mawadda_flutter_conversion_guide.md',
      mime: 'text/markdown;charset=utf-8',
    },
    json: {
      content: ARCHITECTURE_JSON,
      filename: 'mawadda_blueprint.json',
      mime: 'application/json;charset=utf-8',
    },
  };

  const active = contentMap[tab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.content);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = active.content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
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
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-[#071D12]/68 backdrop-blur-sm animate-fade-in"
    >
      <div className="bg-white dark:bg-[#15221C] w-full max-w-3xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-sheet-up">
        <div className="shrink-0 bg-[#0F5132] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold">
              {locale === 'ar'
                ? 'تصدير مَوَدَّة — إصلاح Supabase ودليل Flutter'
                : 'Mawadda Export — Supabase RLS Fix & Flutter Guide'}
            </h2>
            <p className="text-xs text-[#DCE9E2]">
              {locale === 'ar'
                ? 'يعالج مباشرة خطأ permission denied for table profiles بدون حذف البيانات'
                : 'Fixes permission denied for table profiles safely without dropping data'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="shrink-0 px-5 py-3 border-b border-black/[0.06] dark:border-white/10 flex flex-wrap items-center justify-between gap-2 bg-[#F5F6F3] dark:bg-[#111B16]">
          <div className="flex items-center gap-1 p-1 bg-[#E5EAE6] dark:bg-[#1C2D25] rounded-xl">
            <button
              type="button"
              onClick={() => {
                setTab('sql');
                setCopied(false);
              }}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                tab === 'sql'
                  ? 'bg-white dark:bg-[#15221C] text-[#0F5132] dark:text-[#E2C68A] shadow-xs'
                  : 'text-[#4D5E55] dark:text-[#96ABA0]'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>SQL Fix + RLS</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('markdown');
                setCopied(false);
              }}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                tab === 'markdown'
                  ? 'bg-white dark:bg-[#15221C] text-[#0F5132] dark:text-[#E2C68A] shadow-xs'
                  : 'text-[#4D5E55] dark:text-[#96ABA0]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Flutter Guide</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('json');
                setCopied(false);
              }}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                tab === 'json'
                  ? 'bg-white dark:bg-[#15221C] text-[#0F5132] dark:text-[#E2C68A] shadow-xs'
                  : 'text-[#4D5E55] dark:text-[#96ABA0]'
              }`}
            >
              <Braces className="w-3.5 h-3.5" />
              <span>JSON Spec</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-[#1C2D25] ring-1 ring-black/[0.08] dark:ring-white/10 text-[#111C17] dark:text-[#EEF3F0] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{locale === 'ar' ? 'تحميل' : 'Download'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[36px] px-3.5 rounded-xl bg-[#0F5132] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? (locale === 'ar' ? 'تم النسخ' : 'Copied') : (locale === 'ar' ? 'نسخ' : 'Copy')}</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[#0D1612] text-[#DCE9E2] p-4 sm:p-5" dir="ltr">
          <pre className="font-mono text-[11px] sm:text-xs leading-6 whitespace-pre-wrap break-words">
            {active.content}
          </pre>
        </div>
      </div>
    </div>
  );
}
