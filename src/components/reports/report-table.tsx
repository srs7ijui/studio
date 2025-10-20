'use client';

import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import type { Note } from '@/lib/types';
import { format, parseISO } from 'date-fns';

interface ReportTableProps {
  notes: Note[];
  month: number;
  year: number;
}

const ReportTable: React.FC<ReportTableProps> = ({ notes, month, year }) => {
  const monthName = new Date(year, month - 1).toLocaleString('pt-BR', { month: 'long' });
  const formattedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);

  if (notes.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground p-8">
        Nenhuma tarefa concluída para {formattedMonth} de {year}.
      </div>
    );
  }

  return (
    <div className="p-4">
       <h2 className="text-xl font-bold text-center mb-4">Relatório Financeiro - {formattedMonth} de {year}</h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[150px] md:w-[200px]">Título da Tarefa</TableHead>
            <TableHead className="text-xs">Data de Agendamento</TableHead>
            <TableHead className="text-xs">Data de Conclusão</TableHead>
            <TableHead className="text-center">Checklist</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {notes.map(note => (
            <TableRow key={note.id}>
              <TableCell className="font-medium">{note.title}</TableCell>
              <TableCell className="text-xs">{format(parseISO(note.scheduledDate + 'T12:00:00Z'), 'dd/MM/yyyy')}</TableCell>
              <TableCell className="text-xs">{note.completedAt ? format(parseISO(note.completedAt), 'dd/MM/yy HH:mm') : '-'}</TableCell>
              <TableCell>
                {note.checklist.length > 0 ? (
                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value={`item-${note.id}`}>
                      <AccordionTrigger className="text-sm py-2">
                        Ver Itens ({note.checklist.filter(i => i.isCompleted).length}/{note.checklist.length})
                      </AccordionTrigger>
                      <AccordionContent>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Item</TableHead>
                              <TableHead>Ref.</TableHead>
                              <TableHead className="text-xs">Concluído em</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {note.checklist.map(item => (
                              <TableRow key={item.id}>
                                <TableCell>{item.text}</TableCell>
                                <TableCell className="break-all">{item.reference || '-'}</TableCell>
                                <TableCell className="text-xs">{item.completedAt ? format(parseISO(item.completedAt), 'dd/MM/yyyy') : '-'}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                ) : (
                  <span className="text-muted-foreground">N/A</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default ReportTable;
