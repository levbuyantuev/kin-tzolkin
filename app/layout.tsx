import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Календарь Цолькин — кин рождения и задача года",
  description:
    "Введите дату рождения, чтобы узнать свой кин по системе Dreamspell (Цолькин) и задачу текущего личного года.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
