import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentProfile } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ChatApp } from "@/components/chat/chat-app";
import { VolleyBall } from "@/components/volley-ball";

async function ChatLoader() {
  await connection();
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const conversations = await prisma.conversation.findMany({
    where: { userId: profile.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, modality: true, updatedAt: true },
  });

  return (
    <ChatApp
      user={{ name: profile.name ?? profile.email, role: profile.role }}
      initialConversations={conversations.map((c) => ({ ...c, updatedAt: c.updatedAt.toISOString() }))}
    />
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh items-center justify-center">
          <VolleyBall className="animate-serve size-12 text-accent" />
        </div>
      }
    >
      <ChatLoader />
    </Suspense>
  );
}