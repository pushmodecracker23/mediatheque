import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";
import { Panel } from "@/shared/ui/Panel";
import type { Book } from "../api/schemas";
import { BookForm } from "../components/BookForm";

export default function AdminPage() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  function handleCreated(book: Book) {
    setOpen(false);
    toast.success(`« ${book.title} » a été ajouté au catalogue.`);
    void navigate(`/catalogue/${book.id}`);
  }

  return (
    <Panel title="Administration">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="w-fit">Nouveau livre</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau livre</DialogTitle>
            <DialogDescription>Ajoutez un livre au catalogue de la médiathèque.</DialogDescription>
          </DialogHeader>
          <BookForm onCreated={handleCreated} />
        </DialogContent>
      </Dialog>
    </Panel>
  );
}
