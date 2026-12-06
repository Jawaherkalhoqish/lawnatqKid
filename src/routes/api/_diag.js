import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/_diag")({
  server: {
    handlers: {
      POST: async ({ context }) => {
        const out = {};
        const base44 = context.getBase44();
        try {
          const list = await base44.asServiceRole.entities.SpecialistProfile.list("-created_date", 3);
          out.serviceRole = { ok: true, count: (list?.items ?? list ?? []).length };
        } catch (error) {
          out.serviceRole = { ok: false, message: error?.message || String(error), status: error?.status };
        }
        try {
          const reply = await base44.asServiceRole.integrations.Core.InvokeLLM({
            prompt: 'Return JSON {"reply":"hi","ready":false}',
            response_json_schema: {
              type: "object",
              properties: { reply: { type: "string" }, ready: { type: "boolean" } },
              required: ["reply", "ready"],
            },
          });
          out.llm = { ok: true, reply };
        } catch (error) {
          out.llm = { ok: false, message: error?.message || String(error), status: error?.status };
        }
        try {
          const me = await base44.auth.me();
          out.me = { ok: true, id: me?.id };
        } catch (error) {
          out.me = { ok: false, status: error?.status, message: error?.message };
        }
        return Response.json(out);
      },
    },
  },
});