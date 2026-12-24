import { IconButton } from '@astryxdesign/core/IconButton';

/** Strokes on a 24 unit grid. A second set shows while the picture is enlarged. */
const ICONS = {
  again: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5'],
  zoom: ['M4 11a7 7 0 1 0 14 0 7 7 0 1 0-14 0', 'm20 20-4-4', 'M8 11h6', 'M11 8v6'],
  whole: ['M4 11a7 7 0 1 0 14 0 7 7 0 1 0-14 0', 'm20 20-4-4', 'M8 11h6'],
  help: ['M9 9a3 3 0 1 1 4.5 2.6c-.9.5-1.5 1.2-1.5 2.4', 'M12 17.5v.01'],
};

function Strokes({ of, ...rest }: { of: keyof typeof ICONS; className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20" {...rest}>
      {ICONS[of].map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

interface Props {
  kind: 'again' | 'zoom' | 'help';
  label: string;
  /** What the zoom button says while the picture is enlarged. */
  whole?: string;
  /** The id of the note that the help button opens. */
  opens?: string;
}

/** An icon over a picture. The script of the page finds it by its data attribute. */
export function PictureButton({ kind, label, whole, opens }: Props) {
  const role = {
    again: { title: label, 'data-again': '' },
    zoom: { title: label, 'data-zoom': '', 'data-closer': label, 'data-whole': whole },
    help: { title: label, 'data-help': '', popoverTarget: opens },
  }[kind];
  return (
    <IconButton
      className="ui-button"
      label={label}
      variant="secondary"
      icon={
        kind === 'zoom' ? (
          <>
            <Strokes of="zoom" className="when-whole" />
            <Strokes of="whole" className="when-close" />
          </>
        ) : (
          <Strokes of={kind} />
        )
      }
      {...role}
    />
  );
}
