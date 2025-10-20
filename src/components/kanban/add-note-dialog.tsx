'use client';

import type { FC, ReactNode } from 'react';
import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar as CalendarIcon, Plus, Trash2 } from 'lucide-react';
import type { Note } from '@/lib/types';
import { useToast } from "@/hooks/use-toast"
import { ScrollArea } from '@/components/ui/scroll-area';

interface AddNoteDialogProps {
  addNote: (note: Omit<Note, 'id' | 'columnId' | 'userId'>) => void;
  children: ReactNode;
}

const noteSchema = z.object({
  title: z.string().min(3, { message: 'O título deve ter pelo menos 3 caracteres.' }),
  description: z.string().optional(),
  scheduledDate: z.date({ required_error: 'A data de agendamento é obrigatória.' }),
  checklist: z.array(z.object({
    text: z.string().min(1, { message: 'O item da checklist não pode ser vazio.' }),
  })),
  color: z.string().optional(),
});

type NoteFormData = z.infer<typeof noteSchema>;

const AddNoteDialog: FC<AddNoteDialogProps> = ({ children, addNote }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<NoteFormData>({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      title: '',
      description: '',
      checklist: [],
      color: '#FFFF00', // Default color
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "checklist",
  });

  const onSubmit = (data: NoteFormData) => {
    const newNote: Omit<Note, 'id' | 'columnId' | 'userId'> = {
      ...data,
      scheduledDate: format(data.scheduledDate, 'yyyy-MM-dd'),
      checklist: data.checklist.map(item => ({
        ...item,
        id: `cl-${Date.now()}-${Math.random()}`,
        isCompleted: false,
        createdAt: new Date().toISOString(),
      })),
      createdAt: new Date().toISOString(),
      status: 'A Fazer',
      color: data.color || '#FFFF00',
    };
    
    addNote(newNote);

    toast({
      title: "Nota criada com sucesso!",
      description: `A nota "${data.title}" foi adicionada.`,
    });
    form.reset();
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px] md:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl">Criar Nova Nota</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Pagar fatura do cartão" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição (Opcional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Adicione mais detalhes sobre a nota..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="scheduledDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Data de Agendamento</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value ? (
                            format(field.value, "PPP", { locale: ptBR })
                          ) : (
                            <span>Escolha uma data</span>
                          )}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date(new Date().setDate(new Date().getDate() - 1))}
                        initialFocus
                        locale={ptBR}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <FormLabel>Checklist</FormLabel>
               <ScrollArea className="h-40 w-full rounded-md border p-4">
                  {fields.map((field, index) => (
                    <FormField
                      key={field.id}
                      control={form.control}
                      name={`checklist.${index}.text`}
                      render={({ field }) => (
                        <FormItem className="mb-2">
                          <div className="flex items-center gap-2">
                            <FormControl>
                              <Input placeholder={`Item ${index + 1}`} {...field} />
                            </FormControl>
                            <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
               </ScrollArea>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => append({ text: '' })}
              >
                <Plus className="mr-2 h-4 w-4" />
                Adicionar item à checklist
              </Button>
            </div>

            <DialogFooter className="pt-4">
              <DialogClose asChild>
                <Button type="button" variant="secondary">Cancelar</Button>
              </DialogClose>
              <Button type="submit">Salvar Nota</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddNoteDialog;
