import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FiCheck,
  FiZap,
  FiPackage,
  FiGrid,
  FiCpu,
  FiLayers,
} from 'react-icons/fi';
import { useDarkMode } from '../../contexts/DarkModeContext';

type GenerationStep = {
  id: number;
  title: string;
  description: string;
  icon: React.ElementType;
  completed: boolean;
  active: boolean;
};

type Item = {
  id: string;
  title: string;
  category?: string;
  status: 'waiting' | 'processing' | 'completed';
  progress: number;
};

const GeneratingModelsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDarkMode } = useDarkMode();
  const passedItems: any[] = location?.state?.selectedItems || [];

  const [progress, setProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [processingItems, setProcessingItems] = useState<Item[]>(
    passedItems.map((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      status: 'waiting',
      progress: 0,
    }))
  );

  const [generationSteps, setGenerationSteps] = useState<GenerationStep[]>([
    {
      id: 1,
      title: 'Initializing AI Pipeline',
      description: 'Setting up neural networks and 3D generators',
      icon: FiCpu,
      completed: false,
      active: true,
    },
    {
      id: 2,
      title: 'Analyzing Images',
      description: 'Extracting features and dimensions',
      icon: FiGrid,
      completed: false,
      active: false,
    },
    {
      id: 3,
      title: 'Generating Geometry',
      description: 'Creating 3D meshes and textures',
      icon: FiLayers,
      completed: false,
      active: false,
    },
    {
      id: 4,
      title: 'Finalizing Models',
      description: 'Optimizing and rendering previews',
      icon: FiZap,
      completed: false,
      active: false,
    },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(100, prev + Math.floor(Math.random() * 8) + 4);

        // Update phases based on progress
        if (next >= 25 && currentPhase === 0) {
          setCurrentPhase(1);
          setGenerationSteps((steps) =>
            steps.map((step) =>
              step.id === 1
                ? { ...step, completed: true, active: false }
                : step.id === 2
                ? { ...step, active: true }
                : step
            )
          );
        } else if (next >= 50 && currentPhase === 1) {
          setCurrentPhase(2);
          setGenerationSteps((steps) =>
            steps.map((step) =>
              step.id === 2
                ? { ...step, completed: true, active: false }
                : step.id === 3
                ? { ...step, active: true }
                : step
            )
          );
        } else if (next >= 75 && currentPhase === 2) {
          setCurrentPhase(3);
          setGenerationSteps((steps) =>
            steps.map((step) =>
              step.id === 3
                ? { ...step, completed: true, active: false }
                : step.id === 4
                ? { ...step, active: true }
                : step
            )
          );
        }

        // Update item statuses
        setProcessingItems((items) =>
          items.map((item, idx) => {
            const itemProgress = Math.max(
              0,
              Math.min(100, next - idx * 15)
            );
            return {
              ...item,
              progress: itemProgress,
              status:
                itemProgress >= 100
                  ? 'completed'
                  : itemProgress > 0
                  ? 'processing'
                  : 'waiting',
            };
          })
        );

        if (next >= 100) {
          clearInterval(interval);
          setGenerationSteps((steps) =>
            steps.map((step) => ({ ...step, completed: true, active: false }))
          );
          setTimeout(() => {
            navigate('/2d-3d-uploader/3d-gallery', {
              state: { items: passedItems },
            });
          }, 1500);
        }

        return next;
      });
    }, 300);

    return () => clearInterval(interval);
  }, [currentPhase, navigate, passedItems]);

  return (
    <div
      className={`min-h-screen transition-all duration-500 ${
        isDarkMode
          ? 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950 via-slate-900 to-slate-950'
          : 'bg-gradient-to-br from-gray-50 via-emerald-50/30 to-gray-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-8 py-10">
        {/* HEADER */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-3">
            <div
              className={`px-3 py-1 rounded-lg text-xs font-bold tracking-wide ${
                isDarkMode
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
              }`}
            >
              PROCESSING
            </div>
          </div>
          <h1
            className={`text-5xl font-black tracking-tight mb-3 ${
              isDarkMode
                ? 'text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-400'
                : 'text-gray-900'
            }`}
          >
            Generating 3D Models
          </h1>
          <p
            className={`text-base ${
              isDarkMode ? 'text-emerald-200/60' : 'text-gray-600'
            }`}
          >
            AI is transforming your items into interactive 3D models
          </p>
        </div>

        <div className="grid grid-cols-12 gap-8">
          {/* PROGRESS SIDEBAR */}
          <aside
            className={`col-span-4 rounded-3xl p-8 transition-all duration-300 ${
              isDarkMode
                ? 'bg-gradient-to-br from-emerald-950/80 via-slate-900/90 to-emerald-950/80 border border-emerald-800/30 shadow-2xl backdrop-blur-sm'
                : 'bg-gradient-to-br from-emerald-600 via-emerald-600 to-emerald-700 shadow-2xl'
            }`}
          >
            <div
              className={`mb-8 flex items-center gap-2 ${
                isDarkMode ? 'text-emerald-400' : 'text-white/90'
              }`}
            >
              <FiZap size={16} className="animate-pulse" />
              <span className="font-bold tracking-wider text-sm">
                AI PIPELINE
              </span>
            </div>

            {/* Overall Progress */}
            <div
              className={`mb-8 p-6 rounded-2xl ${
                isDarkMode
                  ? 'bg-emerald-500/10 border border-emerald-500/20'
                  : 'bg-white/20 backdrop-blur-md border border-white/30'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span
                  className={`text-sm font-bold ${
                    isDarkMode ? 'text-emerald-300' : 'text-white'
                  }`}
                >
                  Overall Progress
                </span>
                <span
                  className={`text-2xl font-black ${
                    isDarkMode ? 'text-emerald-400' : 'text-white'
                  }`}
                >
                  {progress}%
                </span>
              </div>
              <div
                className={`w-full rounded-full h-3 overflow-hidden ${
                  isDarkMode ? 'bg-emerald-950/50' : 'bg-white/20'
                }`}
              >
                <div
                  className={`h-3 transition-all duration-500 ${
                    isDarkMode
                      ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                      : 'bg-white'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Generation Steps */}
            <div className="space-y-4">
              {generationSteps.map((step, idx) => (
                <div
                  key={step.id}
                  className={`relative flex gap-4 items-start transition-all duration-500 ${
                    step.completed || step.active ? 'opacity-100' : 'opacity-40'
                  }`}
                >
                  {/* Connecting line */}
                  {idx < generationSteps.length - 1 && (
                    <div
                      className={`absolute left-5 top-12 w-0.5 h-12 transition-all duration-500 ${
                        isDarkMode
                          ? step.completed
                            ? 'bg-gradient-to-b from-emerald-500 to-emerald-700'
                            : 'bg-emerald-800/30'
                          : step.completed
                          ? 'bg-white/50'
                          : 'bg-white/20'
                      }`}
                    />
                  )}

                  <div
                    className={`relative z-10 w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                      step.completed
                        ? isDarkMode
                          ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-xl shadow-emerald-500/40'
                          : 'bg-white/30 backdrop-blur-md shadow-lg'
                        : step.active
                        ? isDarkMode
                          ? 'bg-emerald-500/20 border-2 border-emerald-500 animate-pulse'
                          : 'bg-white/20 border-2 border-white animate-pulse'
                        : isDarkMode
                        ? 'bg-emerald-950/50 border-2 border-emerald-800/40'
                        : 'border-2 border-white/30'
                    }`}
                  >
                    {step.completed ? (
                      <FiCheck
                        className={isDarkMode ? 'text-black' : 'text-white'}
                        size={20}
                      />
                    ) : (
                      <step.icon
                        className={
                          step.active
                            ? isDarkMode
                              ? 'text-emerald-400'
                              : 'text-white'
                            : isDarkMode
                            ? 'text-emerald-700'
                            : 'text-white/50'
                        }
                        size={18}
                      />
                    )}
                  </div>

                  <div className="flex-1">
                    <div
                      className={`font-bold text-base ${
                        isDarkMode ? 'text-emerald-200' : 'text-white'
                      }`}
                    >
                      {step.title}
                    </div>
                    <div
                      className={`text-xs mt-1 ${
                        isDarkMode ? 'text-emerald-400/50' : 'text-white/60'
                      }`}
                    >
                      {step.description}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div
              className={`mt-8 p-5 rounded-2xl ${
                isDarkMode
                  ? 'bg-emerald-500/10 border border-emerald-500/20'
                  : 'bg-white/20 backdrop-blur-md border border-white/30'
              }`}
            >
              <div
                className={`text-xs font-bold mb-3 ${
                  isDarkMode ? 'text-emerald-400' : 'text-white/90'
                }`}
              >
                GENERATION STATS
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div
                    className={`text-2xl font-black ${
                      isDarkMode ? 'text-emerald-300' : 'text-white'
                    }`}
                  >
                    {processingItems.filter((i) => i.status === 'completed').length}
                  </div>
                  <div
                    className={`text-xs ${
                      isDarkMode ? 'text-emerald-400/60' : 'text-white/70'
                    }`}
                  >
                    Completed
                  </div>
                </div>
                <div>
                  <div
                    className={`text-2xl font-black ${
                      isDarkMode ? 'text-emerald-300' : 'text-white'
                    }`}
                  >
                    {processingItems.length}
                  </div>
                  <div
                    className={`text-xs ${
                      isDarkMode ? 'text-emerald-400/60' : 'text-white/70'
                    }`}
                  >
                    Total Items
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* MAIN PROCESSING AREA */}
          <main className="col-span-8">
            {/* Animated Processing Visual */}
            <div
              className={`rounded-3xl p-12 mb-8 transition-all duration-300 relative overflow-hidden ${
                isDarkMode
                  ? 'bg-slate-900/60 border border-emerald-800/20 backdrop-blur-xl shadow-xl'
                  : 'bg-white border border-gray-200 shadow-lg'
              }`}
            >
              {/* Animated background */}
              <div className="absolute inset-0 overflow-hidden">
                <div
                  className={`absolute w-96 h-96 rounded-full blur-3xl animate-pulse ${
                    isDarkMode
                      ? 'bg-emerald-500/10'
                      : 'bg-emerald-500/5'
                  }`}
                  style={{
                    top: '20%',
                    left: '30%',
                    animation: 'pulse 4s ease-in-out infinite',
                  }}
                />
                <div
                  className={`absolute w-96 h-96 rounded-full blur-3xl animate-pulse ${
                    isDarkMode
                      ? 'bg-teal-500/10'
                      : 'bg-teal-500/5'
                  }`}
                  style={{
                    top: '40%',
                    right: '20%',
                    animation: 'pulse 3s ease-in-out infinite 1s',
                  }}
                />
              </div>

              <div className="relative z-10 text-center">
                <div
                  className={`inline-flex items-center justify-center w-24 h-24 rounded-3xl mb-6 ${
                    isDarkMode
                      ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-2xl shadow-emerald-500/40'
                      : 'bg-gradient-to-br from-emerald-600 to-emerald-700 shadow-2xl'
                  }`}
                >
                  <FiZap className="text-white animate-pulse" size={48} />
                </div>

                <h2
                  className={`text-3xl font-black mb-3 ${
                    isDarkMode ? 'text-emerald-200' : 'text-gray-900'
                  }`}
                >
                  {generationSteps[currentPhase]?.title || 'Processing...'}
                </h2>
                <p
                  className={`text-base ${
                    isDarkMode ? 'text-emerald-400/60' : 'text-gray-600'
                  }`}
                >
                  {generationSteps[currentPhase]?.description ||
                    'Please wait while we process your items'}
                </p>

                {/* Spinning loader */}
                <div className="mt-8 flex justify-center">
                  <div className="relative w-16 h-16">
                    <div
                      className={`absolute inset-0 rounded-full border-4 ${
                        isDarkMode
                          ? 'border-emerald-500/20'
                          : 'border-emerald-200'
                      }`}
                    />
                    <div
                      className={`absolute inset-0 rounded-full border-4 border-transparent ${
                        isDarkMode
                          ? 'border-t-emerald-500'
                          : 'border-t-emerald-600'
                      } animate-spin`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Items Processing List */}
            <div
              className={`rounded-3xl p-8 transition-all duration-300 ${
                isDarkMode
                  ? 'bg-slate-900/60 border border-emerald-800/20 backdrop-blur-xl shadow-xl'
                  : 'bg-white border border-gray-200 shadow-lg'
              }`}
            >
              <h3
                className={`text-xl font-black mb-6 ${
                  isDarkMode ? 'text-emerald-200' : 'text-gray-900'
                }`}
              >
                Items in Queue
              </h3>

              <div className="space-y-4">
                {processingItems.map((item) => (
                  <div
                    key={item.id}
                    className={`p-5 rounded-2xl transition-all duration-300 ${
                      isDarkMode
                        ? 'bg-emerald-500/5 border border-emerald-500/10'
                        : 'bg-gray-50 border border-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            item.status === 'completed'
                              ? isDarkMode
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-emerald-100 text-emerald-700'
                              : item.status === 'processing'
                              ? isDarkMode
                                ? 'bg-emerald-500/10 text-emerald-500 animate-pulse'
                                : 'bg-emerald-50 text-emerald-600 animate-pulse'
                              : isDarkMode
                              ? 'bg-emerald-950/50 text-emerald-700'
                              : 'bg-gray-200 text-gray-400'
                          }`}
                        >
                          {item.status === 'completed' ? (
                            <FiCheck size={20} />
                          ) : (
                            <FiPackage size={20} />
                          )}
                        </div>

                        <div>
                          <div
                            className={`font-bold ${
                              isDarkMode ? 'text-emerald-200' : 'text-gray-900'
                            }`}
                          >
                            {item.title}
                          </div>
                          <div
                            className={`text-xs ${
                              isDarkMode
                                ? 'text-emerald-400/60'
                                : 'text-gray-500'
                            }`}
                          >
                            {item.category || 'Unidentified'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div
                          className={`text-sm font-bold ${
                            isDarkMode ? 'text-emerald-400' : 'text-emerald-600'
                          }`}
                        >
                          {item.progress}%
                        </div>
                        <div
                          className={`px-3 py-1 rounded-lg text-xs font-bold ${
                            item.status === 'completed'
                              ? isDarkMode
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-emerald-100 text-emerald-700'
                              : item.status === 'processing'
                              ? isDarkMode
                                ? 'bg-emerald-500/10 text-emerald-500'
                                : 'bg-emerald-50 text-emerald-600'
                              : isDarkMode
                              ? 'bg-emerald-950/50 text-emerald-700'
                              : 'bg-gray-200 text-gray-500'
                          }`}
                        >
                          {item.status === 'completed'
                            ? 'DONE'
                            : item.status === 'processing'
                            ? 'PROCESSING'
                            : 'WAITING'}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`w-full rounded-full h-2 overflow-hidden ${
                        isDarkMode ? 'bg-emerald-950/50' : 'bg-gray-200'
                      }`}
                    >
                      <div
                        className={`h-2 transition-all duration-500 ${
                          isDarkMode
                            ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                            : 'bg-emerald-600'
                        }`}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default GeneratingModelsPage;