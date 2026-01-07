"use client";

import Menu from "./Menu";

interface HeaderProps {
  title?: string;
}

export default function Header({ title = "log" }: HeaderProps) {
  return (
    <header className="bg-yellow-100 border-b border-yellow-200">
      <div className="max-w-7xl mx-auto py-3 px-4 flex items-center justify-between">
        <Menu />
        <h1 className="text-xl font-bold text-gray-800">{title}</h1>
        <div className="w-10"></div>
      </div>
    </header>
  );
}
