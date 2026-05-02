import React, { useRef, useState } from 'react';
import { FileUp, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface PDFUploaderProps {
  onTextExtracted: (text: string) => void;
}

export const PDFUploader: React.FC<PDFUploaderProps> = ({ onTextExtracted }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (file: File) => {
    if (!file.type.includes('pdf')) {
      setError('Please upload a valid PDF file.');
      return;
    }

    setIsUploading(true);
    setError(null);
    setSuccess(false);

    const formData = new FormData();
    formData.append('pdf', file);

    try {
      const response = await fetch('/api/extract-text', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Failed to extract text');

      const data = await response.json();
      onTextExtracted(data.text);
      setSuccess(true);
    } catch (err) {
      setError('Error processing PDF. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
  };

  return (
    <div className="w-full max-w-2xl mx-auto py-8">
      <div 
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "relative border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center transition-all cursor-pointer backdrop-blur-md",
          isUploading ? "border-indigo-400 bg-indigo-500/10" : "border-white/10 hover:border-indigo-400/50 bg-white/5 hover:bg-white/10",
          success ? "border-green-400/50 bg-green-500/10" : ""
        )}
      >
        <input 
          type="file" 
          className="hidden" 
          accept=".pdf" 
          ref={fileInputRef}
          onChange={onFileChange}
        />
        
        {isUploading ? (
          <>
            <Loader2 className="w-12 h-12 text-indigo-400 animate-spin mb-4" />
            <p className="text-indigo-200 font-medium font-sans">Analyzing Syllabus PDF...</p>
            <p className="text-indigo-400/70 text-sm italic">Extracting key technical topics</p>
          </>
        ) : success ? (
          <>
            <CheckCircle2 className="w-12 h-12 text-green-400 mb-4 shadow-xl shadow-green-500/10" />
            <p className="text-green-200 font-medium font-sans">Syllabus Analyzed Successfully!</p>
            <p className="text-green-400/50 text-sm mt-1 uppercase font-bold tracking-tighter">Click to change file</p>
          </>
        ) : (
          <>
            <div className="w-20 h-20 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 shadow-xl shadow-indigo-600/10">
              <FileUp className="w-8 h-8 text-indigo-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-100 mb-2 font-sans tracking-tight">Upload Syllabus PDF</h3>
            <p className="text-slate-400 text-center max-w-xs text-sm leading-relaxed">
              Drag and drop your MSBTE technical syllabus PDF here, or click to browse.
            </p>
          </>
        )}

        {error && (
          <div className="mt-6 flex items-center gap-2 text-red-400 text-sm bg-red-500/10 p-4 rounded-xl border border-red-500/20">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
      </div>
    </div>
  );
};
