import { useEffect } from 'react';
import { Alert, Button, Card } from 'react-bootstrap';
import { SourceImage } from '../components/SourceImage';
import { YearFilter } from '../components/YearFilter';
import { applyDate, setDate, useAppDispatch, useAppSelector } from '../store';
import { loadChronicles, removeChronicle } from '../store/chronicles';

export function CatalogPage({ onOpen }: { onOpen: (id: number) => void }) {
  const dispatch = useAppDispatch();
  const { date, year } = useAppSelector(s => s.filter);
  const { items, error, listMock, pending } = useAppSelector(s => s.chronicles);
  const user = useAppSelector(s => s.auth.user);
  const busy = pending.length > 0;
  useEffect(() => { void dispatch(loadChronicles()); }, [dispatch, year, user]);
  return <>
    <h1>Летописные источники</h1>
    <p>Памятники древнерусского летописания</p>
    <YearFilter value={date} onChange={value => dispatch(setDate(value))} onSubmit={() => {
      dispatch(applyDate());
      if (year === (date ? Number(date.split('-')[0]) : null)) void dispatch(loadChronicles());
    }} disabled={busy} />
    {listMock && <p role="status">Демонстрационные данные</p>}
    {error && <Alert variant="danger">{error}</Alert>}
    <div className="source-grid">{items.map(item => <Card key={item.id}>
      <SourceImage src={item.imageUrl} alt={item.name} />
      <Card.Body>
        <Card.Title>{item.name}</Card.Title>
        {item.likesCount !== undefined && <p aria-label="Количество отметок Нравится">♥ {item.likesCount}</p>}
        <Button disabled={busy} onClick={() => onOpen(item.id)}>Смотреть</Button>
        {item.own && user && <Button className="mt-2" disabled={busy} onClick={() => {
          if (window.confirm('Удалить источник «' + item.name + '»?')) void dispatch(removeChronicle(item.id));
        }}>Удалить</Button>}
      </Card.Body>
    </Card>)}</div>
    {!busy && !error && !items.length && <p role="status">Источники не найдены.</p>}
  </>;
}
