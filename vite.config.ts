// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// import { viteStaticCopy } from 'vite-plugin-static-copy';


// export default defineConfig({
//   base: '/',
//   plugins: [react(),
//     viteStaticCopy({
//       targets: [
//         {
//           src: 'node_modules/@ricky0123/vad-web/dist/vad.worklet.bundle.min.js',
//           dest: './'
//         },
//         {
//           src: 'node_modules/@ricky0123/vad-web/dist/silero_vad_v5.onnx',
//           dest: './'
//         },
//         {
//           src: 'node_modules/@ricky0123/vad-web/dist/silero_vad_legacy.onnx',
//           dest: './'
//         },
//         {
//           src: 'node_modules/onnxruntime-web/dist/*.wasm',
//           dest: './'
//         },
//         {
//           src: 'node_modules/onnxruntime-web/dist/*.mjs',
//           dest: './'
//         }
//       ]
//     })
//   ],
//   define: {
//     global: 'window',
//   },
//   assetsInclude: ['**/*.glb', '**/*.PNG'],  // Handle GLB and uppercase PNG assets
//   server: {
//     host: '0.0.0.0', // <- Important!
//     port: 5173     // Optional, can change
//   },
  
// })

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteStaticCopy } from 'vite-plugin-static-copy';


export default defineConfig({
  base: '/',
  plugins: [react(),
    viteStaticCopy({
      targets: [
        {
          src: 'node_modules/@ricky0123/vad-web/dist/vad.worklet.bundle.min.js',
          dest: './'
        },
        {
          src: 'node_modules/@ricky0123/vad-web/dist/silero_vad_v5.onnx',
          dest: './'
        },
        {
          src: 'node_modules/@ricky0123/vad-web/dist/silero_vad_legacy.onnx',
          dest: './'
        },
        {
          src: 'node_modules/onnxruntime-web/dist/*.wasm',
          dest: './'
        },
        {
          src: 'node_modules/onnxruntime-web/dist/*.mjs',
          dest: './'
        },
        // Add PDF.js worker
        {
          src: 'node_modules/pdfjs-dist/build/pdf.worker.min.mjs',
          dest: './'
        }
      ]
    })
  ],
  define: {
    global: 'window',
  },
  optimizeDeps: {
    include: ['pdfjs-dist']
  },
  assetsInclude: ['**/*.glb', '**/*.PNG'],  // Handle GLB and uppercase PNG assets
  server: {
    host: '0.0.0.0', // <- Important!
    port: 5173     // Optional, can change
  },
  
})