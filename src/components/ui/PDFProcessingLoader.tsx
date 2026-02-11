import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Sparkles, CheckCircle, Loader2 } from 'lucide-react';

interface PDFProcessingLoaderProps {
  currentProcessingStep?: string;
}

const PDFProcessingLoader: React.FC<PDFProcessingLoaderProps> = ({ currentProcessingStep }) => {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { label: 'Uploading PDF...', icon: FileText },
    { label: 'Analyzing document structure...', icon: Sparkles },
    { label: 'Extracting project details...', icon: FileText },
    { label: 'Processing images...', icon: Sparkles },
    { label: 'Finalizing extraction...', icon: CheckCircle },
  ];

  useEffect(() => {
    let stepIndex = 0;
    let progressValue = 0;

    const interval = setInterval(() => {
      progressValue += 2;
      setProgress(Math.min(progressValue, 100));

      if (progressValue >= 20 && stepIndex === 0) {
        stepIndex = 1;
        setCurrentStep(1);
      } else if (progressValue >= 40 && stepIndex === 1) {
        stepIndex = 2;
        setCurrentStep(2);
      } else if (progressValue >= 60 && stepIndex === 2) {
        stepIndex = 3;
        setCurrentStep(3);
      } else if (progressValue >= 80 && stepIndex === 3) {
        stepIndex = 4;
        setCurrentStep(4);
      }

      if (progressValue >= 100) {
        clearInterval(interval);
      }
    }, 50);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-3xl p-8 md:p-12">
          <div className="text-center mb-10">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 15 }} className="w-20 h-20 mx-auto mb-6 gold-gradient rounded-2xl flex items-center justify-center shadow-2xl">
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
                <Loader2 className="w-10 h-10 text-primary-foreground" />
              </motion.div>
            </motion.div>

            <h2 className="font-display text-3xl font-bold text-foreground mb-3">Processing Your PDF</h2>
            <p className="text-muted-foreground font-sans">Our AI is extracting project details from your document</p>
          </div>

          <div className="mb-10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-foreground font-sans">Progress</span>
              <span className="text-2xl font-bold font-display gold-text">{progress}%</span>
            </div>

            <div className="relative h-3 bg-muted rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} className="absolute inset-y-0 left-0 gold-gradient rounded-full" />

              <motion.div animate={{ x: ['-100%', '200%'] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }} className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
            </div>
          </div>

          <div className="space-y-4">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              const isActive = index === currentStep;
              const isComplete = index < currentStep;

              return (
                <motion.div key={index} initial={{ opacity: 0, x: -20 }} animate={{ opacity: isActive || isComplete ? 1 : 0.4, x: 0 }} transition={{ delay: index * 0.1 }} className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-300 ${isActive ? 'bg-accent border-2 border-primary/20' : isComplete ? 'bg-muted/30' : 'bg-transparent'}`}>
                  <div className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${isActive ? 'gold-gradient shadow-lg' : isComplete ? 'bg-primary/20' : 'bg-muted'}`}>
                    {isComplete ? <CheckCircle className="w-5 h-5 text-primary" /> : <StepIcon className={`w-5 h-5 ${isActive ? 'text-primary-foreground' : 'text-muted-foreground'}`} />}
                    {isActive && <motion.div className="absolute inset-0 rounded-xl gold-gradient" animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />}
                  </div>

                  <div className="flex-1">
                    <p className={`font-sans text-sm font-medium transition-colors ${isActive ? 'text-foreground' : isComplete ? 'text-muted-foreground' : 'text-muted-foreground/60'}`}>{step.label}</p>
                  </div>

                  {isActive && <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}><Loader2 className="w-5 h-5 text-primary" /></motion.div>}
                  {isComplete && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}><CheckCircle className="w-5 h-5 text-primary" /></motion.div>}
                </motion.div>
              );
            })}
          </div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-8 p-4 bg-accent/50 border border-border rounded-xl">
            {currentProcessingStep ? (
              <p className="text-sm text-muted-foreground font-sans text-center">
                ⏳ Currently processing: <span className="font-semibold text-foreground">{currentProcessingStep.replace(/_/g, ' ')}</span>
              </p>
            ) : (
              <p className="text-sm text-muted-foreground font-sans text-center">⚡ This usually takes 2-5 minutes depending on file size</p>
            )}
          </motion.div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-6 text-center">
          <p className="text-sm text-muted-foreground font-sans">Our AI extracts details 10x faster than manual data entry</p>
        </motion.div>
      </div>
    </div>
  );
};

export default PDFProcessingLoader;
