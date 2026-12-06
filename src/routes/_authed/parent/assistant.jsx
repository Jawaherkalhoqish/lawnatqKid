import { createFileRoute } from "@tanstack/react-router";
import { AssistantChat } from "@/components/parent/AssistantChat";

export const Route = createFileRoute("/_authed/parent/assistant")({
  component: ParentAssistantPage,
});

function ParentAssistantPage() {
  return <AssistantChat />;
}