import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FiChevronLeft,
  FiDownload,
  FiEye,
  FiRotateCw,
  FiMaximize2,
  FiShare2,
  FiZap,
  FiPackage,
  FiGrid,
  FiCheckSquare,
  FiFilter,
  FiSearch,
} from 'react-icons/fi';
import { useDarkMode } from "../../contexts/DarkModeContext";
  
type Model3D = {
  id: string;
  title: string;
  category?: string;
  confidence: number | 'Low';
  image: string;
  modelSize: string;
  vertices: string;
  polygons: string;
  generatedAt: string;
};

const ThreeDGalleryPage : React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDarkMode } = useDarkMode();
  
  const passedItems: any[] = location?.state?.items || [];
  
  const [models] = useState<Model3D[]>(
    passedItems.length > 0
      ? passedItems.map((item, idx) => ({
          id: item.id,
          title: item.title,
          category: item.category,
          confidence: item.confidence || 95 + idx,
          image: item.image,
          modelSize: `${(Math.random() * 10 + 5).toFixed(1)}MB`,
          vertices: `${Math.floor(Math.random() * 50000 + 20000).toLocaleString()}`,
          polygons: `${Math.floor(Math.random() * 30000 + 10000).toLocaleString()}`,
          generatedAt: 'Just now',
        }))
      : [
          {
            id: 'a',
            title: 'Modern Armchair',
            category: 'Chair / Armchair',
            confidence: 98,
            image: 'https://picsum.photos/seed/armchair/800/500',
            modelSize: '8.2MB',
            vertices: '42,350',
            polygons: '28,420',
            generatedAt: 'Just now',
          },
          {
            id: 'b',
            title: 'Oak Coffee Table',
            category: 'Table / Coffee Table',
            confidence: 95,
            image: 'https://picsum.photos/seed/table/800/500',
            modelSize: '6.5MB',
            vertices: '35,120',
            polygons: '22,890',
            generatedAt: '2 mins ago',
          },
          {
            id: 'c',
            title: 'Velvet Sofa',
            category: 'Sofa',
            confidence: 92,
            image: 'https://picsum.photos/seed/sofa/800/500',
            modelSize: '12.1MB',
            vertices: '58,920',
            polygons: '38,450',
            generatedAt: '3 mins ago',
          },
        ]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModel, setSelectedModel] = useState<Model3D | null>(null);

  const filteredModels = models.filter((model) =>
    model.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
              STEP 3 OF 3 - COMPLETE
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1
                className={`text-5xl font-black tracking-tight mb-3 ${
                  isDarkMode
                    ? 'text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-400'
                    : 'text-gray-900'
                }`}
              >
                3D Model Gallery
              </h1>
              <p
                className={`text-base ${
                  isDarkMode ? 'text-emerald-200/60' : 'text-gray-600'
                }`}
              >
                Your AI-generated 3D models are ready to view, download, and share
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
          {/* SIDEBAR */}
          <aside
            className={`col-span-3 rounded-3xl p-8 transition-all duration-300 ${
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
              <FiZap size={16} />
              <span className="font-bold tracking-wider text-sm">
                WORKFLOW
              </span>
            </div>

            <div className="space-y-5">
              {[
                { label: 'Upload PDF', active: true, icon: FiPackage },
                { label: 'Review & Classify', active: true, icon: FiGrid },
                { label: '3D Gallery', active: true, icon: FiZap },
              ].map((step, i) => (
                <div
                  key={i}
                  className="group relative flex gap-4 items-start transition-all duration-300"
                >
                  {i < 2 && (
                    <div
                      className={`absolute left-5 top-12 w-0.5 h-8 ${
                        isDarkMode
                          ? 'bg-gradient-to-b from-emerald-500 to-emerald-700'
                          : 'bg-white/50'
                      }`}
                    />
                  )}

                  <div
                    className={`relative z-10 w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                      isDarkMode
                        ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-xl shadow-emerald-500/40 group-hover:shadow-emerald-500/60 group-hover:scale-105'
                        : 'bg-white/30 backdrop-blur-md shadow-lg group-hover:bg-white/40 group-hover:scale-105'
                    }`}
                  >
                    <FiCheckSquare
                      className={isDarkMode ? 'text-black' : 'text-white'}
                      size={20}
                    />
                  </div>

                  <div className="flex-1">
                    <div
                      className={`font-bold text-base ${
                        isDarkMode ? 'text-emerald-200' : 'text-white'
                      }`}
                    >
                      {step.label}
                    </div>
                    <div
                      className={`text-xs mt-1 ${
                        isDarkMode ? 'text-emerald-400/50' : 'text-white/60'
                      }`}
                    >
                      Completed
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Stats Card */}
            <div
              className={`mt-8 p-5 rounded-2xl ${
                isDarkMode
                  ? 'bg-emerald-500/10 border border-emerald-500/20'
                  : 'bg-white/20 backdrop-blur-md border border-white/30'
              }`}
            >
              <div
                className={`text-xs font-bold mb-2 ${
                  isDarkMode ? 'text-emerald-400' : 'text-white/90'
                }`}
              >
                GALLERY STATS
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div
                    className={`text-2xl font-black ${
                      isDarkMode ? 'text-emerald-300' : 'text-white'
                    }`}
                  >
                    {models.length}
                  </div>
                  <div
                    className={`text-xs ${
                      isDarkMode ? 'text-emerald-400/60' : 'text-white/70'
                    }`}
                  >
                    Models
                  </div>
                </div>
                <div>
                  <div
                    className={`text-2xl font-black ${
                      isDarkMode ? 'text-emerald-300' : 'text-white'
                    }`}
                  >
                    100%
                  </div>
                  <div
                    className={`text-xs ${
                      isDarkMode ? 'text-emerald-400/60' : 'text-white/70'
                    }`}
                  >
                    Success
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-8 space-y-3">
              <button
                className={`w-full px-4 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${
                  isDarkMode
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
                    : 'bg-white/30 text-white border border-white/40 hover:bg-white/40'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FiDownload size={16} />
                  Download All
                </div>
              </button>
              <button
                className={`w-full px-4 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${
                  isDarkMode
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
                    : 'bg-white/30 text-white border border-white/40 hover:bg-white/40'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FiShare2 size={16} />
                  Share Gallery
                </div>
              </button>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <main className="col-span-9">
            {/* ACTION BAR */}
            <div
              className={`flex items-center justify-between mb-8 p-6 rounded-2xl transition-all duration-300 ${
                isDarkMode
                  ? 'bg-slate-900/60 border border-emerald-800/20 backdrop-blur-xl shadow-xl'
                  : 'bg-white border border-gray-200 shadow-lg'
              }`}
            >
              <div className="flex items-center gap-6">
                <div>
                  <div
                    className={`text-sm font-semibold ${
                      isDarkMode ? 'text-emerald-300' : 'text-gray-700'
                    }`}
                  >
                    {filteredModels.length} 3D models generated
                  </div>
                  <div
                    className={`text-xs mt-0.5 ${
                      isDarkMode ? 'text-emerald-500/60' : 'text-gray-500'
                    }`}
                  >
                    Ready to download and use
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                {/* Search */}
                <div className="relative">
                  <FiSearch
                    className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                      isDarkMode ? 'text-emerald-500' : 'text-gray-400'
                    }`}
                    size={18}
                  />
                  <input
                    type="text"
                    placeholder="Search models..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`pl-11 pr-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-300 ${
                      isDarkMode
                        ? 'bg-slate-900/60 border-emerald-700/40 text-emerald-200 placeholder-emerald-600 focus:border-emerald-500/60'
                        : 'bg-white border-gray-300 text-gray-700 placeholder-gray-400 focus:border-gray-400'
                    }`}
                  />
                </div>

                <button
                  className={`px-5 py-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2 transition-all duration-300 ${
                    isDarkMode
                      ? 'border-emerald-700/40 text-emerald-300 hover:bg-emerald-900/40 hover:border-emerald-600/60'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                  }`}
                >
                  <FiFilter size={16} /> Filter
                </button>
              </div>
            </div>

            {/* MODELS GRID */}
            <div className="grid grid-cols-3 gap-6">
              {filteredModels.map((model, index) => (
                <div
                  key={model.id}
                  className={`group rounded-3xl overflow-hidden transition-all duration-500 hover:-translate-y-3 cursor-pointer ${
                    isDarkMode
                      ? 'bg-slate-900/60 border border-emerald-800/30 hover:border-emerald-500/60 shadow-xl shadow-slate-950/50 hover:shadow-2xl hover:shadow-emerald-950/50'
                      : 'bg-white border border-gray-200 shadow-lg hover:shadow-2xl hover:border-gray-300'
                  }`}
                  style={{
                    animationDelay: `${index * 100}ms`,
                  }}
                  onClick={() => setSelectedModel(model)}
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={model.image}
                      alt={model.title}
                      className="h-48 w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />

                    {/* Gradient overlay */}
                    <div
                      className={`absolute inset-0 transition-opacity duration-300 ${
                        isDarkMode
                          ? 'bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent opacity-60 group-hover:opacity-80'
                          : 'bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100'
                      }`}
                    />

                    {/* Quick Actions Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button
                        className={`p-3 rounded-xl backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-110 ${
                          isDarkMode
                            ? 'bg-emerald-500/90 text-black'
                            : 'bg-white/90 text-gray-900'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <FiEye size={20} />
                      </button>
                      <button
                        className={`p-3 rounded-xl backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-110 ${
                          isDarkMode
                            ? 'bg-emerald-500/90 text-black'
                            : 'bg-white/90 text-gray-900'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <FiDownload size={20} />
                      </button>
                      <button
                        className={`p-3 rounded-xl backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-110 ${
                          isDarkMode
                            ? 'bg-emerald-500/90 text-black'
                            : 'bg-white/90 text-gray-900'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <FiRotateCw size={20} />
                      </button>
                    </div>

                    {/* Success Badge */}
                    <div
                      className={`absolute top-4 left-4 px-4 py-2 rounded-xl text-xs font-black backdrop-blur-md shadow-lg ${
                        isDarkMode
                          ? 'bg-emerald-500/90 text-black border border-emerald-400/50'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      ✓ GENERATED
                    </div>
                  </div>

                  <div className="p-6">
                    <div
                      className={`font-black text-xl mb-2 ${
                        isDarkMode ? 'text-emerald-200' : 'text-gray-900'
                      }`}
                    >
                      {model.title}
                    </div>

                    <div
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold mb-4 ${
                        isDarkMode
                          ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      <FiPackage size={14} />
                      {model.category || 'Unidentified'}
                    </div>

                    {/* Model Info */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div>
                        <div
                          className={`text-xs font-semibold mb-1 ${
                            isDarkMode
                              ? 'text-emerald-400/60'
                              : 'text-gray-500'
                          }`}
                        >
                          Size
                        </div>
                        <div
                          className={`text-sm font-bold ${
                            isDarkMode ? 'text-emerald-300' : 'text-gray-900'
                          }`}
                        >
                          {model.modelSize}
                        </div>
                      </div>
                      <div>
                        <div
                          className={`text-xs font-semibold mb-1 ${
                            isDarkMode
                              ? 'text-emerald-400/60'
                              : 'text-gray-500'
                          }`}
                        >
                          Vertices
                        </div>
                        <div
                          className={`text-sm font-bold ${
                            isDarkMode ? 'text-emerald-300' : 'text-gray-900'
                          }`}
                        >
                          {model.vertices}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`text-xs ${
                        isDarkMode ? 'text-emerald-500/60' : 'text-gray-500'
                      }`}
                    >
                      Generated {model.generatedAt}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* BACK BUTTON */}
            <div className="mt-12 flex items-center justify-between">
              <button
                onClick={() => navigate('/2d-3d-uploader')}
                className={`group flex items-center gap-3 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  isDarkMode
                    ? 'text-emerald-400 hover:bg-emerald-950/50 border border-emerald-800/30 hover:border-emerald-700/50'
                    : 'text-gray-600 hover:bg-gray-100 border border-gray-300 hover:border-gray-400'
                }`}
              >
                <FiChevronLeft
                  size={18}
                  className="transition-transform duration-300 group-hover:-translate-x-1"
                />
                Start New Project
              </button>

              <button
                className={`group relative px-8 py-3 rounded-xl font-bold shadow-2xl transition-all duration-300 overflow-hidden hover:scale-105 ${
                  isDarkMode
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-black hover:from-emerald-400 hover:to-emerald-500'
                    : 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white hover:from-emerald-700 hover:to-emerald-800'
                }`}
              >
                <span className="relative z-10 flex items-center gap-2">
                  <FiDownload size={18} />
                  Export All Models
                </span>
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </button>
            </div>
          </main>
        </div>
      </div>

      {/* Modal for selected model (placeholder) */}
      {selectedModel && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-8"
          onClick={() => setSelectedModel(null)}
        >
          <div
            className={`rounded-3xl p-8 max-w-4xl w-full transition-all duration-300 ${
              isDarkMode
                ? 'bg-slate-900 border border-emerald-800/30'
                : 'bg-white border border-gray-200'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2
                className={`text-2xl font-black ${
                  isDarkMode ? 'text-emerald-200' : 'text-gray-900'
                }`}
              >
                {selectedModel.title}
              </h2>
              <button
                onClick={() => setSelectedModel(null)}
                className={`p-2 rounded-xl transition-colors ${
                  isDarkMode
                    ? 'hover:bg-emerald-500/20 text-emerald-400'
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                ✕
              </button>
            </div>
            <div
              className={`aspect-video rounded-2xl mb-6 flex items-center justify-center ${
                isDarkMode ? 'bg-slate-800' : 'bg-gray-100'
              }`}
            >
              <FiMaximize2
                className={isDarkMode ? 'text-emerald-500' : 'text-gray-400'}
                size={64}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div
                className={`p-4 rounded-xl ${
                  isDarkMode
                    ? 'bg-emerald-500/10 border border-emerald-500/20'
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div
                  className={`text-xs font-semibold mb-1 ${
                    isDarkMode ? 'text-emerald-400/60' : 'text-gray-500'
                  }`}
                >
                  Vertices
                </div>
                <div
                  className={`text-xl font-black ${
                    isDarkMode ? 'text-emerald-300' : 'text-gray-900'
                  }`}
                >
                  {selectedModel.vertices}
                </div>
              </div>
              <div
                className={`p-4 rounded-xl ${
                  isDarkMode
                    ? 'bg-emerald-500/10 border border-emerald-500/20'
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div
                  className={`text-xs font-semibold mb-1 ${
                    isDarkMode ? 'text-emerald-400/60' : 'text-gray-500'
                  }`}
                >
                  Polygons
                </div>
                <div
                  className={`text-xl font-black ${
                    isDarkMode ? 'text-emerald-300' : 'text-gray-900'
                  }`}
                >
                  {selectedModel.polygons}
                </div>
              </div>
              <div
                className={`p-4 rounded-xl ${
                  isDarkMode
                    ? 'bg-emerald-500/10 border border-emerald-500/20'
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div
                  className={`text-xs font-semibold mb-1 ${
                    isDarkMode ? 'text-emerald-400/60' : 'text-gray-500'
                  }`}
                >
                  File Size
                </div>
                <div
                  className={`text-xl font-black ${
                    isDarkMode ? 'text-emerald-300' : 'text-gray-900'
                  }`}
                >
                  {selectedModel.modelSize}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThreeDGalleryPage ;