"use client";
import { useEffect, useState } from "react";
import { getMotionProfile, type MotionProfile } from "@/lib/motion-env";

export function useMotionProfile(): MotionProfile {
  const [profile, setProfile] = useState<MotionProfile>("full");
  useEffect(() => {
    setProfile(getMotionProfile());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setProfile(getMotionProfile());
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return profile;
}
