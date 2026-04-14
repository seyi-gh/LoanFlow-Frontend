"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getRole, isLoggedIn } from "@/lib/auth";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    if (!isLoggedIn()) {
      router.push("/login");
      return;
    }
    const role = getRole();
    if (role === "APPLICANT") router.push("/dashboard/applicant");
    else if (role === "ANALYST") router.push("/dashboard/analyst");
    else if (role === "ADMIN")   router.push("/dashboard/admin");
  }, [router]);

  return null;
}