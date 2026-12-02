import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Trash2,
  RefreshCw,
  Image as ImageIcon,
  ArrowLeft,
  Info,
  Layers,
  ShieldCheck,
  ExternalLink,
  Plus,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { productService } from '../../services/productService';
import { resolveMediaUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';

const MAX_BULK_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTS = ['.xlsx', '.csv'];

const formatBytes = (bytes = 0) => {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const triggerBlobDownload = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const ValidationPill = ({ status }) => {
  if (status === 'valid') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emeraldGreen-50 text-emeraldGreen-700 border border-emeraldGreen-500/20">
        <CheckCircle2 className="w-3 h-3" /> Valid
      </span>
    );
  }
  if (status === 'warning') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
        <AlertTriangle className="w-3 h-3" /> Warning
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-roseDanger-50 text-roseDanger-700 border border-roseDanger-200">
      <XCircle className="w-3 h-3" /> Error
    </span>
  );
};

export const BulkUploadProducts = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const spreadsheetInputRef = useRef(null);
  const mediaInputRef = useRef(null);

  const [meta, setMeta] = useState(null);
  const [downloadingFormat, setDownloadingFormat] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  const [revalidating, setRevalidating] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  const [categoryOverrides, setCategoryOverrides] = useState({});
  const [rowImageOverrides, setRowImageOverrides] = useState({});
  const [uploadedMediaMap, setUploadedMediaMap] = useState({});
  const [uploadedGallery, setUploadedGallery] = useState([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'valid' | 'warning' | 'error'
  const [showInstructions, setShowInstructions] = useState(true);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [importResult, setImportResult] = useState(null);

  const [attachModalRow, setAttachModalRow] = useState(null);
  const [customRowUrl, setCustomRowUrl] = useState('');

  useEffect(() => {
    let active = true;
    productService.getBulkMeta().then((res) => {
      if (active && res.success) {
        setMeta(res.data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const resetAll = () => {
    setSelectedFile(null);
    setPreviewData(null);
    setParseError('');
    setCategoryOverrides({});
    setRowImageOverrides({});
    setStatusFilter('all');
    setImportResult(null);
    setImportProgress(0);
    setIdempotencyKey('');
    if (spreadsheetInputRef.current) {
      spreadsheetInputRef.current.value = '';
    }
  };

  const handleDownloadTemplate = async (format) => {
    try {
      setDownloadingFormat(format);
      const res = await productService.downloadBulkTemplate(format);
      if (res.success && res.blob) {
        triggerBlobDownload(res.blob, res.filename);
        toast.success(`Downloaded ${format.toUpperCase()} sample template`);
      } else {
        toast.error(res.message || 'Could not download template');
      }
    } finally {
      setDownloadingFormat(null);
    }
  };

  const processSpreadsheetFile = async (file) => {
    if (!file) return;
    const lowerName = (file.name || '').toLowerCase();
    const hasAllowedExt = ALLOWED_EXTS.some((ext) => lowerName.endsWith(ext));

    if (!hasAllowedExt) {
      const msg = 'Unsupported file format. Please upload an Excel (.xlsx) or CSV (.csv) file.';
      setParseError(msg);
      toast.error(msg);
      return;
    }

    if (file.size <= 0) {
      const msg = 'Uploaded file is empty.';
      setParseError(msg);
      toast.error(msg);
      return;
    }

    if (file.size > MAX_BULK_FILE_BYTES) {
      const msg = 'File size exceeds the 5 MB limit.';
      setParseError(msg);
      toast.error(msg);
      return;
    }

    setSelectedFile(file);
    setParseError('');
    setImportResult(null);
    setCategoryOverrides({});
    setRowImageOverrides({});
    setStatusFilter('all');
    setParsing(true);

    try {
      const res = await productService.previewBulkFile(file, {
        uploadedMediaMap,
      });

      if (res.success && res.data) {
        setPreviewData(res.data);
        setParseError('');
        setIdempotencyKey(`bulk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
        setShowInstructions(false);
        toast.success(`Loaded ${res.data.totalRows} product rows from ${file.name}`);
      } else {
        const msg = res.message || 'Failed to parse spreadsheet';
        setSelectedFile(null);
        setPreviewData(null);
        setParseError(msg);
        toast.error(msg);
      }
    } finally {
      setParsing(false);
      if (spreadsheetInputRef.current) {
        spreadsheetInputRef.current.value = '';
      }
    }
  };

  const revalidateCurrentRows = async ({
    nextCategoryOverrides = categoryOverrides,
    nextRowImageOverrides = rowImageOverrides,
    nextMediaMap = uploadedMediaMap,
  } = {}) => {
    if (!previewData?.rows?.length) return;
    setRevalidating(true);
    try {
      const rawRows = previewData.rows.map((r) => ({
        rowNumber: r.rowNumber,
        raw: r.raw,
      }));
      const res = await productService.previewBulkRows({
        rows: rawRows,
        categoryOverrides: nextCategoryOverrides,
        rowImageOverrides: nextRowImageOverrides,
        uploadedMediaMap: nextMediaMap,
      });
      if (res.success && res.data) {
        setPreviewData((prev) => ({
          ...prev,
          ...res.data,
        }));
        setIdempotencyKey(`bulk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
      } else {
        toast.error(res.message || 'Failed to revalidate rows');
      }
    } finally {
      setRevalidating(false);
    }
  };

  const handleCategoryResolve = async (rowNumber, categoryId) => {
    const next = { ...categoryOverrides };
    if (categoryId) next[String(rowNumber)] = categoryId;
    else delete next[String(rowNumber)];
    setCategoryOverrides(next);
    await revalidateCurrentRows({ nextCategoryOverrides: next });
  };

  const handleMediaFilesSelected = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setUploadingMedia(true);
    try {
      const res = await productService.uploadMultipleImages(files);
      if (res.success && Array.isArray(res.files) && res.files.length > 0) {
        const nextMap = { ...uploadedMediaMap };
        for (const f of res.files) {
          if (f.originalName) {
            nextMap[String(f.originalName).trim().toLowerCase()] = f;
          }
        }
        setUploadedMediaMap(nextMap);
        setUploadedGallery((prev) => [...prev, ...res.files]);
        toast.success(`Uploaded ${res.files.length} image(s) (${res.files[0]?.storageProvider || 'storage'})`);
        if (previewData?.rows?.length) {
          await revalidateCurrentRows({ nextMediaMap: nextMap });
        }
      } else {
        toast.error(res.message || 'Failed to upload image files');
      }
    } finally {
      setUploadingMedia(false);
      if (mediaInputRef.current) {
        mediaInputRef.current.value = '';
      }
    }
  };

  const handleAssignImageToRow = async (rowNumber, imageUrlOrRecord) => {
    const existing = rowImageOverrides[String(rowNumber)] || [];
    const currentImages =
      existing.length > 0
        ? existing
        : previewData?.rows?.find((r) => r.rowNumber === rowNumber)?.normalized?.images || [];
    const nextList = [...currentImages, imageUrlOrRecord];
    const nextOverrides = {
      ...rowImageOverrides,
      [String(rowNumber)]: nextList,
    };
    setRowImageOverrides(nextOverrides);
    setAttachModalRow(null);
    setCustomRowUrl('');
    await revalidateCurrentRows({ nextRowImageOverrides: nextOverrides });
    toast.success(`Attached image to row #${rowNumber}`);
  };

  const handleConfirmImport = async () => {
    if (!previewData?.rows?.length || importing) return;
    setShowConfirmModal(false);
    setImporting(true);
    setImportProgress(20);

    const progressTimer = setInterval(() => {
      setImportProgress((prev) => (prev < 88 ? prev + 8 : prev));
    }, 350);

    try {
      const rawRows = previewData.rows.map((r) => ({
        rowNumber: r.rowNumber,
        raw: r.raw,
      }));
      const res = await productService.importBulkProducts({
        rows: rawRows,
        categoryOverrides,
        rowImageOverrides,
        uploadedMediaMap,
        idempotencyKey,
        batchSize: 20,
      });

      clearInterval(progressTimer);
      setImportProgress(100);

      if (res.success && res.data) {
        setImportResult(res.data);
        const { imported = 0, failed = 0, skipped = 0, duplicates = 0 } = res.data.summary || {};
        if (imported > 0) {
          toast.success(
            `Imported ${imported} product(s)${failed + skipped + duplicates > 0 ? ` (${failed + skipped + duplicates} not imported)` : ''}`
          );
        } else {
          toast.error('No products were imported. Check the import report below.');
        }
      } else {
        toast.error(res.message || 'Bulk product import failed');
      }
    } catch {
      clearInterval(progressTimer);
      toast.error('Unexpected error during bulk product import');
    } finally {
      clearInterval(progressTimer);
      setImporting(false);
    }
  };

  const handleDownloadErrorReport = () => {
    if (!importResult?.errorReportCsv) return;
    const blob = new Blob([importResult.errorReportCsv], { type: 'text/csv;charset=utf-8;' });
    triggerBlobDownload(blob, `laprimora-bulk-import-errors-${Date.now()}.csv`);
  };

  const filteredPreviewRows = useMemo(() => {
    const rows = previewData?.rows || [];
    if (statusFilter === 'all') return rows;
    return rows.filter((r) => r.validationStatus === statusFilter);
  }, [previewData, statusFilter]);

  const storageInfo = previewData?.storage || meta?.storage;
  const cloudinaryActive = Boolean(storageInfo?.cloudinaryActive || storageInfo?.cloudinaryEnabled);
  const categoriesList = previewData?.categories || meta?.categories || [];

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto pb-16">
      <PageHeader
        title="Bulk Upload Products"
        subtitle="Upload multiple garments at once using Excel (.xlsx) or CSV (.csv) with live validation"
        breadcrumbs={[
          { label: 'Home', path: '/' },
          { label: 'Products', path: '/products' },
          { label: 'Bulk Upload' },
        ]}
        badge={previewData ? `${previewData.totalRows} Rows Loaded` : 'Excel & CSV Ready'}
      >
        <Button variant="outline" icon={ArrowLeft} onClick={() => navigate('/products')}>
          Back to Products
        </Button>
        <Button variant="secondary" icon={Plus} onClick={() => navigate('/products/add')}>
          Add Single Product
        </Button>
      </PageHeader>

      {/* Active Storage & Instructions Header Card */}
      <div className="commerce-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-serif text-lg sm:text-xl font-semibold text-slateText-main">
                1. Prepare Template & Media Storage
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                  cloudinaryActive
                    ? 'bg-emeraldGreen-50 text-emeraldGreen-700 border-emeraldGreen-500/20'
                    : 'bg-brand-50 text-brand-700 border-brand-200'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {cloudinaryActive
                  ? 'Media Storage: Cloudinary Active'
                  : 'Media Storage: Local Server Fallback'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slateText-muted">
              Download a clean template pre-loaded with your exact catalog columns and existing store categories.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              icon={Download}
              loading={downloadingFormat === 'xlsx'}
              onClick={() => handleDownloadTemplate('xlsx')}
            >
              Download Excel (.xlsx)
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={Download}
              loading={downloadingFormat === 'csv'}
              onClick={() => handleDownloadTemplate('csv')}
            >
              Download CSV (.csv)
            </Button>
            <button
              type="button"
              onClick={() => setShowInstructions((prev) => !prev)}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-slateText-muted hover:text-slateText-main hover:bg-surface-muted border border-surface-border transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <Info className="w-3.5 h-3.5" />
              {showInstructions ? 'Hide Guide' : 'Show Guide'}
            </button>
          </div>
        </div>

        {showInstructions && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-3 border-t border-surface-border text-xs text-slateText-muted">
            <div className="p-3.5 rounded-xl bg-surface-bg border border-surface-border space-y-1.5">
              <p className="font-bold text-slateText-main">Required Columns</p>
              <p>
                <code className="text-brand-700 font-semibold">sku</code>,{' '}
                <code className="text-brand-700 font-semibold">name</code>,{' '}
                <code className="text-brand-700 font-semibold">price</code>, and{' '}
                <code className="text-brand-700 font-semibold">categoryId</code> or{' '}
                <code className="text-brand-700 font-semibold">category</code> matching an existing store category.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-surface-bg border border-surface-border space-y-1.5">
              <p className="font-bold text-slateText-main">Variants & Stock Calculation</p>
              <p>
                Provide JSON array in <code className="font-semibold">variants</code> OR comma-separated{' '}
                <code className="font-semibold">sizes</code> & <code className="font-semibold">colors</code>.
                When variants exist, total stock is computed automatically from variant stocks.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-surface-bg border border-surface-border space-y-1.5">
              <p className="font-bold text-slateText-main">Images & Status Enums</p>
              <p>
                Status supports <code className="font-semibold">Draft</code>,{' '}
                <code className="font-semibold">Published</code>,{' '}
                <code className="font-semibold">Archived</code>. Images accept URLs,{' '}
                <code className="font-semibold">/uploads/...</code>, or image files uploaded below.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Results View when Import Finished */}
      {importResult ? (
        <div className="space-y-5">
          <div className="commerce-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-border pb-4">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-slateText-main">
                  Bulk Import Summary
                </h2>
                <p className="text-xs sm:text-sm text-slateText-muted mt-0.5">
                  {importResult.deduplicated
                    ? 'Returned cached result for this import submission (duplicate prevented).'
                    : 'Review imported products, skipped rows, and error details below.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {importResult.errorReportCsv && (
                  <Button variant="outline" size="sm" icon={Download} onClick={handleDownloadErrorReport}>
                    Download Error Report
                  </Button>
                )}
                <Button variant="outline" size="sm" icon={RefreshCw} onClick={resetAll}>
                  Upload Another File
                </Button>
                <Button variant="primary" size="sm" icon={ExternalLink} onClick={() => navigate('/products')}>
                  View Imported Products
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="p-4 rounded-xl bg-surface-bg border border-surface-border">
                <p className="text-[11px] font-bold text-slateText-muted uppercase">Total in File</p>
                <p className="text-2xl font-black text-slateText-main mt-1">
                  {importResult.summary?.total ?? 0}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-emeraldGreen-50 border border-emeraldGreen-500/20">
                <p className="text-[11px] font-bold text-emeraldGreen-700 uppercase">Successfully Imported</p>
                <p className="text-2xl font-black text-emeraldGreen-700 mt-1">
                  {importResult.summary?.imported ?? 0}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-roseDanger-50 border border-roseDanger-200">
                <p className="text-[11px] font-bold text-roseDanger-700 uppercase">Failed</p>
                <p className="text-2xl font-black text-roseDanger-700 mt-1">
                  {importResult.summary?.failed ?? 0}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <p className="text-[11px] font-bold text-amber-800 uppercase">Skipped (Invalid)</p>
                <p className="text-2xl font-black text-amber-800 mt-1">
                  {importResult.summary?.skipped ?? 0}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-muted border border-surface-border col-span-2 sm:col-span-1">
                <p className="text-[11px] font-bold text-slateText-muted uppercase">Duplicates</p>
                <p className="text-2xl font-black text-slateText-main mt-1">
                  {importResult.summary?.duplicates ?? 0}
                </p>
              </div>
            </div>

            {importResult.importedProducts?.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slateText-main">
                  Imported Products ({importResult.importedProducts.length})
                </h3>
                <div className="overflow-x-auto border border-surface-border rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-surface-bg border-b border-surface-border text-[11px] font-bold uppercase text-slateText-muted">
                        <th className="p-3">Product</th>
                        <th className="p-3">SKU</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Price</th>
                        <th className="p-3">Stock</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-border">
                      {importResult.importedProducts.map((item) => (
                        <tr key={item.id} className="hover:bg-surface-bg/60">
                          <td className="p-3 font-semibold text-slateText-main">{item.name}</td>
                          <td className="p-3 text-slateText-muted">{item.sku}</td>
                          <td className="p-3 text-slateText-main">{item.category}</td>
                          <td className="p-3 font-bold text-slateText-main">
                            {formatCurrency(item.price)}
                          </td>
                          <td className="p-3 text-slateText-main">
                            {item.stock} ({item.variantsCount} variants)
                          </td>
                          <td className="p-3">
                            <StatusBadge status={item.status} size="xs" />
                          </td>
                          <td className="p-3 text-right">
                            <button
                              type="button"
                              onClick={() => navigate(`/products/${item.id}`)}
                              className="text-brand-600 hover:underline font-semibold cursor-pointer"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {importResult.errors?.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-roseDanger-700">
                  Rows Not Imported ({importResult.errors.length})
                </h3>
                <div className="overflow-x-auto border border-roseDanger-200 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-roseDanger-50/70 border-b border-roseDanger-200 text-[11px] font-bold uppercase text-roseDanger-700">
                        <th className="p-3">Row #</th>
                        <th className="p-3">SKU</th>
                        <th className="p-3">Product Name</th>
                        <th className="p-3">Outcome</th>
                        <th className="p-3">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-roseDanger-100">
                      {importResult.errors.map((err, idx) => (
                        <tr key={`${err.rowNumber}-${idx}`} className="bg-white">
                          <td className="p-3 font-bold text-slateText-main">Row {err.rowNumber}</td>
                          <td className="p-3 text-slateText-muted">{err.sku}</td>
                          <td className="p-3 font-medium text-slateText-main">{err.name}</td>
                          <td className="p-3 uppercase font-bold text-[10px] text-roseDanger-700">
                            {err.status}
                          </td>
                          <td className="p-3 text-roseDanger-700">{err.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-surface-border">
              <Button variant="secondary" onClick={() => navigate('/products')}>
                Return to Products
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Upload Dropzone & Optional Media Uploader */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* File Upload Area */}
            <div className="lg:col-span-7 commerce-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-serif text-lg sm:text-xl font-semibold text-slateText-main">
                  2. Upload Excel or CSV File
                </h2>
                {selectedFile && (
                  <button
                    type="button"
                    onClick={resetAll}
                    disabled={parsing || importing}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-roseDanger-600 hover:text-roseDanger-700 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Cancel / Remove File
                  </button>
                )}
              </div>

              <input
                ref={spreadsheetInputRef}
                type="file"
                accept=".xlsx,.csv"
                onChange={(e) => processSpreadsheetFile(e.target.files?.[0])}
                className="hidden"
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  processSpreadsheetFile(e.dataTransfer.files?.[0]);
                }}
                onClick={() => !parsing && spreadsheetInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-all cursor-pointer ${
                  isDragging
                    ? 'border-brand-600 bg-brand-50/70'
                    : 'border-surface-border hover:border-brand-400 hover:bg-surface-bg/70'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-3">
                  {parsing ? (
                    <RefreshCw className="w-6 h-6 animate-spin" />
                  ) : (
                    <UploadCloud className="w-6 h-6" />
                  )}
                </div>
                {parsing ? (
                  <p className="text-sm font-bold text-slateText-main">
                    Parsing & validating spreadsheet rows...
                  </p>
                ) : selectedFile && previewData ? (
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white border border-surface-border text-xs font-bold text-slateText-main">
                      <FileSpreadsheet className="w-4 h-4 text-brand-600" />
                      <span>{previewData.fileName}</span>
                      <span className="text-slateText-muted font-normal">
                        ({formatBytes(previewData.fileSize)})
                      </span>
                    </div>
                    <p className="text-xs text-slateText-muted">
                      <strong>{previewData.totalRows}</strong> product row(s) detected • Click or drag another file to replace
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slateText-main">
                      Drag & drop your Excel (.xlsx) or CSV (.csv) file here
                    </p>
                    <p className="text-xs text-slateText-muted">
                      Or click to browse • Maximum 5 MB & 500 product rows per file
                    </p>
                  </div>
                )}
              </div>

              {parseError && (
                <div className="p-3 rounded-xl bg-roseDanger-50 border border-roseDanger-200 text-xs text-roseDanger-700 flex items-start gap-2">
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{parseError}</span>
                </div>
              )}
            </div>

            {/* Optional Media Uploader (Cloudinary or Local Storage Fallback) */}
            <div className="lg:col-span-5 commerce-card p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-lg sm:text-xl font-semibold text-slateText-main">
                    Optional: Attach Product Images
                  </h2>
                  <p className="text-xs text-slateText-muted mt-0.5">
                    Upload photos here ({cloudinaryActive ? 'Cloudinary' : 'Local /uploads'}) to match filenames in your CSV or attach to preview rows.
                  </p>
                </div>
              </div>

              <input
                ref={mediaInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => handleMediaFilesSelected(e.target.files)}
                className="hidden"
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  icon={ImageIcon}
                  loading={uploadingMedia}
                  onClick={() => mediaInputRef.current?.click()}
                >
                  Select Local Image Files
                </Button>
                {uploadedGallery.length > 0 && (
                  <span className="text-xs font-semibold text-emeraldGreen-700">
                    {uploadedGallery.length} uploaded & ready
                  </span>
                )}
              </div>

              {uploadedGallery.length > 0 ? (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-36 overflow-y-auto pt-1">
                  {uploadedGallery.map((img, i) => (
                    <div
                      key={`${img.url}-${i}`}
                      title={img.originalName || img.url}
                      className="relative aspect-square rounded-lg overflow-hidden border border-surface-border bg-surface-bg"
                    >
                      <img
                        src={resolveMediaUrl(img.url)}
                        alt={img.originalName || `Uploaded ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-slateText-main/75 text-white text-[9px] px-1 py-0.5 truncate">
                        {img.originalName || 'image'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-surface-bg border border-surface-border text-xs text-slateText-muted">
                  Already have image URLs (`https://...` or Cloudinary) inside your file? You can skip this step and import directly.
                </div>
              )}
            </div>
          </div>

          {/* Preview & Validation Table */}
          {previewData && (
            <div className="commerce-card p-5 sm:p-6 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-surface-border pb-4">
                <div>
                  <h2 className="font-serif text-lg sm:text-xl font-semibold text-slateText-main">
                    3. Preview & Validate Products
                  </h2>
                  <p className="text-xs text-slateText-muted mt-0.5">
                    Review row-level validation before importing. Invalid rows will not be imported.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { key: 'all', label: `All (${previewData.totalRows})` },
                    { key: 'valid', label: `Valid (${previewData.validCount})` },
                    { key: 'warning', label: `Warnings (${previewData.warningCount})` },
                    { key: 'error', label: `Errors (${previewData.errorCount})` },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        statusFilter === tab.key
                          ? 'bg-brand-600 text-white border-brand-600'
                          : 'bg-white text-slateText-main border-surface-border hover:border-brand-300'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {revalidating && (
                <div className="text-xs font-semibold text-brand-700 flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Re-validating against store catalog...
                </div>
              )}

              {importing && (
                <div className="space-y-1.5 p-3 rounded-xl bg-brand-50 border border-brand-200">
                  <div className="flex items-center justify-between text-xs font-bold text-brand-800">
                    <span>Importing validated products in batches...</span>
                    <span>{importProgress}%</span>
                  </div>
                  <div className="w-full h-2 bg-white rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-600 transition-all duration-300"
                      style={{ width: `${importProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Desktop Responsive Table */}
              <div className="hidden lg:block overflow-x-auto border border-surface-border rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-surface-bg border-b border-surface-border text-[10px] font-bold uppercase tracking-wider text-slateText-muted">
                      <th className="p-3">Row</th>
                      <th className="p-3">Product & SKU</th>
                      <th className="p-3">Category Mapping</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Stock & Variants</th>
                      <th className="p-3">Sizes & Colors</th>
                      <th className="p-3">Images</th>
                      <th className="p-3">Validation Status & Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-border">
                    {filteredPreviewRows.map((row) => {
                      const p = row.preview;
                      const overrideCatId = categoryOverrides[String(row.rowNumber)] || '';
                      return (
                        <tr
                          key={row.rowNumber}
                          className={
                            row.validationStatus === 'error'
                              ? 'bg-roseDanger-50/35'
                              : row.validationStatus === 'warning'
                              ? 'bg-amber-50/25'
                              : 'bg-white'
                          }
                        >
                          <td className="p-3 font-bold text-slateText-main align-top">
                            #{row.rowNumber}
                          </td>
                          <td className="p-3 align-top max-w-[220px]">
                            <p className="font-bold text-slateText-main truncate">{p.name}</p>
                            <p className="text-[11px] text-slateText-muted">{p.sku}</p>
                            <div className="flex flex-wrap gap-1 mt-1">
                              <StatusBadge status={p.status} size="xs" />
                              {p.targetGender && (
                                <span className="px-1.5 py-0.5 rounded bg-surface-muted text-[10px] font-semibold text-slateText-muted uppercase">
                                  {p.targetGender}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3 align-top min-w-[200px]">
                            {p.categoryResolved ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-emeraldGreen-50 text-emeraldGreen-700 border border-emeraldGreen-500/20 font-semibold">
                                {p.categoryResolved.name}
                              </span>
                            ) : (
                              <div className="space-y-1.5">
                                {p.categoryInput && (
                                  <p className="text-[11px] text-roseDanger-700 font-medium">
                                    File: &quot;{p.categoryInput}&quot;
                                  </p>
                                )}
                                <select
                                  value={overrideCatId}
                                  onChange={(e) => handleCategoryResolve(row.rowNumber, e.target.value)}
                                  className="w-full px-2 py-1 rounded-lg border border-roseDanger-300 bg-white text-[11px] font-medium text-slateText-main outline-none focus:border-brand-500"
                                >
                                  <option value="">-- Resolve Category --</option>
                                  {(p.categoryCandidates?.length > 0 ? p.categoryCandidates : categoriesList).map(
                                    (c) => (
                                      <option key={c.id} value={c.id}>
                                        {c.name}
                                      </option>
                                    )
                                  )}
                                  {p.categoryCandidates?.length > 0 &&
                                    categoriesList
                                      .filter((c) => !p.categoryCandidates.some((cand) => cand.id === c.id))
                                      .map((c) => (
                                        <option key={`all-${c.id}`} value={c.id}>
                                          {c.name}
                                        </option>
                                      ))}
                                </select>
                              </div>
                            )}
                          </td>
                          <td className="p-3 align-top">
                            <p className="font-bold text-slateText-main">{formatCurrency(p.price)}</p>
                            {p.compareAtPrice && (
                              <p className="text-[10px] text-slateText-muted line-through">
                                {formatCurrency(p.compareAtPrice)}
                              </p>
                            )}
                          </td>
                          <td className="p-3 align-top">
                            <p className="font-bold text-slateText-main">{p.stock}</p>
                            <p className="text-[10px] text-slateText-muted">
                              {p.variantsCount > 0 ? `${p.variantsCount} variants` : 'Single SKU stock'}
                            </p>
                          </td>
                          <td className="p-3 align-top max-w-[160px]">
                            <p className="text-[11px] text-slateText-main truncate">
                              <strong>S:</strong> {p.sizes.length > 0 ? p.sizes.join(', ') : '-'}
                            </p>
                            <p className="text-[11px] text-slateText-muted truncate">
                              <strong>C:</strong> {p.colors.length > 0 ? p.colors.join(', ') : '-'}
                            </p>
                          </td>
                          <td className="p-3 align-top">
                            <div className="flex items-center gap-2">
                              {p.images?.[0] ? (
                                <img
                                  src={resolveMediaUrl(p.images[0])}
                                  alt={p.name}
                                  className="w-9 h-10 rounded-lg object-cover border border-surface-border shrink-0"
                                />
                              ) : (
                                <div className="w-9 h-10 rounded-lg bg-[#FAF5F4] border border-surface-border flex items-center justify-center text-slateText-muted shrink-0">
                                  <ImageIcon className="w-4 h-4 opacity-50" />
                                </div>
                              )}
                              <div>
                                <p className="text-[11px] font-semibold text-slateText-main">
                                  {p.imageCount > 0 ? `${p.imageCount} ready` : 'None'}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => setAttachModalRow(row.rowNumber)}
                                  className="text-[10px] font-bold text-brand-600 hover:underline cursor-pointer"
                                >
                                  + Attach
                                </button>
                              </div>
                            </div>
                          </td>
                          <td className="p-3 align-top min-w-[230px] space-y-1.5">
                            <ValidationPill status={row.validationStatus} />
                            {row.errors.map((errMsg, idx) => (
                              <p key={idx} className="text-[11px] text-roseDanger-700 leading-snug">
                                • {errMsg}
                              </p>
                            ))}
                            {row.warnings.map((warnMsg, idx) => (
                              <p key={idx} className="text-[11px] text-amber-800 leading-snug">
                                • {warnMsg}
                              </p>
                            ))}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Card Preview */}
              <div className="lg:hidden space-y-3">
                {filteredPreviewRows.map((row) => {
                  const p = row.preview;
                  const overrideCatId = categoryOverrides[String(row.rowNumber)] || '';
                  return (
                    <div
                      key={row.rowNumber}
                      className="p-4 rounded-xl border border-surface-border bg-white space-y-2.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-bold text-slateText-muted">
                            Row #{row.rowNumber} • {p.sku}
                          </span>
                          <p className="font-bold text-sm text-slateText-main">{p.name}</p>
                        </div>
                        <ValidationPill status={row.validationStatus} />
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-slateText-muted">Price: </span>
                          <strong>{formatCurrency(p.price)}</strong>
                        </div>
                        <div>
                          <span className="text-slateText-muted">Stock: </span>
                          <strong>{p.stock}</strong> ({p.variantsCount} vars)
                        </div>
                        <div>
                          <span className="text-slateText-muted">Sizes: </span>
                          {p.sizes.join(', ') || '-'}
                        </div>
                        <div>
                          <span className="text-slateText-muted">Colors: </span>
                          {p.colors.join(', ') || '-'}
                        </div>
                      </div>

                      {!p.categoryResolved && (
                        <select
                          value={overrideCatId}
                          onChange={(e) => handleCategoryResolve(row.rowNumber, e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-roseDanger-300 bg-white text-xs font-medium outline-none"
                        >
                          <option value="">-- Resolve Category --</option>
                          {categoriesList.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      )}

                      {row.errors.map((errMsg, idx) => (
                        <p key={idx} className="text-[11px] text-roseDanger-700">
                          • {errMsg}
                        </p>
                      ))}
                      {row.warnings.map((warnMsg, idx) => (
                        <p key={idx} className="text-[11px] text-amber-800">
                          • {warnMsg}
                        </p>
                      ))}

                      <div className="flex items-center justify-between pt-2 border-t border-surface-border">
                        <span className="text-[11px] text-slateText-muted">
                          Images: {p.imageCount} • {p.categoryResolved?.name || 'Unmapped Category'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAttachModalRow(row.rowNumber)}
                          className="text-[11px] font-bold text-brand-600"
                        >
                          + Attach Image
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer Action Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-surface-border">
                <p className="text-xs text-slateText-muted">
                  <strong className="text-emeraldGreen-700">{previewData.importableCount}</strong> valid row(s) ready to import
                  {previewData.errorCount > 0 && (
                    <span className="text-roseDanger-700 font-semibold">
                      {' '}
                      • {previewData.errorCount} error row(s) will be skipped
                    </span>
                  )}
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button variant="secondary" onClick={resetAll} disabled={importing}>
                    Upload Corrected File
                  </Button>
                  <Button
                    variant="primary"
                    icon={Layers}
                    loading={importing}
                    disabled={previewData.importableCount === 0 || parsing || revalidating || importing}
                    onClick={() => setShowConfirmModal(true)}
                  >
                    Import Products ({previewData.importableCount})
                  </Button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Confirmation Modal Before Import */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => !importing && setShowConfirmModal(false)}
        title="Confirm Bulk Product Import"
        subtitle="Please verify summary counts before saving products to catalog"
        maxWidth="max-w-lg"
      >
        <div className="space-y-4 text-xs sm:text-sm text-slateText-main">
          <div className="p-4 rounded-xl bg-surface-bg border border-surface-border space-y-2">
            <div className="flex justify-between">
              <span className="text-slateText-muted">Total Rows in File</span>
              <strong>{previewData?.totalRows ?? 0}</strong>
            </div>
            <div className="flex justify-between text-emeraldGreen-700">
              <span>Valid Products to Import</span>
              <strong>{previewData?.importableCount ?? 0}</strong>
            </div>
            <div className="flex justify-between text-amber-800">
              <span>Rows with Non-Blocking Warnings</span>
              <strong>{previewData?.warningCount ?? 0}</strong>
            </div>
            <div className="flex justify-between text-roseDanger-700">
              <span>Invalid / Duplicate Rows (Skipped)</span>
              <strong>{previewData?.errorCount ?? 0}</strong>
            </div>
          </div>

          {previewData?.errorCount > 0 && (
            <div className="p-3 rounded-xl bg-roseDanger-50 border border-roseDanger-200 text-xs text-roseDanger-700">
              Invalid rows are never imported. You will receive a downloadable CSV error report for any skipped rows.
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setShowConfirmModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirmImport}>
              Confirm & Import ({previewData?.importableCount ?? 0})
            </Button>
          </div>
        </div>
      </Modal>

      {/* Attach Image Modal for Row */}
      <Modal
        isOpen={attachModalRow !== null}
        onClose={() => {
          setAttachModalRow(null);
          setCustomRowUrl('');
        }}
        title={`Attach Image to Row #${attachModalRow}`}
        subtitle="Paste an image URL or pick from images uploaded above"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="url"
              value={customRowUrl}
              onChange={(e) => setCustomRowUrl(e.target.value)}
              placeholder="https://... or /uploads/..."
              className="flex-1 px-3 py-2 rounded-xl border border-surface-border text-xs outline-none focus:border-brand-500"
            />
            <Button
              variant="primary"
              size="sm"
              disabled={!customRowUrl.trim()}
              onClick={() => handleAssignImageToRow(attachModalRow, customRowUrl.trim())}
            >
              Add URL
            </Button>
          </div>

          {uploadedGallery.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-slateText-muted uppercase">
                Click an uploaded image to attach:
              </p>
              <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
                {uploadedGallery.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      handleAssignImageToRow(attachModalRow, {
                        url: img.url,
                        publicId: img.publicId,
                        storageProvider: img.storageProvider,
                      })
                    }
                    className="relative aspect-square rounded-lg overflow-hidden border border-surface-border hover:border-brand-600 cursor-pointer"
                  >
                    <img
                      src={resolveMediaUrl(img.url)}
                      alt={img.originalName || 'Uploaded'}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
