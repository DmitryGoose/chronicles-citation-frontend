import { Button, Form } from 'react-bootstrap';

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}
export function YearFilter({ value, onChange, onSubmit, disabled }: Props) {
  return <Form className="year-filter" onSubmit={event => { event.preventDefault(); onSubmit(); }}>
    <Form.Label htmlFor="start-date">Дата начала летописи</Form.Label>
    <Form.Control id="start-date" type="date" min="0001-01-01" max="2100-12-31" value={value}
      disabled={disabled} onChange={event => onChange(event.target.value)} />
    <Button type="submit" disabled={disabled}>Найти</Button>
  </Form>;
}
