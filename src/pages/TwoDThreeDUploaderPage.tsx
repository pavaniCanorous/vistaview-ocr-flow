  import React, { useRef, useState, useEffect } from 'react';
  import { useNavigate } from 'react-router-dom';
  import { FiUpload, FiInfo, FiSun, FiMoon, FiCheck } from 'react-icons/fi';
  import PDFProcessingLoader from '../components/PDFProcessingLoader';

  type Step = { id: number; title: string; hint?: string; completed: boolean };

  const TwoDThreeDUploaderPage: React.FC = () => {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [fileName, setFileName] = useState<string | null>(null);
    const [screen, setScreen] = useState<'upload'|'loading'|'preview'|'gallery'>('upload');
    const [extractedItems, setExtractedItems] = useState<Array<{ id: string; title: string; sizeMB: number; image: string; uploading?: boolean; progress?: number }>>([]);
    const [steps, setSteps] = useState<Step[]>([
      { id: 1, title: 'Upload PDF', hint: 'Import your catalog file', completed: false },
      { id: 2, title: 'Review & Classify', hint: 'Verify items and categories', completed: false },
      { id: 3, title: '3D Gallery', hint: 'View generated models', completed: false },
    ]);
    const [progress, setProgress] = useState(0);
    const [processingText, setProcessingText] = useState('Preparing upload...');
    const [isDark, setIsDark] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
      return () => {};
    }, []);

    const startProcessingSimulation = (name: string) => {
      setFileName(name);
      setScreen('loading');
      setProgress(0);
      setProcessingText('Extracting images from page 1 of 4...');

      const interval = setInterval(() => {
        setProgress((p) => {
          const next = Math.min(100, p + Math.floor(Math.random() * 12) + 6);
          // update processing text roughly by quartiles
          if (next < 25) setProcessingText('Extracting images from page 1 of 4...');
          else if (next < 50) setProcessingText('Extracting images from page 2 of 4...');
          else if (next < 75) setProcessingText('Cleaning and enhancing images...');
          else if (next < 100) setProcessingText('Generating 3D previews...');

          // mark steps completed at thresholds
          setSteps((s) => s.map((st) => ({
            ...st,
            completed: st.id === 1 ? next >= 10 : st.id === 2 ? next >= 60 : st.id === 3 ? next >= 95 : st.completed,
          })));

          if (next >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              // generate mock extracted items and navigate to Review & Classify page
              const items = new Array(5).fill(0).map((_, i) => ({
                id: `${Date.now()}-${i}`,
                title: i === 0 ? 'Velvet Sofa' : `Modern Armchair ${i}`,
                sizeMB: i === 0 ? 24 : 12,
                // use picsum placeholder images
                image: `https://picsum.photos/seed/${Math.abs((Date.now() + i) % 1000)}/600/400`,
                uploading: i === 0, // first item still uploading
                progress: i === 0 ? 45 : 100,
              }));
            
              // navigate to review & classify page and pass items
              navigate('/2d-3d-uploader/review-classify', { state: { items } });
            }, 600);
          }

          return next;
        });
      }, 450);
    };

    const handleFile = (file?: File) => {
      if (!file) return;
      startProcessingSimulation(file.name);
    };

    const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const f = e.dataTransfer.files?.[0];
      if (f) handleFile(f);
    };

    const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) handleFile(f);
    };

    if (screen === 'loading') {
      return (
        <div className={isDark ? 'dark' : ''}>
          <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 transition-colors">
            <div className="max-w-6xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <div className="grid grid-cols-3">
                <div className="col-span-1 bg-emerald-800 p-12 text-white">
                  <h2 className="text-2xl font-bold mb-6">Furniture Catalog Pipeline</h2>
                  <div className="mt-6">
                    {steps.map((st, idx) => (
                      <div key={st.id} className="flex items-start gap-4 relative">
                        <div className="flex flex-col items-center">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform ${st.completed ? 'bg-amber-500 scale-110' : 'bg-transparent border border-white/20'}`}>
                            {st.completed ? <FiCheck className="text-white" /> : <span className="text-white/90">{st.id}</span>}
                          </div>
                          {idx < steps.length - 1 && (
                            <div className={`w-px h-12 mt-2 transition-all ${steps[idx + 1].completed ? 'bg-amber-300/70' : 'bg-white/20'}`} />
                          )}
                        </div>
                        <div className="mt-1">
                          <h4 className="font-semibold">{st.title}</h4>
                          <p className="text-xs opacity-80">{st.hint}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="col-span-2 p-12">
                  <div className="border-2 border-dashed rounded-lg h-56 flex items-center justify-center cursor-default bg-white dark:bg-gray-700">
                    <div className="text-center">
                      <div className="w-16 h-16 rounded-full bg-white shadow flex items-center justify-center mx-auto mb-4">
                        <FiUpload className="w-6 h-6 text-emerald-700" />
                      </div>
                      <p className="text-lg font-semibold">Processing {fileName}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-300 mt-2">{processingText}</p>
                    </div>
                  </div>

                  <div className="mt-6 bg-white dark:bg-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm text-gray-600 dark:text-gray-300">{processingText}</p>
                      <p className="text-sm font-medium text-emerald-700">{progress}%</p>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-600 rounded-full h-3 overflow-hidden">
                      <div className="h-3 bg-emerald-600 transition-all" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (screen === 'preview') {
      return (
        <div className={isDark ? 'dark' : ''}>
          <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 transition-colors">
            <div className="max-w-6xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <div className="grid grid-cols-3">
                <div className="col-span-1 bg-emerald-800 p-12 text-white">
                  <h2 className="text-2xl font-bold mb-6">Furniture Catalog Pipeline</h2>
                  <ol className="space-y-6">
                    {steps.map((s) => (
                      <li key={s.id} className={`flex items-center gap-3 ${s.completed ? 'opacity-100' : 'opacity-70'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${s.completed ? 'bg-amber-500' : 'bg-transparent border border-white/20'}`}>
                          {s.completed ? <FiCheck className="text-white text-sm" /> : s.id}
                        </div>
                        <div>
                          <div className="font-semibold">{s.title}</div>
                          <div className="text-xs opacity-80">{s.hint}</div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="col-span-2 p-12">
                  <h3 className="text-xl font-semibold mb-4">Processing complete</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">File: {fileName}</p>
                  <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-6">
                    <p className="text-gray-700 dark:text-gray-200">Preview placeholder — extracted items and generated 3D models will appear here.</p>
                  </div>
                  <div className="mt-6 flex gap-3">
                    <button onClick={() => { setScreen('upload'); setSteps(steps.map(s => ({ ...s, completed: false }))); setFileName(null); }} className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-600">Back</button>
                    <button className="px-4 py-2 rounded-lg bg-emerald-700 text-white">Edit project details</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (screen === 'gallery') {
      return (
        <div className={isDark ? 'dark' : ''}>
          <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 transition-colors">
            <div className="max-w-6xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <div className="grid grid-cols-3">
                <div className="col-span-1 bg-emerald-800 p-12 text-white">
                  <h2 className="text-2xl font-bold mb-6">3D Gallery</h2>
                  <p className="text-sm opacity-90">Your 3D models have been successfully generated.</p>
                  <div className="mt-8 space-y-6">
                    {steps.map((s) => (
                      <div key={s.id} className={`flex items-center gap-3 ${s.id < 3 ? 'opacity-100' : 'opacity-60'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${s.id < 3 ? 'bg-amber-500' : 'bg-transparent border border-white/20'}`}>
                          <FiCheck className="text-white text-sm" />
                        </div>
                        <div>
                          <div className="font-semibold">{s.title}</div>
                          <div className="text-xs opacity-80">{s.hint}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="col-span-2 p-12">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-xl font-semibold">3D Gallery</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">4 models in this gallery - 1 uploading</p>
                    </div>
                    <div>
                      <button onClick={() => { setScreen('upload'); setExtractedItems([]); setSteps(steps.map(s => ({ ...s, completed: false }))); setFileName(null); }} className="px-4 py-2 rounded-lg bg-emerald-700 text-white">Start New Catalog</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-6">
                    {extractedItems.map((it) => (
                      <div key={it.id} className="bg-white dark:bg-gray-700 rounded-lg shadow-sm overflow-hidden">
                        <div className="relative">
                          <img src={it.image} alt={it.title} className="w-full h-40 object-cover" />
                          {it.uploading && (
                            <div className="absolute top-3 right-3 bg-white/90 dark:bg-gray-800/80 rounded-full px-3 py-1 text-sm flex items-center gap-2">
                              <span className="text-xs">Uploading</span>
                              <span className="font-semibold text-emerald-700">{it.progress}%</span>
                            </div>
                          )}
                        </div>
                        <div className="p-4">
                          <div className="font-semibold">{it.title}</div>
                          <div className="text-xs text-gray-500 mt-1">{it.sizeMB}MB</div>
                          <div className="mt-3">
                            <button className="w-full border border-gray-200 dark:border-gray-600 rounded-md py-2 text-sm">Preview</button>
                          </div>
                          {it.uploading && (
                            <div className="mt-3">
                              <div className="w-full bg-gray-100 dark:bg-gray-600 rounded-full h-2 overflow-hidden">
                                <div className="h-2 bg-emerald-600" style={{ width: `${it.progress}%` }} />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={isDark ? 'dark' : ''}>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 transition-colors">
          <div className="max-w-6xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden relative">
            <div className="absolute top-4 right-4 flex items-center gap-3">
              <button onClick={() => setIsDark((d) => !d)} className="p-2 rounded-md bg-white/70 dark:bg-gray-700/60">
                {isDark ? <FiSun /> : <FiMoon />}
              </button>
            </div>

            <div className="grid grid-cols-3">
              <div className="col-span-1 bg-emerald-800 p-12 text-white">
                <h2 className="text-2xl font-bold mb-6">Furniture Catalog Pipeline</h2>
                <p className="text-sm opacity-90">Upload a PDF catalog, classify furniture, and generate 3D models</p>
                <div className="mt-12 space-y-6">
                  {steps.map((st, idx) => (
                    <div key={st.id} className="flex items-start gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform ${st.completed ? 'bg-amber-500 scale-110' : 'bg-transparent border border-white/20'}`}>
                          {st.completed ? <FiCheck className="text-white" /> : <span className="text-white/90">{st.id}</span>}
                        </div>
                        {idx < steps.length - 1 && <div className="w-px h-12 mt-2 bg-white/20" />}
                      </div>
                      <div>
                        <h4 className="font-semibold">{st.title}</h4>
                        <p className="text-xs opacity-80">{st.hint}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-span-2 p-12">
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-lg h-72 flex items-center justify-center cursor-pointer transition ${isDragging ? 'bg-green-50' : 'bg-white dark:bg-gray-700'}`}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-white shadow flex items-center justify-center mx-auto mb-4">
                      <FiUpload className="w-6 h-6 text-emerald-700" />
                    </div>
                    <p className="text-lg font-semibold">Drag and drop your PDF catalog here</p>
                    <p className="text-sm text-gray-500 dark:text-gray-300 mt-2">or <span className="text-emerald-700 underline">click to browse files</span></p>
                    <input ref={fileInputRef} type="file" accept=".pdf" onChange={onSelect} className="hidden" />
                  </div>
                </div>

                <div className="mt-6 bg-white dark:bg-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-gray-600 dark:text-gray-300">Ready to upload</p>
                    <p className="text-sm font-medium text-emerald-700">0%</p>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-600 rounded-full h-3 overflow-hidden">
                    <div className="h-3 bg-emerald-600" style={{ width: `0%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  export default TwoDThreeDUploaderPage;
