import { redirect } from 'next/navigation';
import { AuthPanel } from '@/components/ui/auth-panel';
import { Button } from '@/components/ui/button';
import { auth, signIn } from '@/lib/auth';

export const metadata = {
  title: 'Вход и регистрация',
  robots: { index: false, follow: false },
};

type LoginParams = { mode?: string; error?: string; callbackUrl?: string };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<LoginParams>;
}) {
  const { mode, error, callbackUrl } = await searchParams;
  const register = mode === 'register';
  // Auth.js expands a relative callback URL to an absolute one.
  // Choose only an existing internal destination.
  const destination =
    typeof callbackUrl === 'string' && callbackUrl.endsWith('/profile') ? '/profile' : '/';
  if ((await auth())?.user) redirect(destination);

  async function continueWithGoogle() {
    'use server';
    await signIn('google', { redirectTo: destination });
  }

  return (
    <main className="grid min-h-[75svh] place-items-center bg-gradient-to-br from-blue-50 to-purple-50 px-4 py-10 dark:from-gray-900 dark:to-gray-800">
      <AuthPanel
        heading="h1"
        title={register ? 'Регистрация в Котокоде' : 'Вход в Котокод'}
        description={register
          ? 'Выберите аккаунт Google. Если вы уже играли с ним, откроется ваш профиль.'
          : 'Выберите аккаунт Google, с которым играли раньше. При первом входе создадим профиль.'}
        visual={
          <div className="grid size-full min-h-80 place-items-center bg-gradient-to-br from-blue-600 to-purple-600">
            <span className="text-9xl">🐱</span>
          </div>
        }
      >
        <form action={continueWithGoogle} className="grid gap-4">
          {error && <p role="alert" className="text-sm text-destructive">Не удалось войти. Попробуйте ещё раз или выберите другой аккаунт Google.</p>}
          <Button type="submit" className="h-auto min-h-12 cursor-pointer whitespace-normal text-base">
            Продолжить с Google
          </Button>
        </form>
      </AuthPanel>
    </main>
  );
}
