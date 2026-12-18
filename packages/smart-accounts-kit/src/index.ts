export { toMetaMaskSmartAccount } from './toMetaMaskSmartAccount';

export {
  createDelegation,
  createOpenDelegation,
  signDelegation,
  ROOT_AUTHORITY,
  ANY_BENEFICIARY,
} from './delegation';

export type {
  CreateDelegationOptions,
  CreateOpenDelegationOptions,
} from './delegation';

export type {
  SmartAccountsEnvironment,
  MultiSigDeleGatorDeployParams,
  HybridDeleGatorDeployParams,
  SignUserOperationParams,
  SignDelegationParams,
  MetaMaskSmartAccountImplementation,
  ToMetaMaskSmartAccountReturnType,
  MetaMaskSmartAccount,
  WalletSignerConfig,
  AccountSignerConfig,
  WebAuthnSignerConfig,
  HybridSignerConfig,
  MultiSigSignerConfig,
  Delegation,
  Caveat,
  PermissionContext,
} from './types';

export {
  PREFERRED_VERSION,
  getSmartAccountsEnvironment,
} from './smartAccountsEnvironment';

export {
  Implementation,
  TransferWindow,
  ScopeType,
  CaveatType,
} from './constants';

export { createExecution, ExecutionMode } from './executions';

export type { ExecutionStruct, CreateExecutionArgs } from './executions';

export type { Caveats } from './caveatBuilder';

export type {
  ScopeConfig,
  Erc20TransferScopeConfig,
  Erc20StreamingScopeConfig,
  Erc20PeriodicScopeConfig,
  NativeTokenTransferScopeConfig,
  NativeTokenStreamingScopeConfig,
  NativeTokenPeriodicScopeConfig,
  Erc721ScopeConfig,
  OwnershipScopeConfig,
  FunctionCallScopeConfig,
} from './caveatBuilder/scope';

export { createCaveat } from './caveats';

export { BalanceChangeType } from '@metamask/delegation-core';

export { aggregateSignature } from './signatures';

export { type SignatureType, type PartialSignature } from './signatures';

export type { AggregateSignatureParams } from './signatures';

export { signUserOperation } from './userOp';

export * as contracts from './contracts';

export * as actions from './actions';

export {
  createCaveatEnforcerClient,
  type CaveatEnforcerClient,
} from './actions/caveatEnforcerClient';

export {
  createInfuraBundlerClient,
  type InfuraBundlerClient,
  type GasPriceTier,
  type UserOperationGasPriceResponse,
} from './actions/infuraBundlerClient';
