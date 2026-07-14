import { ContractPanel } from './components/ContractPanel';
import { TelegramPanel, WalletPanel } from './components/TelegramPanel';
import { useTelegram } from './hooks/useTelegram';

export default function App() {
  const { themeParams } = useTelegram();

  const style = {
    '--tg-bg': themeParams.bg_color ?? '#1a1a2e',
    '--tg-text': themeParams.text_color ?? '#f5f5f5',
    '--tg-hint': themeParams.hint_color ?? '#9aa0b4',
    '--tg-button': themeParams.button_color ?? '#4f8cff',
    '--tg-button-text': themeParams.button_text_color ?? '#ffffff',
    '--tg-secondary-bg': themeParams.secondary_bg_color ?? '#252545',
  } as React.CSSProperties;

  return (
    <div className="app" style={style}>
      <header className="hero">
        <p className="eyebrow">CFX Telegram Starter</p>
        <h1>Conflux Mini App</h1>
        <p className="subtitle">
          Telegram SDK, wallet auth, smart contracts, backend API, and mobile-first UI — ready to
          extend.
        </p>
      </header>

      <main className="content">
        <TelegramPanel />
        <WalletPanel />
        <ContractPanel />
      </main>

      <footer className="footer">
        <p>Conflux eSpace · Telegram Mini Apps · React + Vite</p>
      </footer>
    </div>
  );
}
