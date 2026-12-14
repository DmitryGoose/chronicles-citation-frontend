import { useEffect, useState, type FormEvent } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { mediaSource } from '../api/http';
import { SourceImage } from '../components/SourceImage';
import { useAppDispatch, useAppSelector } from '../store';
import { createChronicle, loadChronicleDraft, publishChronicle } from '../store/chronicles';

export function AddPage() {
  const dispatch = useAppDispatch();
  const { draft, error, pending } = useAppSelector(s => s.chronicles);
  const busy = pending.length > 0;
  useEffect(() => { void dispatch(loadChronicleDraft()); }, [dispatch]);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!image || draft) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image, draft]);
  useEffect(() => { if (draft) setImage(null); }, [draft]);
  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const image = form.get('image');
    const video = form.get('video');
    if (image instanceof File && image.size && video instanceof File && video.size) {
      void dispatch(createChronicle({ name: String(form.get('name')).trim(), image, video }));
    }
  }
  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    const form = new FormData(event.currentTarget);
    const result = await dispatch(publishChronicle({ id: draft.id, payload: {
      short_description: String(form.get('description')).trim(), authorship_year: Number(form.get('authorship')),
      start_year: Number(form.get('start')),
    } }));
    if (publishChronicle.fulfilled.match(result)) window.location.hash = '/catalog';
  }
  return <>
    <h1>Добавление источника</h1>
    {error && <Alert variant="danger">{error}</Alert>}
    {draft ? <Form className="panel" onSubmit={publish} key={draft.id}>
      <h2>{draft.name}</h2>
      <div className="draft-image"><SourceImage src={mediaSource(draft.image_url)} alt={draft.name} /></div>
      <Form.Label htmlFor="description">Краткое описание</Form.Label>
      <Form.Control id="description" name="description" as="textarea" defaultValue={draft.short_description ?? ''} required disabled={busy} />
      <Form.Label htmlFor="authorship">Год авторства</Form.Label>
      <Form.Control id="authorship" name="authorship" type="number" min={1} max={2100} defaultValue={draft.authorship_year ?? ''} required disabled={busy} />
      <Form.Label htmlFor="start">Год начала</Form.Label>
      <Form.Control id="start" name="start" type="number" min={1} max={2100} defaultValue={draft.start_year ?? ''} required disabled={busy} />
      <Button type="submit" disabled={busy}>Опубликовать</Button>
    </Form> : <Form className="panel" onSubmit={create}>
      <Form.Label htmlFor="name">Название</Form.Label>
      <Form.Control id="name" name="name" maxLength={255} required disabled={busy} />
      <Form.Label htmlFor="image">Изображение</Form.Label>
      <Form.Control id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp"
        onChange={event => setImage((event.target as HTMLInputElement).files?.[0] ?? null)}
        required disabled={busy} />
      {preview && <div className="draft-image mb-3">
        <img src={preview} alt="Предпросмотр выбранного изображения" />
      </div>}
      <Form.Label htmlFor="video">Короткое видео</Form.Label>
      <Form.Control id="video" name="video" type="file" accept="video/mp4,video/webm" required disabled={busy} />
      <Button type="submit" disabled={busy}>Далее</Button>
    </Form>}
  </>;
}
