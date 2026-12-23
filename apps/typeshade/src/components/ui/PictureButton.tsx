import { Button } from '@astryxdesign/core/Button';

interface Props {
  label: string;
  /** What the zoom button says while the whole picture shows, and while it is enlarged. */
  closer?: string;
  whole?: string;
}

/** A quiet button under a picture. The script of the page finds it by its data attribute. */
export function PictureButton({ label, closer, whole }: Props) {
  const role = closer
    ? { 'data-zoom': '', 'data-closer': closer, 'data-whole': whole }
    : { 'data-again': '' };
  return <Button className="ui-button" label={label} variant="secondary" {...role} />;
}
