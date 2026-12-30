import { type JSX } from '@solidjs/web';

interface InfoCardProps {
  title: string;
  children: JSX.Element;
}

export function InfoCard(props: InfoCardProps) {
  return (
    <div class="max-w-3xl mx-auto bg-white rounded-lg border border-[#8B6914]/20 shadow-sm p-6">
      <div class="flex items-start gap-3">
        <div class="flex-shrink-0">
          <svg class="w-5 h-5 text-[#8B6914]" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="flex-1">
          <h4 class="font-medium text-[#3d2e0a] mb-2">{props.title}</h4>
          {props.children}
        </div>
      </div>
    </div>
  );
}

