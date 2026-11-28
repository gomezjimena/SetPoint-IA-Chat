import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentProfile } from "@/lib/auth";
import { AdminApp } from "@/components/admin/admin-app";
import { VolleyBall } from "@/components/volley-ball";

async function AdminLoader() {
  await connection();
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/admin");
  if (profile.role !== "ADMIN") redirect("/chat");
  return <AdminApp currentUserId={profile.id} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh items-center justify-center">
          <VolleyBall className="animate-serve size-12 text-accent" />
        </div>
      }
    >
      <AdminLoader />
    </Suspense>
  );
}