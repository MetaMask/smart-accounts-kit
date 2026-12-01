import type { Account, Hex } from 'viem';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type {
  x402DelegationProviderConfig,
  PaymentRequirements,
} from '../../src/experimental/x402DelegationProvider';
import type { SmartAccountsEnvironment } from '../../src/types';

const caveatBuilderMocks = vi.hoisted(() => ({
  resolveCaveats: vi.fn(),
}));

const delegationMocks = vi.hoisted(() => ({
  createOpenDelegation: vi.fn(),
  decodeDelegations: vi.fn(),
  encodeDelegations: vi.fn(),
  prepareSignDelegationTypedData: vi.fn(),
}));

const delegationCoreMocks = vi.hoisted(() => ({
  ANY_BENEFICIARY: '0x0000000000000000000000000000000000000a11',
  createAllowedCalldataTerms: vi.fn(),
  createRedeemerTerms: vi.fn(),
  decodeRedeemerTerms: vi.fn(),
}));

const utilsMocks = vi.hoisted(() => ({
  generateSalt: vi.fn(),
}));

vi.mock('../../src/caveatBuilder', () => ({
  resolveCaveats: caveatBuilderMocks.resolveCaveats,
}));

vi.mock('../../src/delegation', () => delegationMocks);

vi.mock('@metamask/delegation-core', () => delegationCoreMocks);
vi.mock('../../src/utils/', () => utilsMocks);

const { createx402DelegationProvider, parseEip155ChainId } =
  await import('../../src/experimental/x402DelegationProvider');

const mockDelegationManager =
  '0x1000000000000000000000000000000000000001' as Hex;
const mockRedeemerEnforcer =
  '0x2000000000000000000000000000000000000002' as Hex;
const mockPayeeEnforcer = '0x2000000000000000000000000000000000000004' as Hex;
const mockTimestampEnforcer =
  '0x2000000000000000000000000000000000000005' as Hex;
const mockDelegator = '0x3000000000000000000000000000000000000003' as Hex;
const mockRootDelegator = '0x3100000000000000000000000000000000000003' as Hex;
const mockAccountAddress = '0x8000000000000000000000000000000000000008' as Hex;
const mockSignature = '0xabc123' as Hex;
const mockTypedData = { domain: {}, message: {} };
const mockPermissionContext = '0xfeed' as Hex;
const mockParentPermissionContext = '0xbeef' as Hex;
const mockAllowedCalldataTerms = '0x3333' as Hex;
const mockGeneratedSalt =
  '0x1111111111111111111111111111111111111111111111111111111111111111' as Hex;
const mockAuthority =
  '0x0000000000000000000000000000000000000000000000000000000000000000' as Hex;

const mockRequirements: PaymentRequirements = {
  scheme: 'exact',
  network: 'eip155:1',
  asset: '0x4000000000000000000000000000000000000004',
  amount: '500',
  payTo: '0x5000000000000000000000000000000000000005',
  maxTimeoutSeconds: 120,
  extra: {
    facilitatorAddresses: [
      '0x6000000000000000000000000000000000000006',
      '0x7000000000000000000000000000000000000007',
    ],
  },
};

const createMockAccount = (overrides: Partial<Account> = {}): Account =>
  ({
    address: mockAccountAddress,
    signTypedData: vi.fn().mockResolvedValue(mockSignature),
    ...overrides,
  }) as unknown as Account;

const createMockEnvironment = (
  overrides: Partial<SmartAccountsEnvironment> = {},
): SmartAccountsEnvironment => {
  const overrideCaveatEnforcers = overrides.caveatEnforcers ?? {};

  return {
    DelegationManager: mockDelegationManager,
    caveatEnforcers: {
      RedeemerEnforcer: mockRedeemerEnforcer,
      AllowedCalldataEnforcer: mockPayeeEnforcer,
      TimestampEnforcer: mockTimestampEnforcer,
      ...overrideCaveatEnforcers,
    },
    ...overrides,
  } as SmartAccountsEnvironment;
};

describe('createx402DelegationProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    caveatBuilderMocks.resolveCaveats.mockReturnValue([
      {
        enforcer: '0x9000000000000000000000000000000000000009',
        terms: '0x11',
        args: '0x',
      },
    ]);
    delegationCoreMocks.createAllowedCalldataTerms.mockReturnValue(
      mockAllowedCalldataTerms,
    );
    delegationCoreMocks.createRedeemerTerms.mockReturnValue('0x22');
    delegationCoreMocks.decodeRedeemerTerms.mockImplementation((terms: Hex) => {
      if (terms === '0x01') {
        return {
          redeemers: ['0x6000000000000000000000000000000000000006'],
        };
      }

      if (terms === '0x02') {
        return {
          redeemers: [
            '0x6000000000000000000000000000000000000006',
            '0x9000000000000000000000000000000000000009',
          ],
        };
      }

      return { redeemers: [] };
    });
    utilsMocks.generateSalt.mockReturnValue(mockGeneratedSalt);
    delegationMocks.createOpenDelegation.mockReturnValue({
      delegate: '0xa00000000000000000000000000000000000000a',
      delegator: mockDelegator,
      authority: mockAuthority,
      caveats: [],
      salt: '0x33',
    });
    delegationMocks.prepareSignDelegationTypedData.mockReturnValue(
      mockTypedData,
    );
    delegationMocks.encodeDelegations.mockReturnValue(mockPermissionContext);
    delegationMocks.decodeDelegations.mockReturnValue([
      {
        delegate: mockAccountAddress,
        delegator: mockRootDelegator,
        authority: mockAuthority,
        caveats: [],
        salt: '0x44',
        signature: '0x55',
      },
    ]);
  });

  it('creates and signs a delegation using default from/salt values', async () => {
    const account = createMockAccount();
    const environment = createMockEnvironment();
    const provider = createx402DelegationProvider({
      account,
      environment,
      caveats: [],
      parentPermissionContext: mockParentPermissionContext,
    });

    const result = await provider(mockRequirements);

    expect(caveatBuilderMocks.resolveCaveats).toHaveBeenCalledWith({
      environment,
      caveats: [],
      isScopeOptional: true,
    });
    expect(delegationCoreMocks.createRedeemerTerms).toHaveBeenCalledWith({
      redeemers: mockRequirements.extra?.facilitatorAddresses,
    });

    const createCallArg =
      delegationMocks.createOpenDelegation.mock.calls[0]?.[0];
    expect(createCallArg.from).toBe(account.address);
    expect(createCallArg.salt).toBe(mockGeneratedSalt);
    expect(createCallArg.scope).toStrictEqual({
      type: 'erc20TransferAmount',
      tokenAddress: mockRequirements.asset,
      maxAmount: BigInt(mockRequirements.amount),
    });

    expect(delegationMocks.prepareSignDelegationTypedData).toHaveBeenCalledWith(
      {
        delegationManager: mockDelegationManager,
        chainId: 1,
        delegation: delegationMocks.createOpenDelegation.mock.results[0]?.value,
      },
    );
    expect(account.signTypedData).toHaveBeenCalledWith(mockTypedData);
    const decodedDelegations =
      delegationMocks.decodeDelegations.mock.results[0]?.value ?? [];
    expect(delegationMocks.encodeDelegations).toHaveBeenCalledWith([
      {
        ...delegationMocks.createOpenDelegation.mock.results[0]?.value,
        signature: mockSignature,
      },
      ...decodedDelegations,
    ]);
    expect(result).toStrictEqual({
      delegationManager: mockDelegationManager,
      permissionContext: mockPermissionContext,
      delegator: mockRootDelegator,
    });
  });

  it('parses chainId from an eip155 CAIP network identifier', async () => {
    const account = createMockAccount();
    const environment = createMockEnvironment();
    const provider = createx402DelegationProvider({
      account,
      environment,
      caveats: [],
      parentPermissionContext: mockParentPermissionContext,
    });

    await provider({
      ...mockRequirements,
      network: 'eip155:8453',
    });

    expect(delegationMocks.prepareSignDelegationTypedData).toHaveBeenCalledWith(
      expect.objectContaining({
        chainId: 8453,
      }),
    );
  });

  it('throws when network namespace is not eip155', async () => {
    const account = createMockAccount();
    const environment = createMockEnvironment();
    const provider = createx402DelegationProvider({
      account,
      environment,
      caveats: [],
      parentPermissionContext: mockParentPermissionContext,
    });

    await expect(
      provider({
        ...mockRequirements,
        network: 'cosmos:cosmoshub-4',
      }),
    ).rejects.toThrow('Unsupported chain namespace');
  });

  it('throws when account does not support typed data signing', async () => {
    const account = createMockAccount({
      signTypedData: undefined,
    });
    const provider = createx402DelegationProvider({
      account,
      environment: createMockEnvironment(),
      parentPermissionContext: mockParentPermissionContext,
    } as x402DelegationProviderConfig);

    await expect(provider(mockRequirements)).rejects.toThrow(
      'Account does not support signTypedData',
    );
  });
});

describe('parseEip155ChainId', () => {
  it('parses a valid eip155 CAIP network', () => {
    expect(parseEip155ChainId('eip155:8453')).toBe(8453);
  });

  it('throws for non-eip155 namespaces', () => {
    expect(() => parseEip155ChainId('cosmos:cosmoshub-4')).toThrow(
      'Unsupported chain namespace',
    );
  });
});
