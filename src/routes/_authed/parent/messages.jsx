import { createFileRoute } from "@tanstack/react-router";
import { ChatPanel } from "@/components/chat/ChatPanel";

export const Route = createFileRoute("/_authed/parent/messages")({
  component: ParentMessages,
});

function ParentMessages() {
  return <ChatPanel />;
}