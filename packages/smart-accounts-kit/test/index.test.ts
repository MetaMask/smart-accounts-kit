import type { Address } from 'viem';
import { describe, it, expect, expectTypeOf } from 'vitest';

import { ROOT_AUTHORITY, ScopeType, createDelegation } from '../src';
import type {
  CreateDelegationOptions,
  CreateOpenDelegationOptions,
  Erc20PeriodicScopeConfig,
  Erc20StreamingScopeConfig,
  Erc20TransferScopeConfig,
  Erc721ScopeConfig,
  FunctionCallScopeConfig,
  NativeTokenPeriodicScopeConfig,
  NativeTokenStreamingScopeConfig,
  NativeTokenTransferScopeConfig,
  OwnershipScopeConfig,
  ScopeConfig,
  SmartAccountsEnvironment,
} from '../src';

const mockAddress: Address = '0x1234567890123456789012345678901234567890';
const mockDelegate: Address = '0x0987654321098765432109876543210987654321';

const environment = {
  caveatEnforcers: {
    ValueLteEnforcer: mockAddress,
    ERC20TransferAmountEnforcer: mockAddress,
  },
} as unknown as SmartAccountsEnvironment;

describe('scope config type exports', () => {
  it('exports ScopeConfig as the scope type accepted by createDelegation and createOpenDelegation', () => {
    expectTypeOf<
      NonNullable<CreateDelegationOptions['scope']>
    >().toEqualTypeOf<ScopeConfig>();
    expectTypeOf<
      NonNullable<CreateOpenDelegationOptions['scope']>
    >().toEqualTypeOf<ScopeConfig>();
  });

  it('exports a config type for each scope type that is assignable to ScopeConfig', () => {
    const erc20Transfer: Erc20TransferScopeConfig = {
      type: ScopeType.Erc20TransferAmount,
      tokenAddress: mockAddress,
      maxAmount: 100n,
    };
    const erc20Streaming: Erc20StreamingScopeConfig = {
      type: ScopeType.Erc20Streaming,
      tokenAddress: mockAddress,
      initialAmount: 1n,
      maxAmount: 100n,
      amountPerSecond: 1n,
      startTime: 1,
    };
    const erc20Periodic: Erc20PeriodicScopeConfig = {
      type: ScopeType.Erc20PeriodTransfer,
      tokenAddress: mockAddress,
      periodAmount: 100n,
      periodDuration: 3600,
      startDate: 1,
    };
    const nativeTokenTransfer: NativeTokenTransferScopeConfig = {
      type: ScopeType.NativeTokenTransferAmount,
      maxAmount: 100n,
    };
    const nativeTokenStreaming: NativeTokenStreamingScopeConfig = {
      type: ScopeType.NativeTokenStreaming,
      initialAmount: 1n,
      maxAmount: 100n,
      amountPerSecond: 1n,
      startTime: 1,
    };
    const nativeTokenPeriodic: NativeTokenPeriodicScopeConfig = {
      type: ScopeType.NativeTokenPeriodTransfer,
      periodAmount: 100n,
      periodDuration: 3600,
      startDate: 1,
    };
    const erc721: Erc721ScopeConfig = {
      type: ScopeType.Erc721Transfer,
      tokenAddress: mockAddress,
      tokenId: 1n,
    };
    const ownership: OwnershipScopeConfig = {
      type: ScopeType.OwnershipTransfer,
      contractAddress: mockAddress,
    };
    const functionCall: FunctionCallScopeConfig = {
      type: ScopeType.FunctionCall,
      targets: [mockAddress],
      selectors: ['0xa9059cbb'],
    };

    const scopes: ScopeConfig[] = [
      erc20Transfer,
      erc20Streaming,
      erc20Periodic,
      nativeTokenTransfer,
      nativeTokenStreaming,
      nativeTokenPeriodic,
      erc721,
      ownership,
      functionCall,
    ];

    expect(scopes.map(({ type }) => type)).to.deep.equal(
      Object.values(ScopeType),
    );
  });

  it('creates a delegation from a scope typed with an exported scope config type', () => {
    const scope: Erc20TransferScopeConfig = {
      type: ScopeType.Erc20TransferAmount,
      tokenAddress: mockAddress,
      maxAmount: 100n,
    };

    const delegation = createDelegation({
      environment,
      scope,
      to: mockDelegate,
      from: mockAddress,
    });

    expect(delegation.delegate).to.equal(mockDelegate);
    expect(delegation.delegator).to.equal(mockAddress);
    expect(delegation.authority).to.equal(ROOT_AUTHORITY);
    expect(delegation.caveats).to.have.length(2);
  });
});
