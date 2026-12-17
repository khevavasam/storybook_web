import { Suspense, type ReactNode } from "react";

import { requireUser } from "@/lib/supabase/server";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <ProtectedLayout>{children}</ProtectedLayout>
    </Suspense>
  );
}

async function ProtectedLayout({ children }: { children: ReactNode }) {
  await requireUser();
  return children;
}
