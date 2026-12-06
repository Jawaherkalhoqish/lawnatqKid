import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function ConfirmDialog({ open, title, text, confirmLabel, busy, onConfirm, onClose }) {
  if (!open) return null;
  return (
    <Dialog open onOpenChange={(value) => !value && !busy && onClose()}>
      <DialogContent className="rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <p className="text-sm font-bold leading-relaxed text-ink/70">{text}</p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onClose} disabled={busy} className="h-11 flex-1 rounded-full font-black">
            إلغاء
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={busy} className="h-11 flex-1 rounded-full font-black">
            {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
            {confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}