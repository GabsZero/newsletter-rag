'use client';

import { useState } from 'react';
import { Chat } from './components/chat';
import { NewslettersView } from './components/newsletters-view';

type Tab = 'chat' | 'newsletters';

export default function Page() {
  const [tab, setTab] = useState<Tab>('chat');

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <nav className="flex items-center gap-1 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-6 py-3 flex-shrink-0">
        <span className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mr-4">
          NewsletterRAG
        </span>
          <TabButton active={tab === 'chat'} onClick={() => setTab('chat')}>
          Chat
        </TabButton>
        <TabButton active={tab === 'newsletters'} onClick={() => setTab('newsletters')}>
          Newsletters
        </TabButton>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {tab === 'chat' ? <Chat /> : <NewslettersView />}
      </div>
    </div>
  );
}

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function TabButton({ active, onClick, children }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-md text-base font-medium transition-colors ${
        active
          ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
          : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
      }`}
    >
      {children}
    </button>
  );
}
