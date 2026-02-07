import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useSpring, useMotionValue, useAnimation, AnimatePresence } from 'framer-motion';
import bgImage from '../assets/images/v3.2/main-back.png';
import logo from '../assets/images/v3.2/main-page-logo.png';
import realEstateIcon from '../assets/images/v3.2/real-estate-icon.png';
import catalogueIcon from '../assets/images/v3.2/catalogue-icon.png';
import interiorDesignIcon from '../assets/images/v3.2/interior-design-icon.png';
import servicesIcon from '../assets/images/v3.2/services-icon.png';
import { useFloatingAskBar } from '../contexts/FloatingAskBarContext';
import SignInPopover from '../components/SignInPopover';
import WebMobileLogin from './auth/WebMobileLogin';
import WebSignup from './auth/WebSignup';
import WebAgentSignup from './auth/WebAgentSignup';

// Advanced physics simulation
class VerletIntegration {
  constructor() {
    this.points = [];
    this.sticks = [];
    this.gravity = 0.001;
    this.friction = 0.99;
  }

  addPoint(x, y, pinned = false) {
    this.points.push({
      x, y,
      oldX: x,
      oldY: y,
      pinned,
      radius: Math.random() * 3 + 1
    });
    return this.points[this.points.length - 1]; // Return the point reference
  }

  addStick(p1, p2, length) {
    this.sticks.push({ 
      p1: p1, 
      p2: p2, 
      length: length || this.distance(p1, p2) 
    });
  }

  distance(p1, p2) {
    if (!p1 || !p2) return 100;
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
  }

  update(mouseX, mouseY) {
    // Safely update points
    for (const point of this.points) {
      if (!point || point.pinned) continue;
      
      const velX = (point.x - point.oldX) * this.friction;
      const velY = (point.y - point.oldY) * this.friction;
      
      point.oldX = point.x;
      point.oldY = point.y;
      
      point.x += velX;
      point.y += velY + this.gravity;
      
      // Mouse interaction
      if (mouseX !== undefined && mouseY !== undefined) {
        const dx = point.x - mouseX;
        const dy = point.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 100) {
          const force = (100 - dist) / 100;
          point.x += dx * force * 0.02;
          point.y += dy * force * 0.02;
        }
      }
    }
    
    // Update sticks
    for (let i = 0; i < 3; i++) {
      for (const stick of this.sticks) {
        if (!stick || !stick.p1 || !stick.p2) continue;
        
        const dx = stick.p2.x - stick.p1.x;
        const dy = stick.p2.y - stick.p1.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const diff = stick.length - dist;
        const percent = diff / dist / 2;
        
        const offsetX = dx * percent;
        const offsetY = dy * percent;
        
        if (!stick.p1.pinned) {
          stick.p1.x -= offsetX;
          stick.p1.y -= offsetY;
        }
        if (!stick.p2.pinned) {
          stick.p2.x += offsetX;
          stick.p2.y += offsetY;
        }
      }
    }
  }
}

const LandingPage3D = () => {
  const navigate = useNavigate();
  const { show } = useFloatingAskBar();
  const [modalView, setModalView] = React.useState<'signup' | 'login' | 'agentSignUp' | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [scrollDirection, setScrollDirection] = useState(1);
  const [time, setTime] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [pulseWave, setPulseWave] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const lastScrollY = useRef(0);
  const lastTime = useRef(0);
  const animationFrameRef = useRef<number>();

  // Create physics simulation
  const physics = useMemo(() => new VerletIntegration(), []);

  React.useEffect(() => {
    show();
    
    // Initialize physics mesh
    const gridSize = 20;
    for (let y = 0; y <= gridSize; y++) {
      for (let x = 0; x <= gridSize; x++) {
        physics.addPoint(
          (x / gridSize) * 100,
          (y / gridSize) * 100,
          y === 0 // Pin top row
        );
        
        if (x > 0) {
          const currentIndex = y * (gridSize + 1) + x;
          const prevIndex = y * (gridSize + 1) + x - 1;
          if (physics.points[currentIndex] && physics.points[prevIndex]) {
            physics.addStick(
              physics.points[currentIndex],
              physics.points[prevIndex]
            );
          }
        }
        if (y > 0) {
          const currentIndex = y * (gridSize + 1) + x;
          const aboveIndex = (y - 1) * (gridSize + 1) + x;
          if (physics.points[currentIndex] && physics.points[aboveIndex]) {
            physics.addStick(
              physics.points[currentIndex],
              physics.points[aboveIndex]
            );
          }
        }
      }
    }
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [show, physics]);

  // Advanced mouse tracking with inertia
  useEffect(() => {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    
    const handleMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      setMousePosition({ x: targetX, y: targetY });
    };
    
    const animateMouse = () => {
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;
      
      physics.update(
        (currentX * 100) + 50,
        (currentY * 100) + 50
      );
      
      animationFrameRef.current = requestAnimationFrame(animateMouse);
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    animateMouse();
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [physics]);

  // Advanced scroll tracking with velocity and direction
  useEffect(() => {
    let ticking = false;
    let lastTimestamp = 0;
    let rafId: number;
    
    const handleScroll = (timestamp: number) => {
      if (!ticking) {
        const currentScrollY = window.scrollY;
        const delta = currentScrollY - lastScrollY.current;
        const deltaTime = timestamp - lastTimestamp;
        
        if (deltaTime > 0) {
          const velocity = Math.abs(delta) / deltaTime;
          setScrollVelocity(velocity);
          setScrollDirection(Math.sign(delta));
          
          // Create scroll waves
          if (velocity > 5 && deltaTime < 50) {
            setPulseWave(Date.now());
          }
        }
        
        setScrollY(currentScrollY);
        lastScrollY.current = currentScrollY;
        lastTimestamp = timestamp;
        ticking = false;
      }
    };
    
    const throttledScroll = (e: Event) => {
      if (!ticking) {
        ticking = true;
        rafId = requestAnimationFrame((timestamp) => handleScroll(timestamp));
      }
    };
    
    window.addEventListener('scroll', throttledScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', throttledScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Time-based animations
  useEffect(() => {
    const interval = setInterval(() => {
      setTime(prev => prev + 0.016);
    }, 16);
    return () => clearInterval(interval);
  }, []);

  // Framer Motion advanced scroll animations
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Multi-dimensional parallax transforms
  const bgParallaxX = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 2]);
  const bgRotate = useTransform(scrollYProgress, [0, 1], [0, 15]);
  const bgSkew = useTransform(scrollYProgress, [0, 1], [0, 10]);

  const layerDepth1 = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const layerDepth2 = useTransform(scrollYProgress, [0, 1], [0, 400]);
  const layerDepth3 = useTransform(scrollYProgress, [0, 1], [0, 600]);
  
  // Advanced smoothing with different spring physics
  const smoothParallaxX = useSpring(bgParallaxX, { stiffness: 30, damping: 20 });
  const smoothParallaxY = useSpring(bgParallaxY, { stiffness: 25, damping: 15 });
  const smoothScale = useSpring(bgScale, { stiffness: 40, damping: 25 });
  const smoothRotate = useSpring(bgRotate, { stiffness: 20, damping: 10 });

  // Mouse-driven transforms
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const mouseRotationX = useTransform(mouseY, [-1, 1], [10, -10]);
  const mouseRotationY = useTransform(mouseX, [-1, 1], [-10, 10]);

  useEffect(() => {
    mouseX.set(mousePosition.x);
    mouseY.set(mousePosition.y);
  }, [mousePosition, mouseX, mouseY]);

  // WebGL-style particle system with physics
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = Array.from({ length: 200 }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: 0,
      vy: 0,
      size: Math.random() * 3 + 1,
      color: `hsl(${Math.random() * 30 + 30}, 80%, 60%)`,
      life: Math.random() * 100,
      maxLife: 100,
      opacity: Math.random() * 0.5 + 0.2,
      attraction: Math.random() * 0.2 - 0.1
    }));
    
    let animationId: number;
    
    const animate = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(particle => {
        // Apply physics
        particle.vx += (mousePosition.x * 2 + Math.sin(time) * 0.1) * particle.attraction;
        particle.vy += (mousePosition.y * 2 + Math.cos(time) * 0.1) * particle.attraction;
        
        // Scroll velocity effects
        particle.vx += scrollVelocity * scrollDirection * 0.01;
        
        // Apply friction
        particle.vx *= 0.98;
        particle.vy *= 0.98;
        
        // Update position
        particle.x += particle.vx;
        particle.y += particle.vy;
        
        // Wrap around
        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;
        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;
        
        // Life cycle
        particle.life -= 0.5;
        if (particle.life <= 0) {
          particle.x = Math.random() * canvas.width;
          particle.y = Math.random() * canvas.height;
          particle.life = particle.maxLife;
          particle.vx = 0;
          particle.vy = 0;
        }
        
        // Draw with glow effect
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = particle.opacity * (particle.life / particle.maxLife);
        ctx.fill();
      });
      
      ctx.globalAlpha = 0.2;
      ctx.strokeStyle = `rgba(144, 94, 38, 0.2)`;
      ctx.lineWidth = 0.5;
      
      // Draw physics mesh
      if (physics.sticks) {
        physics.sticks.forEach(stick => {
          if (!stick || !stick.p1 || !stick.p2) return;
          ctx.beginPath();
          ctx.moveTo(
            stick.p1.x / 100 * canvas.width,
            stick.p1.y / 100 * canvas.height
          );
          ctx.lineTo(
            stick.p2.x / 100 * canvas.width,
            stick.p2.y / 100 * canvas.height
          );
          ctx.stroke();
        });
      }
      
      ctx.globalAlpha = 1;
      animationId = requestAnimationFrame(animate);
    };
    
    animate();
    
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [mousePosition, scrollVelocity, scrollDirection, time, physics.sticks]);

  // Advanced icon animations
  const IconMatrix = () => {
    const icons = [
      { img: realEstateIcon, label: 'Real Estate', action: () => navigate('/services'), delay: 0 },
      { img: catalogueIcon, label: 'Catalogue', action: () => {}, delay: 0.2 },
      { img: interiorDesignIcon, label: 'Interior Design', action: () => {}, delay: 0.4 },
      { img: servicesIcon, label: 'Services', action: () => {}, delay: 0.6 }
    ];

    return (
      <div className="relative z-30 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 w-full max-w-6xl mx-auto">
        {icons.map((icon, index) => (
          <motion.div
            key={index}
            className="relative"
            initial={{ opacity: 0, scale: 0, rotateX: 90, rotateY: 90 }}
            whileInView={{ 
              opacity: 1, 
              scale: 1, 
              rotateX: 0, 
              rotateY: 0,
              transition: {
                duration: 1,
                delay: icon.delay,
                type: "spring",
                stiffness: 200,
                damping: 20
              }
            }}
            whileHover={{
              scale: 1.2,
              rotateY: 180,
              transition: {
                type: "spring",
                stiffness: 400,
                damping: 15
              }
            }}
            viewport={{ once: false, amount: 0.5 }}
            style={{
              transformStyle: 'preserve-3d',
              perspective: '1000px'
            }}
          >
            <motion.button
              onClick={icon.action}
              className="relative w-32 h-32 md:w-48 md:h-48 rounded-3xl overflow-hidden group"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(0,0,0,0.2))',
                backdropFilter: 'blur(20px)',
                transformStyle: 'preserve-3d'
              }}
              whileHover="hover"
              animate={{
                rotateX: mouseRotationY,
                rotateY: mouseRotationX,
                transition: { type: "spring", stiffness: 300, damping: 20 }
              }}
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-transparent via-white/10 to-transparent"
                animate={{
                  x: [0, 100, 0],
                  y: [0, 100, 0]
                }}
                transition={{
                  duration: 20,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
              
              <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center"
                variants={{
                  hover: {
                    scale: 1.1,
                    transition: { duration: 0.3 }
                  }
                }}
              >
                <motion.img 
                  src={icon.img} 
                  alt={icon.label}
                  className="w-16 h-16 md:w-24 md:h-24 mb-4"
                  animate={{
                    rotateY: [0, 360],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                />
                <motion.span 
                  className="text-white font-bold text-lg md:text-xl tracking-wider"
                  animate={{
                    y: [0, -5, 0]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: icon.delay
                  }}
                >
                  {icon.label}
                </motion.span>
              </motion.div>
              
              {/* 3D Edge Glow */}
              <motion.div
                className="absolute -inset-2 rounded-3xl border-2 border-transparent"
                style={{
                  background: 'linear-gradient(45deg, #905E26, #F5EC9B, #905E26)',
                  backgroundSize: '200% 200%',
                  WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude'
                }}
                animate={{
                  backgroundPosition: ['0% 0%', '100% 100%'],
                  rotate: [0, 360]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            </motion.button>
          </motion.div>
        ))}
      </div>
    );
  };

  // Wave propagation effect
  const WavePropagation = () => {
    return (
      <div className="fixed inset-0 pointer-events-none z-5">
        <AnimatePresence>
          {pulseWave > 0 && (
            <motion.div
              key={pulseWave}
              className="absolute inset-0 rounded-full border border-[#F5EC9B]"
              style={{
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)'
              }}
              initial={{ scale: 0, opacity: 0.8 }}
              animate={{ scale: 10, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, ease: "easeOut" }}
            />
          )}
        </AnimatePresence>
      </div>
    );
  };

  // Holographic text effect
  const HolographicText = ({ children, className }: any) => {
    return (
      <div className="relative">
        <motion.div
          className={`absolute inset-0 ${className}`}
          style={{
            filter: 'blur(20px)',
            background: 'linear-gradient(45deg, #905E26, #F5EC9B, #905E26)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}
          animate={{
            x: [0, 10, 0],
            y: [0, -10, 0],
            backgroundPosition: ['0% 0%', '100% 100%']
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          {children}
        </motion.div>
        <div className={className}>
          {children}
        </div>
      </div>
    );
  };

  return (
    <div ref={containerRef} className="relative w-full min-h-[800vh] overflow-hidden bg-black">
      {/* Advanced WebGL-style Canvas */}
      <canvas ref={canvasRef} className="fixed inset-0 z-1 pointer-events-none" />
      
      {/* Wave Propagation */}
      <WavePropagation />
      
      {/* Quantum Parallax Layers */}
      <motion.div
        className="fixed inset-0 bg-cover bg-center"
        style={{ 
          backgroundImage: `url(${bgImage})`,
          x: smoothParallaxX,
          y: smoothParallaxY,
          scale: smoothScale,
          rotate: smoothRotate,
          skew: bgSkew,
          filter: 'brightness(0.3) contrast(1.2)'
        }}
      />
      
      {/* Depth Layer 1 - Close */}
      <motion.div
        className="fixed inset-0 z-2"
        style={{
          background: 'radial-gradient(circle at 30% 20%, rgba(144, 94, 38, 0.4) 0%, transparent 50%)',
          x: useTransform(scrollYProgress, [0, 1], ['0%', '100%']),
          y: useTransform(scrollYProgress, [0, 1], ['0%', '80%']),
          scale: useTransform(scrollYProgress, [0, 1], [1, 1.5]),
          translateZ: layerDepth1
        }}
      />
      
      {/* Depth Layer 2 - Medium */}
      <motion.div
        className="fixed inset-0 z-3"
        style={{
          background: 'radial-gradient(circle at 70% 80%, rgba(245, 236, 155, 0.3) 0%, transparent 60%)',
          x: useTransform(scrollYProgress, [0, 1], ['0%', '-50%']),
          y: useTransform(scrollYProgress, [0, 1], ['0%', '120%']),
          scale: useTransform(scrollYProgress, [0, 1], [1, 1.8]),
          translateZ: layerDepth2
        }}
      />
      
      {/* Depth Layer 3 - Far */}
      <motion.div
        className="fixed inset-0 z-4"
        style={{
          background: 'linear-gradient(135deg, rgba(0, 66, 54, 0.5), rgba(0, 39, 32, 0.7))',
          x: useTransform(scrollYProgress, [0, 1], ['0%', '30%']),
          y: useTransform(scrollYProgress, [0, 1], ['0%', '200%']),
          scale: useTransform(scrollYProgress, [0, 1], [1, 2]),
          translateZ: layerDepth3,
          mixBlendMode: 'overlay'
        }}
      />
      
      {/* Quantum Grid */}
      <motion.div
        className="fixed inset-0 z-5 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: '100px 100px',
          opacity: 0.4,
          x: useTransform(scrollYProgress, [0, 1], [0, -200]),
          y: useTransform(scrollYProgress, [0, 1], [0, -200]),
          scale: useTransform(scrollYProgress, [0, 1], [1, 1.5])
        }}
      />
      
      {/* Dynamic Sign In */}
      <motion.div 
        className="fixed top-8 right-8 z-50"
        drag
        dragConstraints={{ top: -50, left: -50, right: 50, bottom: 50 }}
        dragElastic={0.1}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={{
          rotate: [0, 5, -5, 0],
          y: [0, -10, 0]
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <SignInPopover
          onSignInClick={() => setModalView('login')}
          onCreateAccountClick={() => setModalView('signup')}
        />
      </motion.div>
      
      {/* Quantum Scroll Progress */}
      <motion.div 
        className="fixed top-1/2 right-8 -translate-y-1/2 z-50 hidden md:block"
        style={{ 
          rotate: useTransform(scrollYProgress, [0, 1], [0, 720]),
          scale: useTransform(scrollYProgress, [0, 1], [1, 1.5])
        }}
      >
        <div className="relative w-24 h-24">
          <svg className="w-full h-full" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="quantumGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#905E26" />
                <stop offset="50%" stopColor="#F5EC9B" />
                <stop offset="100%" stopColor="#905E26" />
              </linearGradient>
            </defs>
            <motion.circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="url(#quantumGradient)"
              strokeWidth="3"
              strokeDasharray="283"
              strokeDashoffset={useTransform(scrollYProgress, [0, 1], [283, 0])}
              strokeLinecap="round"
              style={{ rotate: useTransform(scrollYProgress, [0, 1], [0, -360]) }}
            />
          </svg>
          <motion.div 
            className="absolute inset-0 flex items-center justify-center"
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear"
            }}
          >
            <div className="text-white text-sm font-bold">
              {Math.round(scrollYProgress.get() * 100)}%
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Main Content Timeline */}
      <div className="relative z-10">
        {/* SECTION 1: QUANTUM ENTRANCE */}
        <motion.section 
          className="min-h-screen flex flex-col items-center justify-center px-4 relative"
          style={{ perspective: '2000px' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2 }}
        >
          {/* Quantum Logo */}
          <motion.div 
            className="mb-8 md:mb-20"
            drag
            dragConstraints={{ top: -100, left: -100, right: 100, bottom: 100 }}
            dragElastic={0.2}
            animate={{
              y: Math.sin(time * 2) * 20,
              rotate: time * 10,
              scale: 1 + Math.sin(time) * 0.1
            }}
          >
            <motion.img 
              src={logo} 
              alt="VistaView" 
              className="h-24 md:h-40 w-auto cursor-pointer"
              whileHover={{ 
                scale: 1.3,
                rotate: 720,
                transition: { duration: 1.5 }
              }}
            />
          </motion.div>

          {/* Quantum Title */}
          <div className="relative mb-8 md:mb-16">
            <HolographicText className="text-4xl md:text-7xl lg:text-9xl font-black tracking-tighter text-center">
              <motion.div
                className="relative"
                animate={{
                  y: Math.sin(time) * 10,
                  rotateX: mouseRotationY.get() * 10,
                  rotateY: mouseRotationX.get() * 10
                }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
              >
                The Amazon
                <br />
                <motion.span
                  className="block mt-4 md:mt-8"
                  animate={{
                    textShadow: [
                      '0 0 20px rgba(144, 94, 38, 0.5)',
                      '0 0 40px rgba(245, 236, 155, 0.8)',
                      '0 0 60px rgba(144, 94, 38, 0.5)'
                    ]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity
                  }}
                >
                  of Real Estate
                </motion.span>
              </motion.div>
            </HolographicText>
          </div>

          {/* Quantum Subtitle */}
          <motion.p 
            className="text-xl md:text-3xl text-[#F5EC9B] tracking-widest mb-16 md:mb-32 text-center px-4"
            initial={{ opacity: 0, y: 50 }}
            animate={{ 
              opacity: 1, 
              y: 0,
              letterSpacing: ['0.1em', '0.2em', '0.1em']
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatType: "reverse"
            }}
          >
            Explore new world in real estate
          </motion.p>

          {/* Quantum Scroll Indicator */}
          <motion.div 
            className="absolute bottom-8 md:bottom-16 left-1/2 -translate-x-1/2"
            animate={{
              y: [0, 10, 0],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{
              duration: 2,
              repeat: Infinity
            }}
          >
            <div className="text-white/60 text-xs md:text-sm tracking-widest font-light">
              QUANTUM SCROLL
            </div>
            <motion.div 
              className="mt-2 md:mt-4 w-px h-16 md:h-32 mx-auto bg-gradient-to-b from-[#F5EC9B] via-transparent to-transparent"
              animate={{
                height: [16, 32, 16],
                opacity: [0.3, 1, 0.3]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity
              }}
            />
          </motion.div>
        </motion.section>

        {/* SECTION 2: ICON MATRIX */}
        <motion.section 
          className="min-h-screen flex flex-col items-center justify-center px-4 py-20 relative"
          style={{ perspective: '1500px' }}
        >
          {/* Matrix Title */}
          <motion.h2
            className="text-3xl md:text-5xl font-bold text-white mb-12 md:mb-24 text-center"
            initial={{ opacity: 0, y: -50 }}
            whileInView={{ 
              opacity: 1, 
              y: 0,
              transition: { duration: 1 }
            }}
            viewport={{ once: false }}
            style={{
              textShadow: '0 0 20px rgba(245, 236, 155, 0.6)'
            }}
          >
            Service Matrix
          </motion.h2>

          <IconMatrix />

          {/* Quantum Background Elements */}
          {Array.from({ length: 20 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full pointer-events-none"
              style={{
                width: Math.random() * 100 + 50,
                height: Math.random() * 100 + 50,
                background: `radial-gradient(circle, rgba(${i % 2 === 0 ? '144, 94, 38' : '245, 236, 155'}, ${Math.random() * 0.2 + 0.1}), transparent)`,
                filter: 'blur(20px)',
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`
              }}
              animate={{
                x: [0, Math.random() * 200 - 100, 0],
                y: [0, Math.random() * 200 - 100, 0],
                scale: [1, Math.random() + 1.2, 1],
                rotate: [0, Math.random() * 180, 0]
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          ))}
        </motion.section>

        {/* SECTION 3: QUANTUM CTA */}
        <motion.section 
          className="min-h-screen flex flex-col items-center justify-center px-4 py-20 relative"
          style={{ perspective: '1000px' }}
        >
          {/* Quantum Button */}
          <motion.div
            className="relative"
            animate={{
              rotateX: mouseRotationY.get() * 10,
              rotateY: mouseRotationX.get() * 10,
              y: Math.sin(time * 3) * 10
            }}
            transition={{ type: "spring", stiffness: 200, damping: 25 }}
          >
            <motion.button
              onClick={() => navigate('/services')}
              className="relative px-8 py-6 md:px-24 md:py-12 rounded-2xl md:rounded-3xl overflow-hidden group"
              whileHover="hover"
              whileTap="tap"
              variants={{
                hover: { scale: 1.1 },
                tap: { scale: 0.9 }
              }}
              style={{
                background: 'linear-gradient(135deg, rgba(252, 250, 235, 0.9), rgba(239, 234, 197, 0.8))',
                boxShadow: `
                  10px 10px 40px rgba(0, 0, 0, 0.3),
                  -10px -10px 40px rgba(255, 255, 255, 0.1),
                  0 0 50px rgba(245, 236, 155, 0.4)
                `
              }}
            >
              {/* Quantum Shine */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{
                  x: ['-100%', '200%']
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
              
              {/* Quantum Text */}
              <motion.span
                className="relative text-2xl md:text-4xl font-black tracking-widest"
                style={{
                  background: 'linear-gradient(135deg, #905E26, #F5EC9B, #905E26)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundSize: '300% 100%'
                }}
                animate={{
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                  letterSpacing: ['0.1em', '0.15em', '0.1em']
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                ENTER ≫
              </motion.span>
            </motion.button>
          </motion.div>

          {/* Quantum Orbits */}
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-4 h-4 md:w-6 md:h-6 rounded-full pointer-events-none"
              style={{
                background: i % 2 === 0 ? '#F5EC9B' : '#905E26',
                boxShadow: `0 0 15px ${i % 2 === 0 ? '#F5EC9B' : '#905E26'}`
              }}
              animate={{
                rotate: 360,
                x: Math.cos(time + i * 0.5) * (200 + i * 15),
                y: Math.sin(time + i * 0.5) * (200 + i * 15)
              }}
              transition={{
                duration: 15 + i * 2,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          ))}
        </motion.section>

        {/* SECTION 4: QUANTUM REALM */}
        <motion.section 
          className="min-h-screen flex items-center justify-center px-4 py-20 relative"
          style={{ perspective: '1500px' }}
        >
          {/* Quantum Realm Background */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {Array.from({ length: 50 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-[#F5EC9B] opacity-10 font-mono pointer-events-none"
                style={{
                  left: `${(i * 5) % 100}%`,
                  fontSize: Math.random() * 20 + 10,
                  transformStyle: 'preserve-3d'
                }}
                animate={{
                  y: ['-100%', '100%'],
                  rotateX: [0, 180],
                  rotateY: [0, 180]
                }}
                transition={{
                  duration: Math.random() * 15 + 5,
                  repeat: Infinity,
                  delay: Math.random() * 5,
                  ease: "linear"
                }}
              >
                {Math.random() > 0.5 ? 'REALM' : 'ESTATE'}
              </motion.div>
            ))}
          </div>

          <motion.div
            className="text-center z-10 px-4"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ 
              opacity: 1, 
              scale: 1,
              transition: { duration: 1.2 }
            }}
            viewport={{ once: false }}
          >
            <h3 className="text-4xl md:text-6xl font-bold text-white mb-8">
              Quantum Realm
            </h3>
            <p className="text-lg md:text-2xl text-white/70 mb-12 max-w-2xl mx-auto">
              Enter the future of real estate. Experience properties in quantum dimensions.
            </p>
          </motion.div>
        </motion.section>
      </div>

      {/* Quantum Modals */}
      <AnimatePresence>
        {modalView && (
          <motion.div 
            className="fixed inset-0 z-[100]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Quantum Backdrop */}
            <motion.div 
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
              initial={{ scale: 0.8, rotate: 45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", damping: 30, stiffness: 80 }}
            />
            
            <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
              {modalView === 'agentSignUp' && (
                <WebAgentSignup 
                  onClose={() => setModalView(null)} 
                  onSwitchToLogin={() => setModalView('login')} 
                  onSwitchToBuyerSignUp={() => setModalView('signup')} 
                />
              )}
              {modalView === 'signup' && (
                <WebSignup 
                  onClose={() => setModalView(null)} 
                  onSwitchToLogin={() => setModalView('login')} 
                  onSwitchToAgentSignUp={() => setModalView('agentSignUp')} 
                />
              )}
              {modalView === 'login' && (
                <WebMobileLogin
                  onClose={() => setModalView(null)}
                  onSwitchToSignup={() => setModalView('signup')}
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LandingPage3D;