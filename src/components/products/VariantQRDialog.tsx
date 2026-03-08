import { QRCodeSVG } from "qrcode.react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Variant } from "@/lib/mock-data";

interface Props {
  variant: Variant | null;
  productName: string;
  onClose: () => void;
}

export default function VariantQRDialog({ variant, productName, onClose }: Props) {
  if (!variant) return null;

  return (
    <Dialog open={!!variant} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xs">
        <DialogHeader>
          <DialogTitle className="text-center">QR Code Varian</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4 py-4">
          <QRCodeSVG
            value={variant.id}
            size={180}
            level="H"
            className="rounded-lg"
          />
          <div className="text-center space-y-1">
            <p className="font-semibold text-foreground">{productName}</p>
            <p className="text-sm text-muted-foreground">
              {variant.color} — {variant.size}
            </p>
            <p className="text-xs font-mono text-muted-foreground">{variant.sku}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
