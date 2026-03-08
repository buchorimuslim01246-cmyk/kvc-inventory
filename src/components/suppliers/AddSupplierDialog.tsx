import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Supplier } from "@/lib/mock-data";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (supplier: Supplier) => void;
}

export default function AddSupplierDialog({ open, onOpenChange, onAdd }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = () => {
    if (!name.trim()) return;
    onAdd({ id: `sup-${Date.now()}`, name: name.trim(), phone: phone.trim(), address: address.trim(), notes: notes.trim(), createdAt: new Date().toISOString().slice(0, 10) });
    setName(""); setPhone(""); setAddress(""); setNotes("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>Tambah Supplier Baru</DialogTitle></DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2"><Label>Nama Supplier</Label><Input placeholder="CV Segar Abadi" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="space-y-2"><Label>No. Telepon</Label><Input placeholder="081234567890" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div className="space-y-2"><Label>Alamat</Label><Input placeholder="Jl. Pasar Induk No. 12" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
          <div className="space-y-2"><Label>Catatan</Label><Textarea placeholder="Catatan..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="resize-none" /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button onClick={handleSubmit} disabled={!name.trim()}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
