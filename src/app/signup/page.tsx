import { Suspense } from "react";
import { SignupForm } from "@/components/auth/signup-form";

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-[#666666]">
          Loading…
        </div>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
