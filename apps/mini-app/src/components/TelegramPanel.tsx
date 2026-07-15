import { useEffect, useState } from 'react';
import { useTelegram } from '../hooks/useTelegram';
import { useWalletAuth } from '../hooks/useWallet';
import { API_URL } from '../config';
import { Button, Card, StatusBadge, truncateAddress } from './ui';

export function TelegramPanel() {
  const { user, initData, platform, colorScheme } = useTelegram();
  const [linkedWallet, setLinkedWallet] = useState<string | null>(null);

  useEffect(() => {
    if (!initData) return;

    fetch(`${API_URL}/api/me`, {
      headers: { Authorization: `tma ${initData}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.linkedWallet) {
          setLinkedWallet(data.linkedWallet);
        }
      })
      .catch(() => undefined);
  }, [initData]);

  return (
    <Card
      title="Telegram"
      action={
        <StatusBadge
          label={initData ? 'Verified SDK' : 'Browser mode'}
          tone={initData ? 'success' : 'warning'}
        />
      }
    >
      {user ? (
        <div className="stack">
          <p className="lead">
            Welcome, <strong>{user.first_name}</strong>
            {user.username ? ` (@${user.username})` : ''}
          </p>
          <dl className="meta-list">
            <div>
              <dt>User ID</dt>
              <dd>{user.id}</dd>
            </div>
            <div>
              <dt>Platform</dt>
              <dd>{platform}</dd>
            </div>
            <div>
              <dt>Theme</dt>
              <dd>{colorScheme}</dd>
            </div>
            {linkedWallet && (
              <div>
                <dt>Linked wallet</dt>
                <dd>{truncateAddress(linkedWallet)}</dd>
              </div>
            )}
          </dl>
        </div>
      ) : (
        <p className="muted">
          Open this app inside Telegram to use init data auth. Browser preview works for UI
          development.
        </p>
      )}
    </Card>
  );
}

export function WalletPanel() {
  const { initData } = useTelegram();
  const {
    address,
    isConnected,
    isConnecting,
    isAuthenticating,
    authError,
    sessionToken,
    hasInjectedProvider,
    hasWalletConnect,
    connectWallet,
    disconnect,
    authenticateWallet,
  } = useWalletAuth(initData);

  return (
    <Card
      title="Wallet Auth"
      action={
        <StatusBadge
          label={sessionToken ? 'Signed in' : isConnected ? 'Connected' : 'Disconnected'}
          tone={sessionToken ? 'success' : isConnected ? 'warning' : 'neutral'}
        />
      }
    >
      <div className="stack">
        {isConnected && address ? (
          <>
            <p className="mono">{truncateAddress(address)}</p>
            {!sessionToken ? (
              <Button onClick={authenticateWallet} disabled={isAuthenticating} fullWidth>
                {isAuthenticating ? 'Signing...' : 'Sign in with wallet'}
              </Button>
            ) : (
              <p className="success-text">Wallet authenticated with backend.</p>
            )}
            <Button variant="ghost" onClick={() => disconnect()} fullWidth>
              Disconnect
            </Button>
          </>
        ) : (
          <>
            <Button
              onClick={() => connectWallet('walletConnect')}
              disabled={isConnecting || !hasWalletConnect}
              fullWidth
            >
              {isConnecting ? 'Connecting...' : 'Connect with WalletConnect'}
            </Button>
            {hasInjectedProvider && (
              <Button
                variant="secondary"
                onClick={() => connectWallet('injected')}
                disabled={isConnecting}
                fullWidth
              >
                Connect browser wallet
              </Button>
            )}
          </>
        )}
        {authError && <p className="error-text">{authError}</p>}
        {!hasWalletConnect && (
          <p className="error-text">
            WalletConnect project ID missing. Add `VITE_WALLETCONNECT_PROJECT_ID` in Vercel/.env
            then redeploy.
          </p>
        )}
        <p className="muted small">
          Telegram ke andar MetaMask extension nahi hota. Mobile pe WalletConnect use karo, aur
          wallet mein Conflux eSpace Testnet (chain 71) select karo. Sign-in backend API pe depend
          karta hai — Vercel pe public `VITE_API_URL` set karna zaroori hai.
        </p>
      </div>
    </Card>
  );
}
