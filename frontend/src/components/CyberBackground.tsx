import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  color: string;
  pulse: number;
}

interface NetworkNode {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  radius: number;
  pulsePhase: number;
  connections: number[];
}

interface DataStream {
  x: number;
  y: number;
  text: string;
  speed: number;
  opacity: number;
  type: 'hex' | 'binary';
  angle: number;
}

interface HudElement {
  x: number;
  y: number;
  rotation: number;
  rotationSpeed: number;
  scale: number;
  opacity: number;
  type: 'ring' | 'bracket' | 'target';
}

const COLORS = {
  crimson: 'var(--color-crimson-700)',
  ruby: 'var(--color-crimson-500)',
  neonRed: 'var(--color-red-500)',
  darkRed: 'var(--color-red-500)',
  white: 'rgba(255,255,255,0.8)',
  softWhite: 'rgba(255,255,255,0.1)',
};

function generateHex(): string {
  const chars = '0123456789ABCDEF';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

function generateBinary(): string {
  let result = '';
  for (let i = 0; i < 16; i++) {
    result += Math.random() > 0.5 ? '1' : '0';
  }
  return result;
}

export default function CyberBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let particles: Particle[] = [];
    let networkNodes: NetworkNode[] = [];
    let dataStreams: DataStream[] = [];
    let hudElements: HudElement[] = [];
    let time = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.scale(dpr, dpr);
      initElements();
    };

    const initElements = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;

      particles = [];
      for (let i = 0; i < 100; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.3,
          vy: -Math.random() * 0.5 - 0.1,
          size: Math.random() * 2.5 + 0.5,
          opacity: Math.random() * 0.6 + 0.1,
          color: Math.random() > 0.6 ? COLORS.ruby : Math.random() > 0.3 ? COLORS.crimson : COLORS.white,
          pulse: Math.random() * Math.PI * 2,
        });
      }

      networkNodes = [];
      for (let i = 0; i < 20; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        networkNodes.push({
          x,
          y,
          targetX: x + (Math.random() - 0.5) * 100,
          targetY: y + (Math.random() - 0.5) * 100,
          radius: Math.random() * 4 + 2,
          pulsePhase: Math.random() * Math.PI * 2,
          connections: [],
        });
      }

      for (let i = 0; i < networkNodes.length; i++) {
        for (let j = i + 1; j < networkNodes.length; j++) {
          const dx = networkNodes[i].x - networkNodes[j].x;
          const dy = networkNodes[i].y - networkNodes[j].y;
          if (Math.sqrt(dx * dx + dy * dy) < 250) {
            networkNodes[i].connections.push(j);
          }
        }
      }

      dataStreams = [];
      for (let i = 0; i < 15; i++) {
        const type = Math.random() > 0.5 ? 'hex' : 'binary';
        dataStreams.push({
          x: Math.random() * w,
          y: Math.random() * h,
          text: type === 'hex' ? generateHex() : generateBinary(),
          speed: Math.random() * 0.5 + 0.2,
          opacity: Math.random() * 0.3 + 0.05,
          type,
          angle: (Math.random() - 0.5) * 0.3,
        });
      }

      hudElements = [];
      for (let i = 0; i < 6; i++) {
        hudElements.push({
          x: Math.random() * w,
          y: Math.random() * h,
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 0.3,
          scale: Math.random() * 0.5 + 0.5,
          opacity: Math.random() * 0.15 + 0.05,
          type: ['ring', 'bracket', 'target'][Math.floor(Math.random() * 3)] as 'ring' | 'bracket' | 'target',
        });
      }
    };

    const drawParticle = (p: Particle) => {
      p.x += p.vx;
      p.y += p.vy;
      p.pulse += 0.02;

      if (p.y < -10) { p.y = window.innerHeight + 10; p.x = Math.random() * window.innerWidth; }
      if (p.x < -10) p.x = window.innerWidth + 10;
      if (p.x > window.innerWidth + 10) p.x = -10;

      const pulseOpacity = p.opacity * (0.7 + 0.3 * Math.sin(p.pulse));

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color.replace(/[\d.]+\)/, `${pulseOpacity})`);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
      ctx.fillStyle = p.color.replace(/[\d.]+\)/, `${pulseOpacity * 0.15})`);
      ctx.fill();
    };

    const drawNetworkConnections = () => {
      networkNodes.forEach((node, i) => {
        node.x += (node.targetX - node.x) * 0.005;
        node.y += (node.targetY - node.y) * 0.005;

        if (Math.abs(node.x - node.targetX) < 1 && Math.abs(node.y - node.targetY) < 1) {
          node.targetX = node.x + (Math.random() - 0.5) * 150;
          node.targetY = node.y + (Math.random() - 0.5) * 150;
          node.targetX = Math.max(50, Math.min(window.innerWidth - 50, node.targetX));
          node.targetY = Math.max(50, Math.min(window.innerHeight - 50, node.targetY));
        }

        node.connections.forEach((j) => {
          const other = networkNodes[j];
          const dx = node.x - other.x;
          const dy = node.y - other.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 250) {
            const lineOpacity = 0.12 * (1 - dist / 250);
            const gradient = ctx.createLinearGradient(node.x, node.y, other.x, other.y);
            gradient.addColorStop(0, `rgba(139, 0, 0, ${lineOpacity})`);
            gradient.addColorStop(0.5, `rgba(225, 6, 0, ${lineOpacity * 0.6})`);
            gradient.addColorStop(1, `rgba(139, 0, 0, ${lineOpacity})`);

            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 0.8;
            ctx.stroke();

            const midX = (node.x + other.x) / 2;
            const midY = (node.y + other.y) / 2;
            ctx.beginPath();
            ctx.arc(midX, midY, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(225, 6, 0, ${lineOpacity * 2})`;
            ctx.fill();
          }
        });

        node.pulsePhase += 0.03;
        const pulseScale = 1 + 0.3 * Math.sin(node.pulsePhase);
        const pulseOpacity = 0.5 + 0.3 * Math.sin(node.pulsePhase);

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * pulseScale, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(225, 6, 0, ${pulseOpacity * 0.8})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * pulseScale * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(225, 6, 0, ${pulseOpacity * 0.1})`;
        ctx.fill();
      });
    };

    const drawDataStreams = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;

      dataStreams.forEach((stream) => {
        stream.x += stream.speed;
        stream.y += stream.speed * stream.angle;

        if (stream.x > w + 100 || stream.y > h + 50) {
          stream.x = -100;
          stream.y = Math.random() * h;
          stream.text = stream.type === 'hex' ? generateHex() : generateBinary();
          stream.opacity = Math.random() * 0.3 + 0.05;
        }

        const fadeIn = Math.min(1, stream.x / 100);
        const fadeOut = Math.min(1, (w - stream.x) / 100);
        const alpha = stream.opacity * fadeIn * fadeOut;

        ctx.font = stream.type === 'hex' ? '11px monospace' : '10px monospace';
        ctx.fillStyle = `rgba(225, 6, 0, ${alpha * 0.5})`;
        ctx.fillText(stream.text, stream.x, stream.y);

        if (stream.type === 'hex') {
          ctx.fillStyle = `rgba(139, 0, 0, ${alpha * 0.3})`;
          ctx.fillText(stream.text, stream.x + 2, stream.y + 14);
        }
      });
    };

    const drawHudElements = () => {
      hudElements.forEach((hud) => {
        hud.rotation += hud.rotationSpeed;

        ctx.save();
        ctx.translate(hud.x, hud.y);
        ctx.rotate((hud.rotation * Math.PI) / 180);
        ctx.globalAlpha = hud.opacity;

        if (hud.type === 'ring') {
          const size = 60 * hud.scale;
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(0, 0, size - i * 15, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(225, 6, 0, ${0.3 - i * 0.08})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI * 2) / 8;
            const x1 = Math.cos(angle) * (size - 20);
            const y1 = Math.sin(angle) * (size - 20);
            const x2 = Math.cos(angle) * (size - 5);
            const y2 = Math.sin(angle) * (size - 5);
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = 'rgba(225, 6, 0, 0.4)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        } else if (hud.type === 'bracket') {
          const size = 40 * hud.scale;
          ctx.strokeStyle = 'rgba(225, 6, 0, 0.4)';
          ctx.lineWidth = 1.5;

          ctx.beginPath();
          ctx.moveTo(-size, -size);
          ctx.lineTo(-size, -size + 15);
          ctx.moveTo(-size, -size);
          ctx.lineTo(-size + 15, -size);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(size, -size);
          ctx.lineTo(size, -size + 15);
          ctx.moveTo(size, -size);
          ctx.lineTo(size - 15, -size);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(-size, size);
          ctx.lineTo(-size, size - 15);
          ctx.moveTo(-size, size);
          ctx.lineTo(-size + 15, size);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(size, size);
          ctx.lineTo(size, size - 15);
          ctx.moveTo(size, size);
          ctx.lineTo(size - 15, size);
          ctx.stroke();
        } else {
          const size = 30 * hud.scale;
          ctx.beginPath();
          ctx.arc(0, 0, size, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(225, 6, 0, 0.3)';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(0, -size - 10);
          ctx.lineTo(0, -size + 5);
          ctx.moveTo(0, size - 5);
          ctx.lineTo(0, size + 10);
          ctx.moveTo(-size - 10, 0);
          ctx.lineTo(-size + 5, 0);
          ctx.moveTo(size - 5, 0);
          ctx.lineTo(size + 10, 0);
          ctx.strokeStyle = 'rgba(225, 6, 0, 0.4)';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, 0, 3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(225, 6, 0, 0.5)';
          ctx.fill();
        }

        ctx.restore();
      });
    };

    const drawScanLine = () => {
      const h = window.innerHeight;
      const scanY = (time * 0.3) % (h + 200) - 100;

      const gradient = ctx.createLinearGradient(0, scanY - 50, 0, scanY + 50);
      gradient.addColorStop(0, 'rgba(225, 6, 0, 0)');
      gradient.addColorStop(0.5, 'rgba(225, 6, 0, 0.03)');
      gradient.addColorStop(1, 'rgba(225, 6, 0, 0)');

      ctx.fillStyle = gradient;
      ctx.fillRect(0, scanY - 50, window.innerWidth, 100);

      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(window.innerWidth, scanY);
      ctx.strokeStyle = 'rgba(225, 6, 0, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const drawGlobe = () => {
      const cx = window.innerWidth * 0.3;
      const cy = window.innerHeight * 0.5;
      const radius = Math.min(window.innerWidth, window.innerHeight) * 0.2;

      ctx.save();
      ctx.globalAlpha = 0.06;
      ctx.strokeStyle = 'rgba(225, 6, 0, 0.5)';
      ctx.lineWidth = 0.8;

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.7, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius, radius * Math.abs(Math.cos(angle)), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      const rotAngle = time * 0.01;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12 + rotAngle;
        const x = cx + Math.cos(a) * radius * 0.8;
        const y = cy + Math.sin(a) * radius * 0.4;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(225, 6, 0, ${0.2 + 0.15 * Math.sin(time * 0.05 + i)})`;
        ctx.fill();
      }

      ctx.restore();
    };

    const drawShield = () => {
      const sx = window.innerWidth * 0.15;
      const sy = window.innerHeight * 0.2;
      const s = 35;
      const pulse = 0.7 + 0.3 * Math.sin(time * 0.04);

      ctx.save();
      ctx.globalAlpha = 0.08 * pulse;
      ctx.translate(sx, sy);

      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.8, -s * 0.8, s * 0.7, 0);
      ctx.quadraticCurveTo(s * 0.5, s * 0.6, 0, s);
      ctx.quadraticCurveTo(-s * 0.5, s * 0.6, -s * 0.7, 0);
      ctx.quadraticCurveTo(-s * 0.8, -s * 0.8, 0, -s);
      ctx.closePath();

      ctx.fillStyle = `rgba(225, 6, 0, ${0.15 * pulse})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(225, 6, 0, ${0.4 * pulse})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-s * 0.25, -s * 0.1);
      ctx.lineTo(-s * 0.05, s * 0.15);
      ctx.lineTo(s * 0.3, -s * 0.25);
      ctx.strokeStyle = `rgba(225, 6, 0, ${0.5 * pulse})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();
    };

    const animate = () => {
      time++;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      drawGlobe();
      drawScanLine();
      drawNetworkConnections();
      drawDataStreams();
      particles.forEach(drawParticle);
      drawHudElements();
      drawShield();

      animationId = requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener('resize', resize);
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ background: 'transparent' }}
    />
  );
}
