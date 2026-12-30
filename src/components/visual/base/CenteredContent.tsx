import { type JSX } from '@solidjs/web';

interface CenteredContentProps {
  children: JSX.Element;
  class?: string;
}

export function CenteredContent(props: CenteredContentProps) {
  return (
    <div class={`flex flex-col items-center text-center p-3 ${props.class || ''}`}>
      {props.children}
    </div>
  );
}
