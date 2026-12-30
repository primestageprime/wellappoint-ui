import { type JSX } from '@solidjs/web';

interface ActionButtonsProps {
  children?: JSX.Element;
  class?: string;
}

export function ActionButtons(props: ActionButtonsProps) {
  return (
    <div class={`flex gap-4 ${props.class || ''}`}>
      {props.children}
    </div>
  );
}
