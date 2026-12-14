import { useEffect, useState } from 'react';
import { Alert, Container, Nav, Navbar, Spinner } from 'react-bootstrap';
import { CatalogPage } from './pages/CatalogPage';
import { FeedPage } from './pages/FeedPage';
import { AddPage } from './pages/AddPage';
import { LoginPage } from './pages/LoginPage';
import { setAuthPending, signedOut, useAppDispatch, useAppSelector } from './store';
import { chroniclesSlice } from './store/chronicles';
import { errorMessage, http } from './api/http';

const pages = import.meta.env.MODE === 'pages';

function readRoute() {
  const [path, query] = window.location.hash.slice(1).split('?');
  const id = Number(new URLSearchParams(query).get('id'));
  return { page: pages && path !== '/feed' ? 'catalog' : path.slice(1) || 'catalog', id: Number.isInteger(id) && id > 0 ? id : undefined };
}
export default function App() {
  const [wide, setWide] = useState(false);
  const [route, setRoute] = useState(readRoute);
  const [logoutError, setLogoutError] = useState('');
  const dispatch = useAppDispatch();
  const { user, pending: authPending } = useAppSelector(s => s.auth);
  const busy = useAppSelector(s => s.chronicles.pending.length > 0) || authPending;
  useEffect(() => {
    const update = () => { setRoute(readRoute()); dispatch(chroniclesSlice.actions.clearError()); setLogoutError(''); };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, [dispatch]);
  async function logout() {
    setLogoutError('');
    dispatch(setAuthPending(true));
    try {
      await http.post('/api/users/logout');
      dispatch(chroniclesSlice.actions.resetChronicles());
      dispatch(signedOut());
      window.location.hash = '/catalog';
    } catch (error) {
      setLogoutError(errorMessage(error));
    } finally {
      dispatch(setAuthPending(false));
    }
  }
  const open = (id: number) => { window.location.hash = '/feed?id=' + id; };
  return <div className={wide ? "adaptive" : "compact"}>
    <button type="button" className="layout-switch" aria-pressed={wide}
      aria-label="Широкий режим" title={wide ? "Мобильный вид" : "Широкий режим"}
      onClick={() => setWide(!wide)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        {wide ? <rect x="6" y="2" width="12" height="20" rx="2" /> : <path d="M3 5h18v14H3z M9 9l-3 3 3 3m6-6 3 3-3 3" />}
      </svg>
    </button>
    <Container as="main" aria-busy={busy} className={'mobile-page ' + (route.page === 'feed' ? 'feed-page' : 'content-page')}>
      {logoutError && <Alert variant="danger">{logoutError}</Alert>}
      {route.page === 'feed' ? <FeedPage id={route.id} /> :
        route.page === 'login' && !user ? <LoginPage /> :
        route.page === 'add' && user ? <AddPage /> : <CatalogPage onOpen={open} />}
    </Container>
    <Navbar fixed="bottom" className="bottom-nav">
      <Nav>
        <Nav.Link disabled={busy} active={route.page === 'feed'} href="#/feed">Лента</Nav.Link>
        <Nav.Link disabled={busy || !user} active={route.page === 'add' && !!user} href="#/add">Добавление</Nav.Link>
        <Nav.Link disabled={busy} active={route.page === 'catalog'} href="#/catalog">Плитка</Nav.Link>
        {user ? <Nav.Link as="button" disabled={busy} onClick={logout}>Выход</Nav.Link> :
          <Nav.Link disabled={busy || pages} active={route.page === 'login'} href="#/login">Вход</Nav.Link>}
      </Nav>
    </Navbar>
    {busy && <div className="request-overlay" role="status" aria-label="Загрузка"><Spinner animation="border" /></div>}
  </div>;
}
