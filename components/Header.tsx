import { auth } from '@/lib/auth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { UserMenu } from '@/components/UserMenu';

export async function Header() {
  const session = await auth();

  return (
    <header className="border-b">
      <div className="container mx-auto flex min-h-16 flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="text-xl font-bold">
          Котокод
        </Link>

        <nav className="flex items-center gap-4">
          {session?.user ? (
            <UserMenu user={session.user} />
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="ghost" asChild>
                <Link className="cursor-pointer" href="/login">Войти</Link>
              </Button>
              <Button asChild>
                <Link className="cursor-pointer" href="/login?mode=register">Зарегистрироваться</Link>
              </Button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
