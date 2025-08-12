import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle } from "lucide-react";

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (justification: string) => void;
}

export default function EmergencyModal({ isOpen, onClose, onConfirm }: EmergencyModalProps) {
  const [justification, setJustification] = useState("");

  const handleConfirm = () => {
    if (justification.trim()) {
      onConfirm(justification);
      setJustification("");
    }
  };

  const handleClose = () => {
    setJustification("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-slate-800 border-slate-700 max-w-md">
        <DialogHeader>
          <div className="text-center">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-red-400" />
            </div>
            <DialogTitle className="text-lg font-semibold text-slate-100 mb-2">
              Emergency Break
            </DialogTitle>
            <p className="text-slate-400 mb-4">
              Please provide justification for emergency break:
            </p>
          </div>
        </DialogHeader>
        <div className="space-y-4">
          <Textarea
            value={justification}
            onChange={(e) => setJustification(e.target.value)}
            placeholder="Reason for emergency break..."
            className="bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400 resize-none"
            rows={3}
          />
          <div className="flex space-x-3">
            <Button 
              onClick={handleConfirm}
              className="flex-1 bg-red-600 hover:bg-red-700"
              disabled={!justification.trim()}
            >
              Start Break
            </Button>
            <Button 
              onClick={handleClose}
              variant="outline"
              className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
