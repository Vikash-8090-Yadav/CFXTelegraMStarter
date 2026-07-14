import { FormEvent, useEffect, useState } from 'react';
import { useAccount } from 'wagmi';
import { useContract } from '../hooks/useWallet';
import { Button, Card, StatusBadge, truncateAddress } from './ui';

export function ContractPanel() {
  const { address } = useAccount();
  const { contractState, isLoading, isWriting, error, fetchGreeting, setGreeting, isConfigured } =
    useContract();
  const [newGreeting, setNewGreeting] = useState('');

  useEffect(() => {
    if (isConfigured) {
      fetchGreeting();
    }
  }, [fetchGreeting, isConfigured]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!newGreeting.trim()) return;
    await setGreeting(newGreeting.trim());
    setNewGreeting('');
  };

  return (
    <Card
      title="Smart Contract"
      action={
        <StatusBadge
          label={isConfigured ? 'eSpace' : 'Not deployed'}
          tone={isConfigured ? 'success' : 'warning'}
        />
      }
    >
      <div className="stack">
        {!isConfigured ? (
          <p className="muted">
            Deploy the sample <code>Greeting</code> contract and set{' '}
            <code>VITE_GREETING_CONTRACT_ADDRESS</code> in your env.
          </p>
        ) : isLoading ? (
          <p className="muted">Loading on-chain greeting...</p>
        ) : contractState ? (
          <>
            <blockquote className="greeting">{contractState.greeting}</blockquote>
            <dl className="meta-list">
              <div>
                <dt>Contract</dt>
                <dd>{truncateAddress(contractState.contractAddress)}</dd>
              </div>
              <div>
                <dt>Owner</dt>
                <dd>{truncateAddress(contractState.owner)}</dd>
              </div>
            </dl>
          </>
        ) : null}

        {error && <p className="error-text">{error}</p>}

        {isConfigured && (
          <form className="stack" onSubmit={handleSubmit}>
            <label className="field">
              <span>New greeting</span>
              <input
                value={newGreeting}
                onChange={(event) => setNewGreeting(event.target.value)}
                placeholder="Hello Conflux!"
                disabled={!address || isWriting}
              />
            </label>
            <Button type="submit" disabled={!address || isWriting || !newGreeting.trim()} fullWidth>
              {isWriting ? 'Sending tx...' : 'Update on-chain'}
            </Button>
            {!address && (
              <p className="muted small">Connect a wallet to send transactions.</p>
            )}
          </form>
        )}
      </div>
    </Card>
  );
}
