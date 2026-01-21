import { useEffect, useRef } from "react";

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    // Используем переменную для плавности (Lerp)
    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    // Функция отрисовки (выполняется со скоростью монитора 60/144/240Hz)
    const render = () => {
      // 0.2 - коэффициент плавности. Чем меньше, тем мягче следует кольцо
      cursorX += (mouseX - cursorX) * 0.2; 
      cursorY += (mouseY - cursorY) * 0.2;

      if (cursor) {
        cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
      requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMouseMove);
    const animationId = requestAnimationFrame(render);

    // Обработка кликабельных элементов (увеличение при наведении)
    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (window.getComputedStyle(target).cursor === "pointer" || target.closest('button') || target.closest('a')) {
        cursor?.classList.add("cursor-scale");
      } else {
        cursor?.classList.remove("cursor-scale");
      }
    };

    window.addEventListener("mouseover", onMouseOver);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseover", onMouseOver);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[99999]">
      <div
        ref={cursorRef}
        className="absolute top-0 left-0 will-change-transform"
      >
        {/* Внешнее кольцо */}
        <div className="w-8 h-8 -ml-4 -mt-4 border border-blue-500 rounded-full transition-transform duration-200 ease-out active:scale-75 shadow-[0_0_15px_rgba(59,130,246,0.5)]" />

        {/* Точка в центре */}
        <div className="absolute top-0 left-0 w-1 h-1 -ml-[2px] -mt-[2px] bg-white rounded-full" />
      </div>

      <style jsx>{`
        .cursor-scale div:first-child {
          transform: scale(1.8);
          background: rgba(59, 130, 246, 0.1);
          border-color: #fff;
        }
      `}</style>
    </div>
  );
}