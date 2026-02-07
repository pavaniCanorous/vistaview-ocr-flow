import React, { useState, useEffect, useRef, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Step {
  id: number;
  title: string;
  color: string;
  duration: number;
}

type StepStatus = 'pending' | 'processing' | 'completed';

const PDFProcessingLoader: React.FC = () => {
  const [progress, setProgress] = useState<number>(0);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement>(null);

  const steps: Step[] = [
    {
      id: 1,
      title: 'Project Location',
      color: '#00d4ff',
      duration: 3000,
    },
    {
      id: 2,
      title: 'Builder & Project Details',
      color: '#00ffaa',
      duration: 4000,
    },
    {
      id: 3,
      title: 'Unit Configurations',
      color: '#7c3aed',
      duration: 5000,
    },
    {
      id: 4,
      title: 'Amenities',
      color: '#f59e0b',
      duration: 3500,
    },
    {
      id: 5,
      title: 'Media',
      color: '#ec4899',
      duration: 4500,
    },
    {
      id: 6,
      title: 'Pricing & Sales',
      color: '#10b981',
      duration: 3000,
    },
  ];

  const [stepStatuses, setStepStatuses] = useState<StepStatus[]>(steps.map(() => 'pending'));

  // Neural network animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = 500 * dpr;
    canvas.height = 500 * dpr;
    canvas.style.width = '500px';
    canvas.style.height = '500px';
    ctx.scale(dpr, dpr);

    interface NodeConnection {
      x: number;
      y: number;
      activation: number;
    }

    class Node {
      x: number;
      y: number;
      layer: number;
      connections: NodeConnection[] = [];
      activation: number = 0;
      targetActivation: number = 0;

      constructor(x: number, y: number, layer: number) {
        this.x = x;
        this.y = y;
        this.layer = layer;
      }

      update() {
        this.activation += (this.targetActivation - this.activation) * 0.1;
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);
        const intensity = this.activation;
        ctx.fillStyle = `rgba(13, 104, 104, ${0.3 + intensity * 0.7})`;
        ctx.shadowBlur = 15 * intensity;
        ctx.shadowColor = '#0d6868';
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    // Create neural network
    const layers = [5, 8, 10, 8, 5];
    const nodes: Node[][] = [];
    const nodeSpacing = 70;
    const layerSpacing = 100;
    const startX = 50;
    const startY = 80;

    layers.forEach((count, layerIndex) => {
      const layerNodes: Node[] = [];
      const offsetY = (500 - (count - 1) * nodeSpacing) / 2;
      for (let i = 0; i < count; i++) {
        const node = new Node(
          startX + layerIndex * layerSpacing,
          offsetY + i * nodeSpacing,
          layerIndex
        );
        layerNodes.push(node);
        if (layerIndex > 0) {
          nodes[layerIndex - 1].forEach((prevNode) => {
            node.connections.push({
              x: prevNode.x,
              y: prevNode.y,
              activation: prevNode.activation,
            });
          });
        }
      }
      nodes.push(layerNodes);
    });

    let animationFrame: number;
    let time = 0;

    function animate() {
      ctx.clearRect(0, 0, 500, 500);
      time += 0.015;

      // Draw connections
      nodes.forEach((layer, layerIndex) => {
        layer.forEach((node) => {
          node.connections.forEach((connection) => {
            const distance = Math.hypot(node.x - connection.x, node.y - connection.y);
            const pulse = Math.sin(time * 2 - distance * 0.01) * 0.5 + 0.5;
            const avgActivation = (node.activation + connection.activation) / 2;
            const opacity = avgActivation * pulse * 0.4;

            const gradient = ctx.createLinearGradient(
              connection.x,
              connection.y,
              node.x,
              node.y
            );
            gradient.addColorStop(0, `rgba(13, 104, 104, ${connection.activation * opacity})`);
            gradient.addColorStop(1, `rgba(26, 153, 153, ${node.activation * opacity})`);

            ctx.beginPath();
            ctx.moveTo(connection.x, connection.y);
            ctx.lineTo(node.x, node.y);
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Draw data packets
            if (Math.random() > 0.99 && avgActivation > 0.5) {
              const t = Math.random();
              const px = connection.x + (node.x - connection.x) * t;
              const py = connection.y + (node.y - connection.y) * t;

              ctx.beginPath();
              ctx.arc(px, py, 3, 0, Math.PI * 2);
              ctx.fillStyle = '#1a9999';
              ctx.shadowBlur = 10;
              ctx.shadowColor = '#1a9999';
              ctx.fill();
              ctx.shadowBlur = 0;
            }
          });
        });
      });

      // Update nodes with wave propagation
      nodes.forEach((layer, layerIndex) => {
        layer.forEach((node, nodeIndex) => {
          if (layerIndex === 0) {
            // Input layer pulses
            const wave = Math.sin(time * 2 + nodeIndex * 0.5) * 0.5 + 0.5;
            node.targetActivation = wave;
          } else {
            // Hidden/output layers respond to inputs
            let sum = 0;
            node.connections.forEach((conn) => {
              sum += conn.activation;
            });
            node.targetActivation = Math.min(1, (sum / node.connections.length) * 1.2);
          }
          node.update();
          node.draw(ctx);
        });
      });

      animationFrame = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, []);

  // Particle system
  useEffect(() => {
    const canvas = particleCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    interface ParticleType {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      opacity: number;
      life: number;
      reset: () => void;
      update: () => void;
      draw: () => void;
    }

    class Particle implements ParticleType {
      x: number = 0;
      y: number = 0;
      vx: number = 0;
      vy: number = 0;
      size: number = 0;
      opacity: number = 0;
      life: number = 0;

      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + 10;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = -(Math.random() * 2 + 1);
        this.size = Math.random() * 2 + 1;
        this.opacity = Math.random() * 0.5 + 0.3;
        this.life = 1;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= 0.002;
        if (this.life <= 0 || this.y < -10) {
          this.reset();
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(26, 153, 153, ${this.opacity * this.life})`;
        ctx.shadowBlur = 4;
        ctx.shadowColor = 'rgba(26, 153, 153, 0.5)';
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    const particles = Array.from({ length: 60 }, () => new Particle());

    let animationFrame: number;
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((particle) => {
        particle.update();
        particle.draw();
      });
      animationFrame = requestAnimationFrame(animate);
    }

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Process steps
  useEffect(() => {
    if (currentStep >= steps.length) return;

    const processStep = async () => {
      setStepStatuses((prev) => {
        const newStatuses = [...prev];
        newStatuses[currentStep] = 'processing';
        return newStatuses;
      });

      await new Promise((resolve) => setTimeout(resolve, steps[currentStep].duration));

      setStepStatuses((prev) => {
        const newStatuses = [...prev];
        newStatuses[currentStep] = 'completed';
        return newStatuses;
      });

      const newProgress = ((currentStep + 1) / steps.length) * 100;
      setProgress(newProgress);
      setCurrentStep((prev) => prev + 1);
    };

    const timer = setTimeout(processStep, 500);
    return () => clearTimeout(timer);
  }, [currentStep, steps.length]);

  return (
    <div className="loader-container">
      <canvas ref={particleCanvasRef} className="particle-canvas" />

      {/* Animated gradient background */}
      <div className="gradient-bg">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>

      <div className="content">
        {/* Header */}
        <motion.div
          className="header"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="logo-container"
            animate={{
              rotateY: [0, 360],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            <div className="logo">
              <div className="logo-inner">VV</div>
            </div>
          </motion.div>
          <h1>AI Document Analysis</h1>
          <p className="subtitle">Advanced neural processing in progress</p>
        </motion.div>

        <div className="main-content">
          {/* AI Brain Section */}
          <motion.div
            className="brain-section"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <div className="brain-wrapper">
              {/* Neural network canvas */}
              <canvas ref={canvasRef} className="neural-canvas" />

              {/* Central AI core */}
              <div className="ai-core-container">
                <motion.div
                  className="ai-core"
                  animate={{
                    scale: [1, 1.08, 1],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <div className="core-inner">
                    <motion.div
                      className="core-ring ring-1"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                    />
                    <motion.div
                      className="core-ring ring-2"
                      animate={{ rotate: -360 }}
                      transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                    />
                    <motion.div
                      className="core-ring ring-3"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
                    />
                    <div className="core-center">
                      <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
                        <motion.path
                          d="M12 2L2 7L12 12L22 7L12 2Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          animate={{
                            pathLength: [0, 1, 0],
                          }}
                          transition={{
                            duration: 3,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                        />
                        <motion.path
                          d="M2 17L12 22L22 17"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          animate={{
                            pathLength: [0, 1, 0],
                          }}
                          transition={{
                            duration: 3,
                            delay: 0.5,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                        />
                        <motion.path
                          d="M2 12L12 17L22 12"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          animate={{
                            pathLength: [0, 1, 0],
                          }}
                          transition={{
                            duration: 3,
                            delay: 1,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                        />
                      </svg>
                    </div>
                  </div>
                </motion.div>

                {/* Scanning beam */}
                <motion.div
                  className="scan-beam"
                  animate={{
                    scaleY: [0, 1, 0],
                    opacity: [0, 0.8, 0],
                  }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />

                {/* Orbital rings */}
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="orbit-ring"
                    style={{
                      width: `${320 + i * 60}px`,
                      height: `${320 + i * 60}px`,
                    }}
                    animate={{
                      rotate: i % 2 === 0 ? 360 : -360,
                    }}
                    transition={{
                      duration: 10 + i * 3,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  >
                    <div className="orbit-dot" />
                    <div className="orbit-dot" style={{ top: 'auto', bottom: '-4px' }} />
                  </motion.div>
                ))}

                {/* Pulse waves */}
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="pulse-wave"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{
                      scale: [0.8, 2.2],
                      opacity: [0.6, 0],
                    }}
                    transition={{
                      duration: 2.5,
                      delay: i * 0.8,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                ))}
              </div>
            </div>

            <motion.div
              className="ai-status"
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="status-indicator">
                <motion.div
                  className="status-dot"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
                <span>Neural network actively processing</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Steps Section */}
          <motion.div
            className="steps-section"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            {/* Progress Overview */}
            <div className="progress-overview">
              <div className="progress-info">
                <span className="progress-label">Analysis Progress</span>
                <motion.span
                  className="progress-percentage"
                  key={progress}
                  initial={{ scale: 1.2, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {Math.round(progress)}%
                </motion.span>
              </div>
              <div className="progress-track">
                <motion.div
                  className="progress-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                >
                  <div className="progress-shimmer" />
                  <div className="progress-glow" />
                </motion.div>
              </div>
            </div>

            {/* Steps List */}
            <div className="steps-list">
              {steps.map((step, index) => (
                <motion.div
                  key={step.id}
                  className={`step step-${stepStatuses[index]}`}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                >
                  {/* Step indicator line */}
                  <div className="step-line">
                    <motion.div
                      className="step-dot"
                      style={{
                        background:
                          stepStatuses[index] === 'completed'
                            ? '#10b981'
                            : stepStatuses[index] === 'processing'
                            ? step.color
                            : 'rgba(255, 255, 255, 0.2)',
                        boxShadow:
                          stepStatuses[index] !== 'pending'
                            ? `0 0 20px ${stepStatuses[index] === 'completed' ? '#10b981' : step.color}`
                            : 'none',
                      }}
                      animate={
                        stepStatuses[index] === 'processing'
                          ? {
                              scale: [1, 1.3, 1],
                              boxShadow: [
                                `0 0 0 0 ${step.color}`,
                                `0 0 0 10px transparent`,
                                `0 0 0 0 ${step.color}`,
                              ],
                            }
                          : {}
                      }
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    >
                      {stepStatuses[index] === 'completed' && (
                        <motion.svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 500 }}
                        >
                          <path
                            d="M20 6L9 17L4 12"
                            stroke="white"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </motion.svg>
                      )}
                      {stepStatuses[index] === 'processing' && (
                        <motion.div
                          className="processing-spinner"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          style={{ borderTopColor: 'white' }}
                        />
                      )}
                    </motion.div>
                    {index < steps.length - 1 && (
                      <motion.div
                        className="connector-line"
                        initial={{ scaleY: 0 }}
                        animate={{
                          scaleY: stepStatuses[index] === 'completed' ? 1 : 0,
                          background:
                            stepStatuses[index] === 'completed'
                              ? '#10b981'
                              : 'rgba(255, 255, 255, 0.2)',
                        }}
                        transition={{ duration: 0.5 }}
                      />
                    )}
                  </div>

                  {/* Step content */}
                  <div className="step-content">
                    <div className="step-header">
                      <motion.div
                        className="step-number"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.6 + index * 0.1, type: 'spring' }}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </motion.div>
                      <div className="step-info">
                        <div className="step-title">{step.title}</div>
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={stepStatuses[index]}
                            className={`step-status-text status-${stepStatuses[index]}`}
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 5 }}
                            transition={{ duration: 0.2 }}
                          >
                            {stepStatuses[index] === 'completed' && 'Completed'}
                            {stepStatuses[index] === 'processing' && 'Processing...'}
                            {stepStatuses[index] === 'pending' && 'Pending'}
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </div>

                    {stepStatuses[index] === 'processing' && (
                      <motion.div
                        className="step-progress-bar"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: step.duration / 1000, ease: 'linear' }}
                        style={{
                          background: `linear-gradient(90deg, ${step.color}dd, ${step.color})`,
                        }}
                      />
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* ETA */}
            <motion.div
              className="eta"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span className="eta-label">Estimated completion:</span>
              <motion.span
                className="eta-time"
                key={currentStep}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {currentStep < steps.length ? `${Math.ceil((steps.length - currentStep) * 0.6)} minutes` : 'Complete'}
              </motion.span>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <style jsx>{`
        .loader-container {
          position: fixed;
          inset: 0;
          background: #0a1f1f;
          overflow: hidden;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', sans-serif;
        }

        .particle-canvas {
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0.6;
        }

        .gradient-bg {
          position: absolute;
          inset: 0;
          overflow: hidden;
        }

        .gradient-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(100px);
          opacity: 0.25;
        }

        .orb-1 {
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, #0d6868 0%, transparent 70%);
          top: -250px;
          left: -250px;
          animation: float1 25s infinite ease-in-out;
        }

        .orb-2 {
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, #1a9999 0%, transparent 70%);
          bottom: -200px;
          right: -200px;
          animation: float2 30s infinite ease-in-out;
        }

        .orb-3 {
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, #0d6868 0%, transparent 70%);
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          animation: float3 20s infinite ease-in-out;
        }

        @keyframes float1 {
          0%,
          100% {
            transform: translate(0, 0);
          }
          50% {
            transform: translate(120px, 120px);
          }
        }

        @keyframes float2 {
          0%,
          100% {
            transform: translate(0, 0);
          }
          50% {
            transform: translate(-100px, -100px);
          }
        }

        @keyframes float3 {
          0%,
          100% {
            transform: translate(-50%, -50%) scale(1);
          }
          50% {
            transform: translate(-50%, -50%) scale(1.4);
          }
        }

        .content {
          position: relative;
          z-index: 10;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 60px 40px;
        }

        .header {
          text-align: center;
          margin-bottom: 80px;
        }

        .logo-container {
          display: inline-block;
          perspective: 1000px;
          margin-bottom: 24px;
        }

        .logo {
          width: 72px;
          height: 72px;
          background: linear-gradient(135deg, #0d6868 0%, #1a9999 100%);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow:
            0 20px 60px rgba(13, 104, 104, 0.4),
            0 0 0 1px rgba(255, 255, 255, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.2);
          transform-style: preserve-3d;
        }

        .logo-inner {
          color: white;
          font-weight: 800;
          font-size: 28px;
          letter-spacing: -1px;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
        }

        h1 {
          color: white;
          font-size: 32px;
          font-weight: 600;
          margin: 0 0 12px 0;
          letter-spacing: -0.5px;
        }

        .subtitle {
          color: rgba(255, 255, 255, 0.6);
          font-size: 15px;
          font-weight: 400;
          letter-spacing: 0.2px;
        }

        .main-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 80px;
          max-width: 1300px;
          width: 100%;
          align-items: start;
        }

        .brain-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          position: sticky;
          top: 80px;
        }

        .brain-wrapper {
          position: relative;
          width: 500px;
          height: 500px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .neural-canvas {
          position: absolute;
          inset: 0;
          opacity: 0.9;
        }

        .ai-core-container {
          position: relative;
          width: 160px;
          height: 160px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .ai-core {
          position: relative;
          z-index: 10;
          width: 140px;
          height: 140px;
          background: linear-gradient(135deg, #0d6868 0%, #1a9999 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow:
            0 0 60px rgba(13, 104, 104, 0.6),
            0 0 100px rgba(26, 153, 153, 0.3),
            inset 0 0 40px rgba(255, 255, 255, 0.1),
            inset 0 2px 0 rgba(255, 255, 255, 0.2);
        }

        .core-inner {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .core-ring {
          position: absolute;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.2);
        }

        .ring-1 {
          width: 90%;
          height: 90%;
          border-top-color: rgba(255, 255, 255, 0.6);
        }

        .ring-2 {
          width: 70%;
          height: 70%;
          border-right-color: rgba(255, 255, 255, 0.5);
        }

        .ring-3 {
          width: 50%;
          height: 50%;
          border-left-color: rgba(255, 255, 255, 0.4);
        }

        .core-center {
          position: relative;
          z-index: 5;
          color: white;
          filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.3));
        }

        .scan-beam {
          position: absolute;
          width: 3px;
          height: 500px;
          background: linear-gradient(
            to bottom,
            transparent,
            rgba(26, 153, 153, 0.9),
            rgba(26, 153, 153, 0.9),
            transparent
          );
          left: 50%;
          top: 0;
          transform: translateX(-50%);
          transform-origin: top;
          box-shadow: 0 0 30px rgba(26, 153, 153, 0.8);
          filter: blur(1px);
        }

        .orbit-ring {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          border: 1px solid rgba(26, 153, 153, 0.15);
          border-radius: 50%;
        }

        .orbit-dot {
          position: absolute;
          width: 6px;
          height: 6px;
          background: #1a9999;
          border-radius: 50%;
          top: -3px;
          left: 50%;
          transform: translateX(-50%);
          box-shadow: 0 0 15px #1a9999;
        }

        .pulse-wave {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 140px;
          height: 140px;
          border: 2px solid #0d6868;
          border-radius: 50%;
          box-shadow:
            0 0 30px rgba(13, 104, 104, 0.5),
            inset 0 0 30px rgba(13, 104, 104, 0.3);
        }

        .ai-status {
          margin-top: 40px;
        }

        .status-indicator {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 24px;
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 100px;
          color: rgba(255, 255, 255, 0.8);
          font-size: 14px;
          font-weight: 500;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          background: #10b981;
          border-radius: 50%;
          box-shadow: 0 0 15px #10b981;
        }

        .steps-section {
          background: rgba(255, 255, 255, 0.02);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 24px;
          padding: 40px;
        }

        .progress-overview {
          margin-bottom: 48px;
        }

        .progress-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .progress-label {
          color: rgba(255, 255, 255, 0.7);
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          font-weight: 600;
        }

        .progress-percentage {
          color: #1a9999;
          font-size: 28px;
          font-weight: 700;
          text-shadow: 0 0 30px rgba(26, 153, 153, 0.5);
          letter-spacing: -1px;
        }

        .progress-track {
          height: 10px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .progress-fill {
          position: relative;
          height: 100%;
          background: linear-gradient(90deg, #0d6868, #1a9999, #0d6868);
          background-size: 200% 100%;
          border-radius: 10px;
          box-shadow: 0 0 25px rgba(13, 104, 104, 0.6);
          animation: shimmer 3s linear infinite;
        }

        @keyframes shimmer {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        .progress-shimmer {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.25),
            transparent
          );
          animation: shine 2s infinite;
        }

        @keyframes shine {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(200%);
          }
        }

        .progress-glow {
          position: absolute;
          right: -2px;
          top: 50%;
          transform: translateY(-50%);
          width: 16px;
          height: 16px;
          background: radial-gradient(circle, #fff 0%, transparent 70%);
          border-radius: 50%;
          filter: blur(3px);
          animation: pulse-glow 1.5s ease-in-out infinite;
        }

        @keyframes pulse-glow {
          0%,
          100% {
            opacity: 0.7;
            transform: translateY(-50%) scale(1);
          }
          50% {
            opacity: 1;
            transform: translateY(-50%) scale(1.4);
          }
        }

        .steps-list {
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .step {
          display: flex;
          gap: 24px;
          align-items: flex-start;
          position: relative;
        }

        .step-line {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0;
          padding: 4px 0;
        }

        .step-dot {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          flex-shrink: 0;
          transition: all 0.4s ease;
        }

        .processing-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.2);
          border-radius: 50%;
        }

        .connector-line {
          width: 2px;
          height: 52px;
          background: rgba(255, 255, 255, 0.15);
          transform-origin: top;
          transition: all 0.5s ease;
        }

        .step-content {
          flex: 1;
          padding: 2px 0 52px 0;
          position: relative;
        }

        .step-header {
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }

        .step-number {
          color: rgba(255, 255, 255, 0.4);
          font-size: 13px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          min-width: 28px;
        }

        .step-info {
          flex: 1;
        }

        .step-title {
          color: white;
          font-size: 17px;
          font-weight: 600;
          margin-bottom: 6px;
          letter-spacing: -0.2px;
        }

        .step-status-text {
          font-size: 13px;
          font-weight: 500;
        }

        .status-pending {
          color: rgba(255, 255, 255, 0.4);
        }

        .status-processing {
          color: #00d4ff;
        }

        .status-completed {
          color: #10b981;
        }

        .step-progress-bar {
          position: absolute;
          bottom: 24px;
          left: 0;
          right: 0;
          height: 2px;
          border-radius: 10px;
          transform-origin: left;
          box-shadow: 0 0 15px currentColor;
        }

        .eta {
          margin-top: 32px;
          padding-top: 32px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          gap: 8px;
          align-items: center;
          justify-content: center;
          color: rgba(255, 255, 255, 0.5);
          font-size: 13px;
        }

        .eta-label {
          font-weight: 500;
        }

        .eta-time {
          color: #1a9999;
          font-weight: 700;
        }

        @media (max-width: 1200px) {
          .main-content {
            grid-template-columns: 1fr;
            gap: 60px;
          }

          .brain-section {
            position: relative;
            top: 0;
          }

          .brain-wrapper {
            width: 400px;
            height: 400px;
          }
        }

        @media (max-width: 640px) {
          .content {
            padding: 40px 20px;
          }

          h1 {
            font-size: 24px;
          }

          .brain-wrapper {
            width: 320px;
            height: 320px;
          }

          .ai-core-container {
            width: 120px;
            height: 120px;
          }

          .ai-core {
            width: 100px;
            height: 100px;
          }

          .steps-section {
            padding: 24px;
          }
        }
      `}</style>
    </div>
  );
};

export default PDFProcessingLoader;
