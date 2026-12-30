import { type JSX } from '@solidjs/web';

interface HeaderCardProps {
  children: JSX.Element;
  class?: string;
}

export function HeaderCard(props: HeaderCardProps) {
  return (
    <div class={`bg-background shadow-lg rounded-t-lg my-4 py-4 outline-t outline-primary/20 ${props.class || ''}`}>
      {props.children}
    </div>
  );
}
