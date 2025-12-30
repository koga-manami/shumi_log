import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SignOutButton } from "./SignOutButton";

export default async function DashboardPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900">しゅみろぐ</h1>
          <SignOutButton />
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">ようこそ、{session.user?.name}さん</h2>
          <p className="text-gray-600">ログインに成功しました。</p>
          <p className="text-gray-500 text-sm mt-2">メールアドレス: {session.user?.email}</p>
        </div>
      </main>
    </div>
  );
}
