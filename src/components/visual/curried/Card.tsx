import { type JSX } from '@solidjs/web';
import { PaddingSpacer } from '../base';

interface CardProps {
  children: JSX.Element;
  class?: string;
}

export function Card(props: CardProps) {
  return (
    <div class={`bg-background shadow-lg rounded-lg mb-3 ${props.class || ''}`}>
      <PaddingSpacer>
        {props.children}
      </PaddingSpacer>
    </div>
  );
}
