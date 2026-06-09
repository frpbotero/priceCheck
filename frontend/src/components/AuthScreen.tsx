import { FormEvent, useState } from 'react';
import { LockKeyhole, Mail, ShoppingBasket } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { useToast } from './ui/Toast';

type AuthMode = 'sign-in' | 'sign-up';

export default function AuthScreen() {
 const { notify } = useToast();
 const [mode, setMode] = useState<AuthMode>('sign-in');
 const [email, setEmail] = useState('');
 const [password, setPassword] = useState('');
 const [submitting, setSubmitting] = useState(false);
 const [error, setError] = useState<string | null>(null);

 const isSignUp = mode === 'sign-up';

 const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
 event.preventDefault();
 setError(null);

 if (!isSupabaseConfigured) {
 setError('Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para habilitar o login.');
 return;
 }

 setSubmitting(true);
 const credentials = { email: email.trim(), password };
 const { data, error: authError } = isSignUp
 ? await supabase.auth.signUp(credentials)
 : await supabase.auth.signInWithPassword(credentials);
 setSubmitting(false);

 if (authError) {
 setError(authError.message);
 return;
 }

 if (isSignUp && !data.session) {
 notify('Conta criada. Verifique seu e-mail para confirmar o acesso.', 'success');
 setMode('sign-in');
 return;
 }

 notify(isSignUp ? 'Conta criada.' : 'Login realizado com sucesso.', 'success');
 };

 return (
 <main className="min-h-screen bg-background text-on-surface flex items-center justify-center px-5 py-10">
 <section className="w-full max-w-sm">
 <div className="mb-8">
 <div className="w-14 h-14 rounded-2xl bg-primary text-on-primary flex items-center justify-center shadow-sm mb-5">
 <ShoppingBasket size={26} />
 </div>
 <h1 className="text-3xl font-extrabold tracking-tight text-on-background">
 PriceCheck
 </h1>
 <p className="text-sm text-outline mt-2">
 Faça login para sincronizar suas listas, economias e alertas de preço.
 </p>
 </div>

 <form
 onSubmit={handleSubmit}
 className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-sm p-5 space-y-4"
 >
 <div className="grid grid-cols-2 gap-2 bg-surface-container-low rounded-xl p-1">
 <button
 type="button"
 onClick={() => {
 setMode('sign-in');
 setError(null);
 }}
 className={`rounded-lg py-2 text-sm font-bold transition-colors ${
 !isSignUp
 ? 'bg-primary text-on-primary shadow-sm'
 : 'text-outline hover:text-on-surface'
 }`}
 >
 Entrar
 </button>
 <button
 type="button"
 onClick={() => {
 setMode('sign-up');
 setError(null);
 }}
 className={`rounded-lg py-2 text-sm font-bold transition-colors ${
 isSignUp
 ? 'bg-primary text-on-primary shadow-sm'
 : 'text-outline hover:text-on-surface'
 }`}
 >
 Criar conta
 </button>
 </div>

 <label className="block">
 <span className="text-xs font-bold text-outline uppercase tracking-wider">
 E-mail
 </span>
 <span className="mt-2 flex items-center gap-3 rounded-xl border border-outline-variant/40 bg-background px-3 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
 <Mail size={18} className="text-slate-400" />
 <input
 value={email}
 onChange={(event) => setEmail(event.target.value)}
 type="email"
 required
 autoComplete="email"
 className="h-12 w-full bg-transparent outline-none text-sm font-medium text-on-surface"
 placeholder="voce@exemplo.com"
 />
 </span>
 </label>

 <label className="block">
 <span className="text-xs font-bold text-outline uppercase tracking-wider">
 Senha
 </span>
 <span className="mt-2 flex items-center gap-3 rounded-xl border border-outline-variant/40 bg-background px-3 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
 <LockKeyhole size={18} className="text-slate-400" />
 <input
 value={password}
 onChange={(event) => setPassword(event.target.value)}
 type="password"
 required
 minLength={6}
 autoComplete={isSignUp ? 'new-password' : 'current-password'}
 className="h-12 w-full bg-transparent outline-none text-sm font-medium text-on-surface"
 placeholder="No mínimo 6 caracteres"
 />
 </span>
 </label>

 {error && (
 <p className="rounded-xl bg-error-container px-3 py-2 text-sm font-medium text-on-error-container">
 {error}
 </p>
 )}

 {!isSupabaseConfigured && (
 <p className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-800">
 Autenticação Supabase não configurada. Preencha `frontend/.env` a partir de `.env.example`.
 </p>
 )}

 <button
 type="submit"
 disabled={submitting}
 className="w-full h-12 rounded-xl bg-primary text-on-primary font-bold shadow-sm hover:bg-primary-container transition-colors disabled:cursor-not-allowed disabled:opacity-60"
 >
 {submitting ? 'Aguarde...' : isSignUp ? 'Criar conta' : 'Entrar'}
 </button>
 </form>
 </section>
 </main>
 );
}
