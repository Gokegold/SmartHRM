import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";

interface GeofenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  action: string;
}

export default function GeofenceModal({ isOpen, onClose, onConfirm, action }: GeofenceModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-800 border-slate-700 max-w-md">
        <DialogHeader>
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8 text-blue-400" />
            </div>
            <DialogTitle className="text-lg font-semibold text-slate-100 mb-2">
              Location Verification
            </DialogTitle>
            <p className="text-slate-400 mb-6">
              Verifying your location and biometric data...
            </p>
          </div>
        </DialogHeader>
        <div className="flex space-x-3">
          <Button 
            onClick={onConfirm}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700"
          >
            Confirm
          </Button>
          <Button 
            onClick={onClose}
            variant="outline"
            className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
