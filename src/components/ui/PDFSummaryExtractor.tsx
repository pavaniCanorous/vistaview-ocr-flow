import React, { useEffect, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Use the worker from node_modules
pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

interface PDFSummaryExtractorProps {
  pdfFile: File;
  onProcessingComplete?: () => void;
}

interface ExtractedData {
  text: string;
  pageCount: number;
  metadata: any;
  images: string[];
}

const PDFSummaryExtractor: React.FC<PDFSummaryExtractorProps> = ({ pdfFile, onProcessingComplete }) => {
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const extractPDFData = async () => {
      try {
        setLoading(true);
        
        // Convert file to array buffer
        const arrayBuffer = await pdfFile.arrayBuffer();
        
        // Load PDF document
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        setTotalPages(pdf.numPages);
        
        // Get metadata
        const metadata = await pdf.getMetadata();
        
        let fullText = '';
        const images: string[] = [];
        
        // Extract text and render pages
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          setCurrentPage(pageNum);
          
          const page = await pdf.getPage(pageNum);
          
          // Extract text content
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item: any) => item.str)
            .join(' ');
          fullText += pageText + '\n\n';
          
          // Render page to canvas for preview (first 3 pages only)
          if (pageNum <= 3) {
            const viewport = page.getViewport({ scale: 1.5 });
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            
            if (context) {
              canvas.height = viewport.height;
              canvas.width = viewport.width;
              
              await page.render({
                canvasContext: context,
                viewport: viewport,
              }).promise;
              
              images.push(canvas.toDataURL());
            }
          }
        }
        
        setExtractedData({
          text: fullText,
          pageCount: pdf.numPages,
          metadata: metadata.info,
          images: images,
        });
        
        setLoading(false);
        onProcessingComplete?.();
        
      } catch (err) {
        console.error('PDF extraction error:', err);
        setError('Failed to extract PDF data. Please wait for backend processing to complete.');
        setLoading(false);
        onProcessingComplete?.();
      }
    };
    
    extractPDFData();
  }, [pdfFile, onProcessingComplete]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-8">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Extracting PDF Data</h2>
            <p className="text-gray-600 text-center mb-4">
              Processing page {currentPage} of {totalPages || '...'}
            </p>
            {totalPages > 0 && (
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(currentPage / totalPages) * 100}%` }}
                ></div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md">
          <div className="text-yellow-600 text-xl mb-4">{error}</div>
          <div className="text-gray-600 text-sm">
            The system is processing your PDF in the background. This page will automatically update when complete.
          </div>
        </div>
      </div>
    );
  }

  if (!extractedData) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">PDF Summary</h1>
            <p className="text-gray-600">
              Extracted from {pdfFile.name} • {extractedData.pageCount} pages
            </p>
          </div>

          {/* Processing Status */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-3"></div>
              <span className="text-blue-800 font-medium">
                Backend processing in progress... You can preview the extracted content below.
              </span>
            </div>
          </div>

          {/* Page Previews */}
          {extractedData.images.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Page Previews</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {extractedData.images.map((img, idx) => (
                  <div key={idx} className="border rounded-lg overflow-hidden shadow-sm">
                    <img src={img} alt={`Page ${idx + 1}`} className="w-full h-auto" />
                    <div className="bg-gray-100 px-3 py-2 text-sm text-gray-600">
                      Page {idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Extracted Text */}
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Extracted Text Content</h2>
            <div className="bg-gray-50 border rounded-lg p-6 max-h-96 overflow-y-auto">
              <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono">
                {extractedData.text.substring(0, 2000)}
                {extractedData.text.length > 2000 && '\n\n... (truncated for preview)'}
              </pre>
            </div>
          </div>

          {/* Metadata */}
          {extractedData.metadata && Object.keys(extractedData.metadata).length > 0 && (
            <div className="mt-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Document Metadata</h2>
              <div className="bg-gray-50 border rounded-lg p-4">
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  {Object.entries(extractedData.metadata).map(([key, value]) => (
                    <div key={key}>
                      <dt className="font-medium text-gray-600">{key}:</dt>
                      <dd className="text-gray-800">{String(value)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PDFSummaryExtractor;