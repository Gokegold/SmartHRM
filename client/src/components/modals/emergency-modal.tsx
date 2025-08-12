import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AlertTriangle } from "lucide-react";

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (justification: string) => void;
}

export default function EmergencyModal({ isOpen, onClose, onConfirm }: EmergencyModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-slate-800 border-slate-700">
        <DialogHeader>
          <DialogTitle className="text-slate-100 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-400" />
            Emergency Break
          </DialogTitle>
          <DialogDescription className="text-slate-300">
            This will start an emergency break. Please make sure this is necessary.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onClose()}
            className="border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            Cancel
          </Button>
          <Button 
            onClick={() => {
              onConfirm("Emergency break");
              onClose();
            }}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            Confirm Emergency
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}