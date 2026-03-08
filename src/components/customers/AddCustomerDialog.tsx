import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Customer } from "@/lib/mock-data";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (customer: Customer) => void;
}

export default function AddCustomerDialog({ open, onOpenChange, onAdd }: Props) {
  const [name, setName] = useState("");
  const [alias, setAlias] = useState("");
  const [address, setAddress] = useState("");
  const [pic, setPic] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = () => {
    if (!name.trim()) return;
    onAdd({
      id: `cust-${Date.now()}`,
      name: name.trim(),
      alias: alias.trim() || name.trim().slice(0, 6).toUpperCase(),
      address: address.trim(),
      pic: pic.trim(),
      phone: phone.trim(),
      notes: notes.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setName(""); setAlias(""); setAddress(""); setPic(""); setPhone(""); setNotes("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Customer Baru</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nama Customer *</Label>
              <Input placeholder="RSPI Bintaro" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Alias</Label>
              <Input placeholder="RSPI-B" value={alias} onChange={(e) => setAlias(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Alamat</Label>
            <Textarea placeholder="Alamat lengkap..." value={address} onChange={(e) => setAddress(e.target.value)} rows={2} className="resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>PIC</Label>
              <Input placeholder="Nama PIC" value={pic} onChange={(e) => setPic(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Telepon</Label>
              <Input placeholder="021-xxxx" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Catatan</Label>
            <Input placeholder="Catatan tambahan..." value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button onClick={handleSubmit} disabled={!name.trim()}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
