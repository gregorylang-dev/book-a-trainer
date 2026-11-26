import React, { useState, useRef } from 'react';
import {
  Award,
  Upload,
  FileText,
  CheckCircle2,
  Clock,
  Trash2,
  AlertCircle,
  ShieldCheck,
  Eye,
  X
} from 'lucide-react';
import { AuthUser, PlatformMode, TrainerCredentialDoc } from '../types';

interface TrainerCredentialsViewProps {
  user: AuthUser;
  platformMode?: PlatformMode;
  credentials: TrainerCredentialDoc[];
  onAddCredential: (doc: TrainerCredentialDoc) => void;
  onDeleteCredential: (id: string) => void;
}

const ACCREDITING_ORGS = [
  'NASM (National Academy of Sports Medicine)',
  'NSCA (National Strength & Conditioning)',
  'ACE (American Council on Exercise)',
  'ACSM (American College of Sports Medicine)',
  'ISSA (International Sports Sciences)',
  'American Red Cross / AHA (CPR/AED)',
  'Liability Insurance COI ($1M+)',
  'Other Accredited Body'
];

const ACCEPTED_MIME_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const TrainerCredentialsView: React.FC<TrainerCredentialsViewProps> = ({
  user,
  platformMode = 'web',
  credentials,
  onAddCredential,
  onDeleteCredential
}) => {
  const isMobile = platformMode !== 'web';
  const trainerId = user.trainerId || 'tr-1';
  const trainerDocs = credentials.filter((c) => c.trainerId === trainerId);

  const [title, setTitle] = useState('');
  const [issuingOrg, setIssuingOrg] = useState(ACCREDITING_ORGS[0]);
  const [credentialNumber, setCredentialNumber] = useState('');
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [expirationDate, setExpirationDate] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 2);
    return d.toISOString().split('T')[0];
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [viewingDoc, setViewingDoc] = useState<TrainerCredentialDoc | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFilePicked = (file: File | undefined) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!file) return;

    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      setErrorMsg('Please upload a PDF, PNG, JPG, or WebP certificate file.');
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg('Certificate file must be 5 MB or smaller.');
      return;
    }

    setSelectedFile(file);

    // Store small image previews (< 350 KB) for inline viewing without bloating localStorage
    if (file.type.startsWith('image/') && file.size <= 350 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPreviewDataUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setPreviewDataUrl(undefined);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!title.trim()) {
      setErrorMsg('Please enter the certificate or accreditation title.');
      return;
    }

    if (!credentialNumber.trim()) {
      setErrorMsg('Please enter your registry / certificate ID number.');
      return;
    }

    if (!selectedFile) {
      setErrorMsg('Please attach a certificate document (PDF or image).');
      return;
    }

    const newDoc: TrainerCredentialDoc = {
      id: 'cred-' + Date.now(),
      trainerId,
      title: title.trim(),
      issuingOrg: issuingOrg.split(' (')[0],
      credentialNumber: credentialNumber.trim(),
      issueDate,
      expirationDate,
      fileName: selectedFile.name,
      fileType: selectedFile.type,
      fileSizeLabel: formatBytes(selectedFile.size),
      fileDataUrl: previewDataUrl,
      status: 'pending_review',
      uploadedAt: new Date().toISOString().split('T')[0]
    };

    onAddCredential(newDoc);
    setSuccessMsg(`Uploaded "${newDoc.title}" (${newDoc.fileName}) for accreditation verification.`);

    // Reset form
    setTitle('');
    setCredentialNumber('');
    setSelectedFile(null);
    setPreviewDataUrl(undefined);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div
      className={
        isMobile
          ? 'w-full px-3 py-4 space-y-4 animate-fadeIn overflow-x-hidden'
          : 'w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-fadeIn'
      }
    >
      {/* Header Banner */}
      <div
        className={`bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 rounded-3xl shadow-xl flex gap-4 ${
          isMobile
            ? 'p-4 flex-col'
            : 'p-5 sm:p-6 flex-col sm:flex-row sm:items-center justify-between'
        }`}
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-[11px] font-bold uppercase tracking-wider mb-1.5">
            <Award className="w-3.5 h-3.5" />
            <span>Trainer Accreditation Vault</span>
          </div>
          <h1 className={isMobile ? 'text-lg font-extrabold text-white tracking-tight' : 'text-xl sm:text-2xl font-extrabold text-white tracking-tight'}>
            Certificates of Accreditation
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Upload NCCA-accredited certifications, CPR/AED cards, and liability insurance COIs to keep your verified coach badge active.
          </p>
        </div>

        <div className={`flex items-center gap-2 bg-slate-950 border border-slate-800 px-3.5 py-2 rounded-2xl text-xs shrink-0 ${isMobile ? 'w-full justify-between' : 'self-start sm:self-auto'}`}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-white">{trainerDocs.length} On File</span>
          </div>
          <div className="text-[10px] text-slate-400">
            {trainerDocs.filter((d) => d.status === 'verified').length} Verified
          </div>
        </div>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUploadSubmit}
        className={`bg-slate-900 border border-slate-800 rounded-3xl shadow-xl space-y-4 text-xs ${isMobile ? 'p-4' : 'p-5 sm:p-6'}`}
      >
        <div className="border-b border-slate-800 pb-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Upload className="w-4 h-4 text-emerald-400" />
            <span>Upload New Certificate</span>
          </h2>
        </div>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-xl text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-xl text-red-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className={isMobile ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-1 sm:grid-cols-2 gap-3.5'}>
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Certification Title *
            </label>
            <input
              id="cred-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Certified Personal Trainer (CPT)"
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Accrediting Organization *
            </label>
            <select
              id="cred-org"
              value={issuingOrg}
              onChange={(e) => setIssuingOrg(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {ACCREDITING_ORGS.map((org) => (
                <option key={org} value={org}>
                  {org}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={isMobile ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-1 sm:grid-cols-3 gap-3.5'}>
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Certificate / Registry ID *
            </label>
            <input
              id="cred-number"
              type="text"
              required
              value={credentialNumber}
              onChange={(e) => setCredentialNumber(e.target.value)}
              placeholder="e.g. NASM-1048291"
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Issue Date</label>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Expiration Date</label>
            <input
              type="date"
              value={expirationDate}
              onChange={(e) => setExpirationDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* File Dropzone */}
        <div>
          <label className="block font-semibold text-slate-300 mb-1.5">
            Certificate File (PDF, PNG, JPG, WebP — max 5 MB) *
          </label>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFilePicked(e.dataTransfer.files?.[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="cursor-pointer border-2 border-dashed border-slate-700 hover:border-emerald-500/60 bg-slate-950/80 rounded-2xl p-5 text-center space-y-2 transition-colors"
          >
            <input
              ref={fileInputRef}
              id="cred-file-input"
              type="file"
              accept=".pdf,image/png,image/jpeg,image/webp"
              onChange={(e) => handleFilePicked(e.target.files?.[0])}
              className="hidden"
            />
            <Upload className="w-6 h-6 text-emerald-400 mx-auto" />
            {selectedFile ? (
              <div className="space-y-0.5">
                <div className="font-bold text-emerald-300">{selectedFile.name}</div>
                <div className="text-[11px] text-slate-400">
                  {formatBytes(selectedFile.size)} • Click to replace file
                </div>
              </div>
            ) : (
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-200">
                  Click to select or drag &amp; drop your certificate here
                </div>
                <div className="text-[11px] text-slate-500">
                  Primary-source credentials are audited within 24 hours
                </div>
              </div>
            )}
          </div>
        </div>

        <button
          id="btn-upload-credential"
          type="submit"
          className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
        >
          <Upload className="w-4 h-4" />
          <span>Submit Certificate for Verification</span>
        </button>
      </form>

      {/* Uploaded Certificates List */}
      <section className={`bg-slate-900 border border-slate-800 rounded-3xl shadow-xl space-y-4 ${isMobile ? 'p-4' : 'p-5 sm:p-6'}`}>
        <h2 className="text-base font-bold text-white">
          Submitted Certificates ({trainerDocs.length})
        </h2>

        {trainerDocs.length === 0 ? (
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">
            No certificates uploaded yet. Add your first accreditation above.
          </div>
        ) : (
          <div className="space-y-3">
            {trainerDocs.map((doc) => (
              <article
                key={doc.id}
                className={`bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 sm:p-4 flex gap-3 overflow-hidden ${
                  isMobile ? 'flex-col' : 'flex-col sm:flex-row sm:items-center justify-between'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-white">{doc.title}</h3>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                          doc.status === 'verified'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {doc.status === 'verified' ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Verified</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3" />
                            <span>Pending Review</span>
                          </>
                        )}
                      </span>
                    </div>
                    <div className="text-xs text-slate-300">
                      {doc.issuingOrg} • ID: <span className="font-mono text-slate-200">{doc.credentialNumber}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-2">
                      <span>{doc.fileName} ({doc.fileSizeLabel})</span>
                      <span>•</span>
                      <span>Expires {doc.expirationDate}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {doc.fileDataUrl && (
                    <button
                      type="button"
                      onClick={() => setViewingDoc(doc)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Preview</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteCredential(doc.id)}
                    title="Remove certificate"
                    className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Preview Modal */}
      {viewingDoc?.fileDataUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          onClick={() => setViewingDoc(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl p-4 max-w-lg w-full space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white truncate">{viewingDoc.title}</h3>
              <button
                type="button"
                onClick={() => setViewingDoc(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={viewingDoc.fileDataUrl}
              alt={viewingDoc.title}
              className="w-full max-h-[65vh] object-contain rounded-xl bg-slate-950 border border-slate-800"
            />
          </div>
        </div>
      )}
    </div>
  );
};
