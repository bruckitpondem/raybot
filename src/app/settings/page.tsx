import { Suspense } from "react";
import { Protected } from "@/components/auth/protected";
import { SettingsScreen } from "@/components/settings/settings-screen";

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-[#666666]">
          Loading…
        </div>
      }
    >
      <Protected>
        <SettingsScreen />
      </Protected>
    </Suspense>
  );
}
