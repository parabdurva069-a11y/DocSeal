
import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Trash2, 
  CheckCircle, 
  Info,
  History,
  Download,
  ShieldCheck,
  MousePointer2
} from 'lucide-react';
import { api } from '../services/mockApi';
import { Document, DocStatus, AuditLog } from '../types';

interface DocumentEditorProps {
  document: Document;
  user: any;
  onBack: () => void;
  onRefresh: () => void;
}

const DocumentEditor: React.FC<DocumentEditorProps> = ({ document, user, onBack, onRefresh }) => {
  const [isSigning, setIsSigning] = useState(false);
  const [signaturePos, setSignaturePos] = useState<{ x: number; y: number } | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [showLogs, setShowLogs] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFinalizing, setIsFinalizing] = useState(false);

  useEffect(() => {
    loadLogs();
  }, [document.id]);

  const loadLogs = async () => {
    const logs = await api.getAuditLogs(document.id);
    setAuditLogs(logs);
  };

  const handleContainerClick = (e: React.MouseEvent) => {
    if (document.status === DocStatus.SIGNED) return;
    
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setSignaturePos({ x, y });
    }
  };

  const handleFinalize = async () => {
    if (!signaturePos) return;
    
    setIsFinalizing(true);
    try {
      await api.saveSignature({
        docId: document.id,
        userId: user.id,
        x: signaturePos.x,
        y: signaturePos.y,
        page: 1
      });
      await api.finalizeDocument(document.id, user.id);
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setIsFinalizing(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] animate-in slide-in-from-right duration-500">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-6 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-lg font-bold text-slate-900">{document.title}</h2>
            <div className="flex items-center gap-2 text-xs">
              <span className={`px-2 py-0.5 rounded-full border ${document.status === DocStatus.SIGNED ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 'text-amber-600 bg-amber-50 border-amber-100'}`}>
                {document.status}
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-500">Uploaded {new Date(document.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowLogs(!showLogs)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border ${showLogs ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            <History size={18} />
            Audit Trail
          </button>
          
          {document.status !== DocStatus.SIGNED && (
            <button 
              disabled={!signaturePos || isFinalizing}
              onClick={handleFinalize}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white px-6 py-2 rounded-lg font-semibold transition-all shadow-md shadow-emerald-100"
            >
              {isFinalizing ? 'Processing...' : (
                <>
                  <CheckCircle size={18} />
                  Finalize & Sign
                </>
              )}
            </button>
          )}
          {document.status === DocStatus.SIGNED && (
            <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-semibold transition-all shadow-md shadow-indigo-100">
              <Download size={18} />
              Download Signed PDF
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-6 flex-1 overflow-hidden">
        {/* Main Document View */}
        <div className="flex-1 bg-slate-200 rounded-xl relative overflow-auto no-scrollbar border-4 border-slate-300 shadow-inner flex justify-center p-8">
          <div 
            ref={containerRef}
            onClick={handleContainerClick}
            className={`bg-white w-[600px] h-[848px] shadow-2xl relative cursor-crosshair transition-all border border-slate-200 ${document.status === DocStatus.SIGNED ? 'cursor-default' : ''}`}
          >
            {/* Mock PDF Content */}
            <div className="p-12 space-y-8 select-none">
              <div className="flex justify-between items-start border-b pb-8 border-slate-100">
                <div className="w-16 h-16 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-2xl">DS</div>
                <div className="text-right">
                  <h3 className="text-2xl font-bold uppercase text-slate-800">Mutual Agreement</h3>
                  <p className="text-sm text-slate-500">Ref: #DOC-{document.id.toUpperCase()}</p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-bold text-slate-700">1. Parties involved</h4>
                <p className="text-sm leading-relaxed text-slate-600">
                  This Non-Disclosure Agreement (the "Agreement") is entered into by and between <strong>{user.name}</strong> ("Discloser") and <strong>DocSeal Solutions</strong> ("Recipient").
                </p>
                
                <h4 className="font-bold text-slate-700">2. Confidential Information</h4>
                <p className="text-sm leading-relaxed text-slate-600">
                  The term "Confidential Information" shall mean any and all information, whether oral, written, or visual, disclosed by the Discloser to the Recipient that is designated as confidential or that reasonably should be understood to be confidential given the nature of the information.
                </p>

                <h4 className="font-bold text-slate-700">3. Obligations</h4>
                <p className="text-sm leading-relaxed text-slate-600">
                  The Recipient shall hold and maintain the Confidential Information in strictest confidence for the sole and exclusive benefit of the Discloser. The Recipient shall carefully restrict access to Confidential Information to employees, contractors, and third parties as is reasonably required.
                </p>

                <div className="pt-20 border-t border-slate-100">
                  <div className="grid grid-cols-2 gap-12">
                    <div>
                      <p className="text-xs text-slate-400 mb-8 uppercase tracking-widest font-bold">Authorized Signatory</p>
                      <div className="h-0.5 bg-slate-200 w-full mb-2"></div>
                      <p className="text-sm font-medium text-slate-800">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 mb-8 uppercase tracking-widest font-bold">Date of Execution</p>
                      <div className="h-0.5 bg-slate-200 w-full mb-2"></div>
                      <p className="text-sm font-medium text-slate-800">{new Date().toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Signature Placeholder/Actual */}
            {signaturePos && (
              <div 
                style={{ 
                  left: `${signaturePos.x}%`, 
                  top: `${signaturePos.y}%`,
                  transform: 'translate(-50%, -50%)'
                }}
                className={`absolute p-4 rounded-lg border-2 border-dashed ${document.status === DocStatus.SIGNED ? 'border-indigo-600 bg-indigo-50/50' : 'border-indigo-400 bg-indigo-50/80 animate-pulse'} flex flex-col items-center justify-center min-w-[120px]`}
              >
                {document.status === DocStatus.SIGNED ? (
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-handwriting italic font-bold text-indigo-700 mb-1" style={{ fontFamily: 'Dancing Script, cursive' }}>{user.name}</span>
                    <div className="flex items-center gap-1 text-[8px] text-indigo-600 bg-white/80 px-1 rounded uppercase font-bold tracking-tighter">
                      <ShieldCheck size={8} /> Verified by DocSeal
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <span className="text-xs font-bold text-indigo-600 uppercase">Place Signature</span>
                    <p className="text-[10px] text-indigo-400">Click to move</p>
                  </div>
                )}
                {document.status !== DocStatus.SIGNED && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSignaturePos(null); }}
                    className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1 shadow-md hover:bg-rose-600 transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            )}
            
            {!signaturePos && document.status !== DocStatus.SIGNED && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-indigo-600/90 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce">
                  <MousePointer2 size={24} />
                  <span className="font-bold">Click anywhere to place signature</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Panel */}
        <div className={`w-80 bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col transition-all duration-300 ${showLogs ? 'translate-x-0' : 'translate-x-2 opacity-0 pointer-events-none'}`}>
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <History size={18} className="text-indigo-600" />
              Audit Logs
            </h3>
            <button onClick={() => setShowLogs(false)} className="text-slate-400 hover:text-slate-600">
              &times;
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
            {auditLogs.map((log) => (
              <div key={log.id} className="relative pl-6 pb-4 last:pb-0 border-l border-slate-100">
                <div className="absolute left-0 top-0 -translate-x-1/2 w-3 h-3 rounded-full bg-indigo-600 border-2 border-white"></div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-700">{log.action}</p>
                  <p className="text-xs text-slate-500">By {log.userName}</p>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 uppercase tracking-tighter">
                    <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                    <span>•</span>
                    <span>IP: {log.ip}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 bg-slate-50 border-t border-slate-100 rounded-b-xl">
            <div className="flex items-start gap-3">
              <Info size={16} className="text-indigo-500 shrink-0 mt-1" />
              <p className="text-[10px] text-slate-500 leading-relaxed">
                All signatures and interactions are cryptographically timestamped and stored in our secure vault for compliance and legal non-repudiation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentEditor;
