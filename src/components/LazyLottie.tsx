"use client";

import { useEffect, useState } from "react";
import Lottie from "lottie-react";

type LazyLottieProps = {
  animationPath: string;
  className?: string;
  loop?: boolean;
  autoplay?: boolean;
};

export function LazyLottie({ animationPath, className, loop = true, autoplay = true }: LazyLottieProps) {
  const [animationData, setAnimationData] = useState<any>(null);
  const [error, setError] = useState(false);

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "100px" }
    );

    const element = document.getElementById(`lottie-${animationPath}`);
    if (element) observer.observe(element);

    return () => observer.disconnect();
  }, [animationPath]);

  useEffect(() => {
    if (!isVisible) return;

    let isMounted = true;
    
    fetch(animationPath)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load animation");
        return res.json();
      })
      .then((data) => {
        if (isMounted) setAnimationData(data);
      })
      .catch((err) => {
        console.error("Lottie loading error:", err);
        if (isMounted) setError(true);
      });

    return () => {
      isMounted = false;
    };
  }, [animationPath, isVisible]);

  if (error) return <div id={`lottie-${animationPath}`} className={className} />;
  if (!animationData) return <div id={`lottie-${animationPath}`} className={className} />;

  return (
    <div id={`lottie-${animationPath}`} className={className}>
      <Lottie
        animationData={animationData}
        loop={loop}
        autoplay={autoplay}
      />
    </div>
  );
}
