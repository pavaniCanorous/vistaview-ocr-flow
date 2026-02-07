// import React, { useState } from 'react';
// import { useLocation } from 'react-router-dom';
// import {
//   FiSun,
//   FiMoon,
//   FiChevronLeft,
//   FiFilter,
//   FiCheckSquare,
//   FiGrid,
//   FiPackage,
//   FiZap,
// } from 'react-icons/fi';
// import { useDarkMode } from '../../../contexts/DarkModeContext';

// type Item = {
//   id: string;
//   title: string;
//   confidence: number | 'Low';
//   page: number;
//   category?: string;
//   image: string;
// };

// const mockItems: Item[] = [
//   {
//     id: 'a',
//     title: 'Modern Armchair',
//     confidence: 98,
//     page: 2,
//     category: 'Chair / Armchair',
//     image: 'https://picsum.photos/seed/armchair/800/500',
//   },
//   {
//     id: 'b',
//     title: 'Oak Coffee Table',
//     confidence: 95,
//     page: 2,
//     category: 'Table / Coffee Table',
//     image: 'https://picsum.photos/seed/table/800/500',
//   },
//   {
//     id: 'c',
//     title: 'Velvet Sofa',
//     confidence: 92,
//     page: 3,
//     category: 'Sofa',
//     image: 'https://picsum.photos/seed/sofa/800/500',
//   },
//   {
//     id: 'd',
//     title: 'Unidentified Object',
//     confidence: 'Low',
//     page: 4,
//     category: '',
//     image: 'https://picsum.photos/seed/unknown/800/500',
//   },
// ];

// const ReviewAndClassifyPage: React.FC = () => {
//   const location = useLocation();
//   const { isDarkMode, toggleDarkMode } = useDarkMode();
//   const passed: any = location?.state || {};
//   const initialItems: Item[] = passed.items || mockItems;

//   const [items] = useState<Item[]>(initialItems);
//   const [selected, setSelected] = useState<Record<string, boolean>>({});

//   const toggleSelect = (id: string) => {
//     setSelected((s) => ({ ...s, [id]: !s[id] }));
//   };

//   const selectAll = () => {
//     const all = Object.fromEntries(items.map((it) => [it.id, true]));
//     setSelected(all);
//   };

//   const selectedCount = Object.values(selected).filter(Boolean).length;

//   return (
//     <div
//       className={`min-h-screen transition-all duration-500 ${
//         isDarkMode
//           ? 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950 via-slate-900 to-slate-950'
//           : 'bg-gradient-to-br from-gray-50 via-emerald-50/30 to-gray-100'
//       }`}
//     >
      

//       <div className="max-w-7xl mx-auto px-8 py-10">
//         {/* HEADER */}
//         <div className="mb-12">
//           <div className="flex items-center gap-3 mb-3">
//             <div
//               className={`px-3 py-1 rounded-lg text-xs font-bold tracking-wide ${
//                 isDarkMode
//                   ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
//                   : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
//               }`}
//             >
//               STEP 2 OF 3
//             </div>
//           </div>
//           <div className="flex items-center justify-between">
//             <div>
//               <h1
//                 className={`text-5xl font-black tracking-tight mb-3 ${
//                   isDarkMode
//                     ? 'text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-400'
//                     : 'text-gray-900'
//                 }`}
//               >
//                 Review & Classify
//               </h1>
//               <p
//                 className={`text-base ${
//                   isDarkMode ? 'text-emerald-200/60' : 'text-gray-600'
//                 }`}
//               >
//                 Verify detected items and prepare them for AI-powered 3D model generation
//               </p>
//             </div>
            
//           </div>
//         </div>

//         <div className="grid grid-cols-12 gap-8">
//           {/* ENHANCED SIDEBAR */}
//           <aside
//             className={`col-span-3 rounded-3xl p-8 transition-all duration-300 ${
//               isDarkMode
//                 ? 'bg-gradient-to-br from-emerald-950/80 via-slate-900/90 to-emerald-950/80 border border-emerald-800/30 shadow-2xl backdrop-blur-sm'
//                 : 'bg-gradient-to-br from-emerald-600 via-emerald-600 to-emerald-700 shadow-2xl'
//             }`}
//           >
//             <div
//               className={`mb-8 flex items-center gap-2 ${
//                 isDarkMode ? 'text-emerald-400' : 'text-white/90'
//               }`}
//             >
//               <FiZap size={16} />
//               <span className="font-bold tracking-wider text-sm">
//                 WORKFLOW
//               </span>
//             </div>

//             <div className="space-y-5">
//               {[
//                 { label: 'Upload PDF', active: true, icon: FiPackage },
//                 { label: 'Review & Classify', active: true, icon: FiGrid },
//                 { label: '3D Gallery', active: false, icon: FiZap },
//               ].map((step, i) => (
//                 <div
//                   key={i}
//                   className={`group relative flex gap-4 items-start transition-all duration-300 ${
//                     !step.active && 'opacity-40'
//                   }`}
//                 >
//                   {/* Connecting line */}
//                   {i < 2 && (
//                     <div
//                       className={`absolute left-5 top-12 w-0.5 h-8 ${
//                         isDarkMode
//                           ? step.active
//                             ? 'bg-gradient-to-b from-emerald-500 to-emerald-700'
//                             : 'bg-emerald-800/30'
//                           : step.active
//                           ? 'bg-white/50'
//                           : 'bg-white/20'
//                       }`}
//                     />
//                   )}

//                   <div
//                     className={`relative z-10 w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-300 ${
//                       step.active
//                         ? isDarkMode
//                           ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-xl shadow-emerald-500/40 group-hover:shadow-emerald-500/60 group-hover:scale-105'
//                           : 'bg-white/30 backdrop-blur-md shadow-lg group-hover:bg-white/40 group-hover:scale-105'
//                         : isDarkMode
//                         ? 'bg-emerald-950/50 border-2 border-emerald-800/40'
//                         : 'border-2 border-white/30'
//                     }`}
//                   >
//                     {step.active ? (
//                       <FiCheckSquare
//                         className={isDarkMode ? 'text-black' : 'text-white'}
//                         size={20}
//                       />
//                     ) : (
//                       <step.icon
//                         className={
//                           isDarkMode ? 'text-emerald-700' : 'text-white/50'
//                         }
//                         size={18}
//                       />
//                     )}
//                   </div>

//                   <div className="flex-1">
//                     <div
//                       className={`font-bold text-base ${
//                         isDarkMode ? 'text-emerald-200' : 'text-white'
//                       }`}
//                     >
//                       {step.label}
//                     </div>
//                     <div
//                       className={`text-xs mt-1 ${
//                         isDarkMode ? 'text-emerald-400/50' : 'text-white/60'
//                       }`}
//                     >
//                       Step {i + 1}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>

//             {/* Stats Card */}
//             <div
//               className={`mt-8 p-5 rounded-2xl ${
//                 isDarkMode
//                   ? 'bg-emerald-500/10 border border-emerald-500/20'
//                   : 'bg-white/20 backdrop-blur-md border border-white/30'
//               }`}
//             >
//               <div
//                 className={`text-xs font-bold mb-2 ${
//                   isDarkMode ? 'text-emerald-400' : 'text-white/90'
//                 }`}
//               >
//                 SESSION STATS
//               </div>
//               <div className="grid grid-cols-2 gap-3">
//                 <div>
//                   <div
//                     className={`text-2xl font-black ${
//                       isDarkMode ? 'text-emerald-300' : 'text-white'
//                     }`}
//                   >
//                     {items.length}
//                   </div>
//                   <div
//                     className={`text-xs ${
//                       isDarkMode ? 'text-emerald-400/60' : 'text-white/70'
//                     }`}
//                   >
//                     Items
//                   </div>
//                 </div>
//                 <div>
//                   <div
//                     className={`text-2xl font-black ${
//                       isDarkMode ? 'text-emerald-300' : 'text-white'
//                     }`}
//                   >
//                     {selectedCount}
//                   </div>
//                   <div
//                     className={`text-xs ${
//                       isDarkMode ? 'text-emerald-400/60' : 'text-white/70'
//                     }`}
//                   >
//                     Selected
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </aside>

//           {/* MAIN CONTENT */}
//           <main className="col-span-9">
//             {/* ENHANCED ACTION BAR */}
//             <div
//               className={`flex items-center justify-between mb-8 p-6 rounded-2xl transition-all duration-300 ${
//                 isDarkMode
//                   ? 'bg-slate-900/60 border border-emerald-800/20 backdrop-blur-xl shadow-xl'
//                   : 'bg-white border border-gray-200 shadow-lg'
//               }`}
//             >
//               <div className="flex items-center gap-6">
//                 <div>
//                   <div
//                     className={`text-sm font-semibold ${
//                       isDarkMode ? 'text-emerald-300' : 'text-gray-700'
//                     }`}
//                   >
//                     {items.length} items detected
//                   </div>
//                   <div
//                     className={`text-xs mt-0.5 ${
//                       isDarkMode ? 'text-emerald-500/60' : 'text-gray-500'
//                     }`}
//                   >
//                     <span
//                       className={
//                         isDarkMode ? 'text-emerald-400' : 'text-emerald-600'
//                       }
//                     >
//                       {selectedCount} selected
//                     </span>{' '}
//                     for generation
//                   </div>
//                 </div>
//               </div>

//               <div className="flex gap-3">
//                 <button
//                   onClick={selectAll}
//                   className={`px-5 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-300 ${
//                     isDarkMode
//                       ? 'border-emerald-700/40 text-emerald-300 hover:bg-emerald-900/40 hover:border-emerald-600/60'
//                       : 'border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
//                   }`}
//                 >
//                   Select All
//                 </button>

//                 <button
//                   className={`px-5 py-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2 transition-all duration-300 ${
//                     isDarkMode
//                       ? 'border-emerald-700/40 text-emerald-300 hover:bg-emerald-900/40 hover:border-emerald-600/60'
//                       : 'border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
//                   }`}
//                 >
//                   <FiFilter size={16} /> Filter
//                 </button>

//                 <button
//                   className={`group relative px-8 py-2.5 rounded-xl font-bold shadow-2xl transition-all duration-300 overflow-hidden ${
//                     isDarkMode
//                       ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-black hover:from-emerald-400 hover:to-emerald-500 hover:scale-105'
//                       : 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white hover:from-emerald-700 hover:to-emerald-800 hover:scale-105'
//                   }`}
//                 >
//                   <span className="relative z-10 flex items-center gap-2">
//                     <FiZap size={16} />
//                     Generate 3D Models
//                   </span>
//                   {/* Shimmer effect */}
//                   <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
//                 </button>
//               </div>
//             </div>

//             {/* ENHANCED GRID */}
//             <div className="grid grid-cols-3 gap-6">
//               {items.map((it, index) => (
//                 <div
//                   key={it.id}
//                   className={`group rounded-3xl overflow-hidden transition-all duration-500 hover:-translate-y-3 cursor-pointer ${
//                     isDarkMode
//                       ? 'bg-slate-900/60 border border-emerald-800/30 hover:border-emerald-500/60 shadow-xl shadow-slate-950/50 hover:shadow-2xl hover:shadow-emerald-950/50'
//                       : 'bg-white border border-gray-200 shadow-lg hover:shadow-2xl hover:border-gray-300'
//                   }`}
//                   style={{
//                     animationDelay: `${index * 100}ms`,
//                   }}
//                 >
//                   <div className="relative overflow-hidden">
//                     <img
//                       src={it.image}
//                       alt={it.title}
//                       className="h-48 w-full object-cover transition-transform duration-700 group-hover:scale-110"
//                     />

//                     {/* Gradient overlay */}
//                     <div
//                       className={`absolute inset-0 transition-opacity duration-300 ${
//                         isDarkMode
//                           ? 'bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent opacity-60 group-hover:opacity-80'
//                           : 'bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100'
//                       }`}
//                     />

//                     {/* Confidence Badge */}
//                     <div
//                       className={`absolute top-4 left-4 px-4 py-2 rounded-xl text-xs font-black backdrop-blur-md shadow-lg transition-all duration-300 ${
//                         typeof it.confidence === 'number'
//                           ? isDarkMode
//                             ? 'bg-emerald-500/90 text-black border border-emerald-400/50'
//                             : 'bg-emerald-600 text-white'
//                           : isDarkMode
//                           ? 'bg-amber-500/90 text-black border border-amber-400/50'
//                           : 'bg-amber-500 text-white'
//                       }`}
//                     >
//                       {typeof it.confidence === 'number'
//                         ? `${it.confidence}% MATCH`
//                         : 'LOW CONFIDENCE'}
//                     </div>

//                     {/* Checkbox */}
//                     <div className="absolute top-4 right-4">
//                       <input
//                         type="checkbox"
//                         checked={!!selected[it.id]}
//                         onChange={() => toggleSelect(it.id)}
//                         className={`w-6 h-6 rounded-lg cursor-pointer transition-all duration-300 ${
//                           isDarkMode
//                             ? 'accent-emerald-500 hover:scale-110'
//                             : 'accent-emerald-600 hover:scale-110'
//                         }`}
//                       />
//                     </div>
//                   </div>

//                   <div className="p-6">
//                     <div
//                       className={`font-black text-xl mb-2 ${
//                         isDarkMode ? 'text-emerald-200' : 'text-gray-900'
//                       }`}
//                     >
//                       {it.title}
//                     </div>

//                     <div className="flex items-center gap-3 mb-4">
//                       <div
//                         className={`text-xs font-semibold ${
//                           isDarkMode ? 'text-emerald-400/60' : 'text-gray-500'
//                         }`}
//                       >
//                         Page {it.page}
//                       </div>
//                       <div
//                         className={`w-1 h-1 rounded-full ${
//                           isDarkMode ? 'bg-emerald-600' : 'bg-gray-400'
//                         }`}
//                       />
//                       <div
//                         className={`text-xs font-semibold ${
//                           isDarkMode ? 'text-emerald-400/60' : 'text-gray-500'
//                         }`}
//                       >
//                         ID: {it.id.toUpperCase()}
//                       </div>
//                     </div>

//                     <div
//                       className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
//                         isDarkMode
//                           ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 group-hover:bg-emerald-500/20'
//                           : 'bg-emerald-50 text-emerald-700 border border-emerald-200 group-hover:bg-emerald-100'
//                       }`}
//                     >
//                       <FiPackage size={14} />
//                       {it.category || 'Unidentified'}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>

//             {/* BACK BUTTON */}
//             <button
//               className={`group mt-12 flex items-center gap-3 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
//                 isDarkMode
//                   ? 'text-emerald-400 hover:bg-emerald-950/50 border border-emerald-800/30 hover:border-emerald-700/50'
//                   : 'text-gray-600 hover:bg-gray-100 border border-gray-300 hover:border-gray-400'
//               }`}
//             >
//               <FiChevronLeft
//                 size={18}
//                 className="transition-transform duration-300 group-hover:-translate-x-1"
//               />
//               Back to Upload
//             </button>
//           </main>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ReviewAndClassifyPage;

import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  FiSun,
  FiMoon,
  FiChevronLeft,
  FiFilter,
  FiCheckSquare,
  FiGrid,
  FiPackage,
  FiZap,
} from 'react-icons/fi';
import { useDarkMode } from '../../../contexts/DarkModeContext';

type Item = {
  id: string;
  title: string;
  confidence: number | 'Low';
  page: number;
  category?: string;
  image: string;
};

const mockItems: Item[] = [
  {
    id: 'a',
    title: 'Modern Armchair',
    confidence: 98,
    page: 2,
    category: 'Chair / Armchair',
    image: 'https://picsum.photos/seed/armchair/800/500',
  },
  {
    id: 'b',
    title: 'Oak Coffee Table',
    confidence: 95,
    page: 2,
    category: 'Table / Coffee Table',
    image: 'https://picsum.photos/seed/table/800/500',
  },
  {
    id: 'c',
    title: 'Velvet Sofa',
    confidence: 92,
    page: 3,
    category: 'Sofa',
    image: 'https://picsum.photos/seed/sofa/800/500',
  },
  {
    id: 'd',
    title: 'Unidentified Object',
    confidence: 'Low',
    page: 4,
    category: '',
    image: 'https://picsum.photos/seed/unknown/800/500',
  },
];

const ReviewAndClassifyPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  const passed: any = location?.state || {};
  const initialItems: Item[] = passed.items || mockItems;

  const [items] = useState<Item[]>(initialItems);
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const toggleSelect = (id: string) => {
    setSelected((s) => ({ ...s, [id]: !s[id] }));
  };

  const selectAll = () => {
    const all = Object.fromEntries(items.map((it) => [it.id, true]));
    setSelected(all);
  };

  const handleGenerateModels = () => {
    const selectedItems = items.filter((item) => selected[item.id]);
    
    if (selectedItems.length === 0) {
      // If nothing is selected, you could show an alert or select all items
      alert('Please select at least one item to generate 3D models');
      return;
    }
    
    // Navigate to the generating/processing page with selected items
    navigate('/2d-3d-uploader/generating', {
      state: { selectedItems },
    });
  };

  const selectedCount = Object.values(selected).filter(Boolean).length;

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
              STEP 2 OF 3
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
                Review & Classify
              </h1>
              <p
                className={`text-base ${
                  isDarkMode ? 'text-emerald-200/60' : 'text-gray-600'
                }`}
              >
                Verify detected items and prepare them for AI-powered 3D model generation
              </p>
            </div>
            
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
          {/* ENHANCED SIDEBAR */}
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
                { label: '3D Gallery', active: false, icon: FiZap },
              ].map((step, i) => (
                <div
                  key={i}
                  className={`group relative flex gap-4 items-start transition-all duration-300 ${
                    !step.active && 'opacity-40'
                  }`}
                >
                  {/* Connecting line */}
                  {i < 2 && (
                    <div
                      className={`absolute left-5 top-12 w-0.5 h-8 ${
                        isDarkMode
                          ? step.active
                            ? 'bg-gradient-to-b from-emerald-500 to-emerald-700'
                            : 'bg-emerald-800/30'
                          : step.active
                          ? 'bg-white/50'
                          : 'bg-white/20'
                      }`}
                    />
                  )}

                  <div
                    className={`relative z-10 w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                      step.active
                        ? isDarkMode
                          ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-xl shadow-emerald-500/40 group-hover:shadow-emerald-500/60 group-hover:scale-105'
                          : 'bg-white/30 backdrop-blur-md shadow-lg group-hover:bg-white/40 group-hover:scale-105'
                        : isDarkMode
                        ? 'bg-emerald-950/50 border-2 border-emerald-800/40'
                        : 'border-2 border-white/30'
                    }`}
                  >
                    {step.active ? (
                      <FiCheckSquare
                        className={isDarkMode ? 'text-black' : 'text-white'}
                        size={20}
                      />
                    ) : (
                      <step.icon
                        className={
                          isDarkMode ? 'text-emerald-700' : 'text-white/50'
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
                      {step.label}
                    </div>
                    <div
                      className={`text-xs mt-1 ${
                        isDarkMode ? 'text-emerald-400/50' : 'text-white/60'
                      }`}
                    >
                      Step {i + 1}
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
                SESSION STATS
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div
                    className={`text-2xl font-black ${
                      isDarkMode ? 'text-emerald-300' : 'text-white'
                    }`}
                  >
                    {items.length}
                  </div>
                  <div
                    className={`text-xs ${
                      isDarkMode ? 'text-emerald-400/60' : 'text-white/70'
                    }`}
                  >
                    Items
                  </div>
                </div>
                <div>
                  <div
                    className={`text-2xl font-black ${
                      isDarkMode ? 'text-emerald-300' : 'text-white'
                    }`}
                  >
                    {selectedCount}
                  </div>
                  <div
                    className={`text-xs ${
                      isDarkMode ? 'text-emerald-400/60' : 'text-white/70'
                    }`}
                  >
                    Selected
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <main className="col-span-9">
            {/* ENHANCED ACTION BAR */}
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
                    {items.length} items detected
                  </div>
                  <div
                    className={`text-xs mt-0.5 ${
                      isDarkMode ? 'text-emerald-500/60' : 'text-gray-500'
                    }`}
                  >
                    <span
                      className={
                        isDarkMode ? 'text-emerald-400' : 'text-emerald-600'
                      }
                    >
                      {selectedCount} selected
                    </span>{' '}
                    for generation
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={selectAll}
                  className={`px-5 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-300 ${
                    isDarkMode
                      ? 'border-emerald-700/40 text-emerald-300 hover:bg-emerald-900/40 hover:border-emerald-600/60'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                  }`}
                >
                  Select All
                </button>

                <button
                  className={`px-5 py-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2 transition-all duration-300 ${
                    isDarkMode
                      ? 'border-emerald-700/40 text-emerald-300 hover:bg-emerald-900/40 hover:border-emerald-600/60'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                  }`}
                >
                  <FiFilter size={16} /> Filter
                </button>

                <button
                  onClick={handleGenerateModels}
                  className={`group relative px-8 py-2.5 rounded-xl font-bold shadow-2xl transition-all duration-300 overflow-hidden ${
                    isDarkMode
                      ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-black hover:from-emerald-400 hover:to-emerald-500 hover:scale-105'
                      : 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white hover:from-emerald-700 hover:to-emerald-800 hover:scale-105'
                  }`}
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <FiZap size={16} />
                    Generate 3D Models
                  </span>
                  {/* Shimmer effect */}
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </button>
              </div>
            </div>

            {/* ENHANCED GRID */}
            <div className="grid grid-cols-3 gap-6">
              {items.map((it, index) => (
                <div
                  key={it.id}
                  className={`group rounded-3xl overflow-hidden transition-all duration-500 hover:-translate-y-3 cursor-pointer ${
                    isDarkMode
                      ? 'bg-slate-900/60 border border-emerald-800/30 hover:border-emerald-500/60 shadow-xl shadow-slate-950/50 hover:shadow-2xl hover:shadow-emerald-950/50'
                      : 'bg-white border border-gray-200 shadow-lg hover:shadow-2xl hover:border-gray-300'
                  }`}
                  style={{
                    animationDelay: `${index * 100}ms`,
                  }}
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={it.image}
                      alt={it.title}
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

                    {/* Confidence Badge */}
                    <div
                      className={`absolute top-4 left-4 px-4 py-2 rounded-xl text-xs font-black backdrop-blur-md shadow-lg transition-all duration-300 ${
                        typeof it.confidence === 'number'
                          ? isDarkMode
                            ? 'bg-emerald-500/90 text-black border border-emerald-400/50'
                            : 'bg-emerald-600 text-white'
                          : isDarkMode
                          ? 'bg-amber-500/90 text-black border border-amber-400/50'
                          : 'bg-amber-500 text-white'
                      }`}
                    >
                      {typeof it.confidence === 'number'
                        ? `${it.confidence}% MATCH`
                        : 'LOW CONFIDENCE'}
                    </div>

                    {/* Checkbox */}
                    <div className="absolute top-4 right-4">
                      <input
                        type="checkbox"
                        checked={!!selected[it.id]}
                        onChange={() => toggleSelect(it.id)}
                        className={`w-6 h-6 rounded-lg cursor-pointer transition-all duration-300 ${
                          isDarkMode
                            ? 'accent-emerald-500 hover:scale-110'
                            : 'accent-emerald-600 hover:scale-110'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="p-6">
                    <div
                      className={`font-black text-xl mb-2 ${
                        isDarkMode ? 'text-emerald-200' : 'text-gray-900'
                      }`}
                    >
                      {it.title}
                    </div>

                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className={`text-xs font-semibold ${
                          isDarkMode ? 'text-emerald-400/60' : 'text-gray-500'
                        }`}
                      >
                        Page {it.page}
                      </div>
                      <div
                        className={`w-1 h-1 rounded-full ${
                          isDarkMode ? 'bg-emerald-600' : 'bg-gray-400'
                        }`}
                      />
                      <div
                        className={`text-xs font-semibold ${
                          isDarkMode ? 'text-emerald-400/60' : 'text-gray-500'
                        }`}
                      >
                        ID: {it.id.toUpperCase()}
                      </div>
                    </div>

                    <div
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
                        isDarkMode
                          ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 group-hover:bg-emerald-500/20'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200 group-hover:bg-emerald-100'
                      }`}
                    >
                      <FiPackage size={14} />
                      {it.category || 'Unidentified'}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* BACK BUTTON */}
            <button
              onClick={() => navigate('/2d-3d-uploader')}
              className={`group mt-12 flex items-center gap-3 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                isDarkMode
                  ? 'text-emerald-400 hover:bg-emerald-950/50 border border-emerald-800/30 hover:border-emerald-700/50'
                  : 'text-gray-600 hover:bg-gray-100 border border-gray-300 hover:border-gray-400'
              }`}
            >
              <FiChevronLeft
                size={18}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />
              Back to Upload
            </button>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ReviewAndClassifyPage;