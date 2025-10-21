'use client';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { AuthHandler } from '@/components/AuthHandler';
import { poppins } from '@/app/fonts'; // Importa a fonte
import { cn } from '@/lib/utils';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <title>Financeiro SRS7</title>
        <meta name="description" content="Seu gerenciador de tarefas financeiras" />
      </head>
      <body className={cn("font-sans antialiased", poppins.variable)}>
        <FirebaseClientProvider>
          <AuthHandler>
            {children}
          </AuthHandler>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
