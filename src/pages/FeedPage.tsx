import { useEffect } from 'react';
import { Alert, Button } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../store';
import { likeChronicle, loadChronicleFeed } from '../store/chronicles';

export function FeedPage({ id }: { id?: number }) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.auth.user);
  const { feed: item, feedMock, pending, error } = useAppSelector(s => s.chronicles);
  const busy = pending.length > 0;
  useEffect(() => { void dispatch(loadChronicleFeed({ id })); }, [dispatch, id, user]);
  if (!item) return <div className="p-3">{error && <Alert variant="danger">{error}</Alert>}</div>;
  const fallback = import.meta.env.BASE_URL + 'media/chronicle_default.mp4';
  const poster = import.meta.env.BASE_URL + 'media/chronicle_default.jpg';
  return <article className="feed-card" key={item.id}>
    <video className="feed-media" autoPlay muted loop playsInline preload="metadata"
      poster={item.imageUrl || poster} src={item.videoUrl || fallback}
      onError={event => {
        const video = event.currentTarget;
        if (!video.src.endsWith('/chronicle_default.mp4')) { video.src = fallback; video.load(); }
      }} />
    {error && <Alert className="feed-status" variant="danger">{error}</Alert>}
    {feedMock && !error && <div className="feed-status">Демонстрационные данные</div>}
    <div className="feed-overlay">
      <section className="feed-copy">
        <h1>{item.name}</h1><p className="description-preview">{item.shortDescription}</p>
        <details><summary>Больше / меньше</summary><p>{item.shortDescription}</p></details>
      </section>
      <aside className="feed-actions" aria-label="Информация о летописи">
        <div className="topic-field"><span>Год авторства</span><strong>{item.authorshipYear}</strong></div>
        <div className="topic-field"><span>Год начала</span><strong>{item.startYear}</strong></div>
        {user && !feedMock ? <button className="like-icon feed-like" disabled={busy} aria-pressed={item.liked}
          aria-label={item.liked ? 'Убрать отметку Нравится' : 'Поставить отметку Нравится'}
          onClick={() => void dispatch(likeChronicle({ id: item.id, value: item.liked ? 0 : 1 }))}>
          <span aria-hidden="true">{item.liked ? '♥' : '♡'}</span><strong>{item.likesCount}</strong>
        </button> : <div className="like-icon"><span aria-hidden="true">♥</span><strong>{item.likesCount}</strong></div>}
        <Button className="action-button next-button" disabled={busy}
          onClick={() => void dispatch(loadChronicleFeed({ id: item.id, next: true }))}>Следующий</Button>
      </aside>
    </div>
  </article>;
}
