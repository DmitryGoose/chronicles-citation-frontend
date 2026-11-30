import { useState, type FormEvent } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { errorMessage, http } from '../api/http';
import { setAuthPending, signedIn, useAppDispatch, useAppSelector } from '../store';

export function LoginPage() {
  const [registration, setRegistration] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useAppDispatch();
  const busy = useAppSelector(s => s.auth.pending);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = { username: String(form.get('username')).trim(), password: String(form.get('password')) };
    setError('');
    dispatch(setAuthPending(true));
    try {
      if (registration) await http.post('/api/users/register', payload);
      const { data } = await http.post<{ id: number; username: string }>('/api/users/authenticate', payload);
      dispatch(signedIn({ id: data.id, username: data.username }));
      window.location.hash = '/catalog';
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      dispatch(setAuthPending(false));
    }
  }
  return <><h1>{registration ? 'Регистрация' : 'Вход'}</h1>
    <Form className="panel" onSubmit={submit}>
      <Form.Label htmlFor="username">Имя пользователя</Form.Label>
      <Form.Control id="username" name="username" autoComplete="username" minLength={3} maxLength={100} required disabled={busy} />
      <Form.Label htmlFor="password">Пароль</Form.Label>
      <Form.Control id="password" name="password" type="password" autoComplete={registration ? 'new-password' : 'current-password'}
        minLength={8} maxLength={128} required disabled={busy} />
      {error && <Alert variant="danger">{error}</Alert>}
      <Button type="submit" disabled={busy}>{registration ? 'Зарегистрироваться' : 'Войти'}</Button>
      <Button type="button" variant="link" disabled={busy} onClick={() => {
        setRegistration(!registration); setError('');
      }}>{registration ? 'У меня уже есть аккаунт' : 'Создать аккаунт'}</Button>
    </Form>
  </>;
}
