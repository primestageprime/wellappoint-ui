import { type JSX } from '@solidjs/web';

interface PaddingSpacerProps {
  children: JSX.Element;
  class?: string;
}

export function PaddingSpacer(props: PaddingSpacerProps) {
  return (
    <div class={`p-4 space-y-2 ${props.class || ''}`}>
      {props.children}
    </div>
  );
}
