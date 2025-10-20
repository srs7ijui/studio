'use client';

import { useState, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FileText, Printer } from 'lucide-react';
import type { Note } from '@/lib/types';
import { getMonth, getYear, parseISO } from 'date-fns';
import ReportTable from './report-table';
import { useReactToPrint } from 'react-to-print';

interface ReportDialogProps {
  notes: Note[];
}

export default function ReportDialog({ notes }: ReportDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  const componentToPrintRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    content: () => componentToPrintRef.current,
    documentTitle: `Relatorio-Financeiro-${selectedMonth}-${selectedYear}`,
  });

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      if (note.status !== 'Concluído' || !note.completedAt) {
        return false;
      }
      const completedDate = parseISO(note.completedAt);
      const noteYear = getYear(completedDate);
      const noteMonth = getMonth(completedDate) + 1;
      return noteYear === selectedYear && noteMonth === selectedMonth;
    });
  }, [notes, selectedYear, selectedMonth]);

  const years = useMemo(() => {
    const yearsSet = new Set(
      notes
        .filter(n => n.completedAt)
        .map(n => getYear(parseISO(n.completedAt!)))
    );
    const startYear = Math.min(...Array.from(yearsSet), currentYear);
    const endYear = currentYear;
    const yearsArray = [];
    for (let i = endYear; i >= startYear; i--) {
      yearsArray.push(i);
    }
    return yearsArray;
  }, [notes, currentYear]);

  const months = [
    { value: 1, label: 'Janeiro' }, { value: 2, label: 'Fevereiro' },
    { value: 3, label: 'Março' }, { value: 4, label: 'Abril' },
    { value: 5, label: 'Maio' }, { value: 6, label: 'Junho' },
    { value: 7, label: 'Julho' }, { value: 8, label: 'Agosto' },
    { value: 9, label: 'Setembro' }, { value: 10, label: 'Outubro' },
    { value: 11, label: 'Novembro' }, { value: 12, label: 'Dezembro' },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <FileText className="mr-2 h-4 w-4" />
          Relatórios
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Gerar Relatório de Tarefas Concluídas</DialogTitle>
          <DialogDescription>
            Selecione o mês e o ano para gerar o relatório.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center space-x-2 py-4">
          <Select
            value={String(selectedMonth)}
            onValueChange={(value) => setSelectedMonth(Number(value))}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Mês" />
            </SelectTrigger>
            <SelectContent>
              {months.map(month => (
                <SelectItem key={month.value} value={String(month.value)}>
                  {month.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={String(selectedYear)}
            onValueChange={(value) => setSelectedYear(Number(value))}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Ano" />
            </SelectTrigger>
            <SelectContent>
              {years.map(year => (
                <SelectItem key={year} value={String(year)}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1 overflow-auto">
           <div ref={componentToPrintRef}>
             <ReportTable notes={filteredNotes} month={selectedMonth} year={selectedYear} />
           </div>
        </div>
        
        <DialogFooter>
          <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Salvar como PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
