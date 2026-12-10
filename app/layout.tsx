import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudyAgent — учебный помощник",
  description: "ИИ-помощник для домашних заданий и учебных материалов."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}