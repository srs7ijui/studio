'use client';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { AuthHandler } from '@/components/AuthHandler';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <title>Financeiro SRS7</title>
        <meta name="description" content="Seu gerenciador de tarefas financeiras" />
      </head>
      <body className="font-body antialiased">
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
