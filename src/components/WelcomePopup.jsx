"use client";

import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { FaTimes, FaArrowRight } from "react-icons/fa";

// ── Simple canvas confetti ─────────────────────────────────────────────────
function Confetti({ active }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const particles = useRef([]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#f97316", "#071A3D", "#fbbf24", "#10b981", "#3b82f6", "#ef4444"];

    particles.current = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: -10 - Math.random() * 100,
      w: 6 + Math.random() * 8,
      h: 3 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      speed: 2 + Math.random() * 3,
      angle: Math.random() * 360,
      rotation: Math.random() * 6 - 3,
      opacity: 0.8 + Math.random() * 0.2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.current.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.angle * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
        p.y += p.speed;
        p.angle += p.rotation;
        p.opacity -= 0.003;
      });
      particles.current = particles.current.filter((p) => p.opacity > 0);
      if (particles.current.length > 0) {
        animRef.current = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    draw();

    return () => {
      cancelAnimationFrame(animRef.current);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [active]);

  if (!active) return null;
  return <canvas ref={canvasRef} className="fixed inset-0 z-[9998] pointer-events-none" />;
}

// ── Main popup ─────────────────────────────────────────────────────────────
export default function WelcomePopup() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [visibleFor, setVisibleFor] = useState(null);
  const [confetti, setConfetti] = useState(false);
  const userId = session?.user?.id;
  const visible = status === "authenticated" && userId != null && visibleFor === userId;

  const firstName = session?.user?.name?.split(" ")[0] || null;

  useEffect(() => {
    if (status !== "authenticated" || !userId) return;
    if (sessionStorage.getItem("welcome_shown_" + userId)) return;

    const controller = new AbortController();
    let showTimer;
    let confettiTimer;
    fetch("/api/user/welcome-status", { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        if (controller.signal.aborted || !data.enabled || !data.isNew) return;
        showTimer = setTimeout(() => {
          setVisibleFor(userId);
          setConfetti(true);
          confettiTimer = setTimeout(() => setConfetti(false), 4000);
        }, 800);
      })
      .catch(() => {});

    return () => {
      controller.abort();
      clearTimeout(showTimer);
      clearTimeout(confettiTimer);
    };
  }, [status, userId]);

  const handleClose = () => {
    sessionStorage.setItem(`welcome_shown_${session?.user?.id}`, "1");
    setVisibleFor(null);
    setConfetti(false);
  };

  const handleExplore = () => {
    handleClose();
    router.push("/");
    setTimeout(() => {
      document.getElementById("notes-section")?.scrollIntoView({ behavior: "smooth" });
    }, 300);
  };

  if (!visible) return null;

  return (
    <>
      <Confetti active={confetti} />

      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center px-4"
        onClick={handleClose}
      >
        {/* Card */}
        <div
          className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden"
          onClick={(e) => e.stopPropagation()}
          style={{ animation: "popIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both" }}
        >
          {/* ── Image with close button overlay ── */}
          <div className="relative w-full">
            <Image
              src="/Free.webp"
              alt="New students get 2 PDF free"
              width={560}
              height={560}
              className="w-full h-auto object-cover"
              priority
            />

            {/* Close button — top-right over image */}
            <button
              onClick={handleClose}
              className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/60 text-white transition"
            >
              <FaTimes size={13} />
            </button>
          </div>

          {/* ── Bottom section: greeting + CTA ── */}
          <div className="px-6 py-5">

            {/* Personalised greeting */}
            {firstName && (
              <p className="text-center text-[#071A3D] font-bold text-base mb-3">
                Welcome, {firstName}! 🎉
              </p>
            )}

            {/* CTA */}
            <button
              onClick={handleExplore}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3.5 rounded-xl font-bold text-base transition-all duration-200 hover:shadow-lg hover:shadow-orange-500/30 flex items-center justify-center gap-2 group"
            >
              Start Exploring
              <FaArrowRight
                size={13}
                className="group-hover:translate-x-1 transition-transform"
              />
            </button>

            
          </div>
        </div>
      </div>

      <style>{`
        @keyframes popIn {
          0%   { opacity: 0; transform: scale(0.7) translateY(30px); }
          100% { opacity: 1; transform: scale(1)   translateY(0);    }
        }
      `}</style>
    </>
  );
}