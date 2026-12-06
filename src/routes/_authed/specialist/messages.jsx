import { createFileRoute } from "@tanstack/react-router";
import { ChatPanel } from "@/components/chat/ChatPanel";

export const Route = createFileRoute("/_authed/specialist/messages")({
  component: SpecialistMessages,
});

function SpecialistMessages() {
  return <ChatPanel />;
}