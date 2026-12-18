# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Import the hex and bytes helpers from `@metamask/byte-utils` instead of `@metamask/utils` ([#319](https://github.com/MetaMask/smart-accounts-kit/pull/319))

## [1.0.0]

### Changed

- **BREAKING:** Removes support for Nodejs 18 - engines changed from `^18.18 || >=20` to `>=20` ([#286](https://github.com/MetaMask/smart-accounts-kit/pull/286))
  - Bump @vitest and @vitest/coverage-v8 from `4.0.18` to `4.1.10` ([#286](https://github.com/MetaMask/smart-accounts-kit/pull/286))

## [0.2.0]

### Changed

- Use `@metamask/utils` for Ethereum address checksum validation and drop `viem` as a package dependency. ([#246](https://github.com/MetaMask/smart-accounts-kit/pull/246))

## [0.1.0]

### Added

- New @metamask/x402 package providing plugins to @x402 packages ([#236](https://github.com/MetaMask/smart-accounts-kit/pull/236))

[Unreleased]: https://github.com/MetaMask/smart-accounts-kit/compare/@metamask/x402@1.0.0...HEAD
[1.0.0]: https://github.com/MetaMask/smart-accounts-kit/compare/@metamask/x402@0.2.0...@metamask/x402@1.0.0
[0.2.0]: https://github.com/MetaMask/smart-accounts-kit/compare/@metamask/x402@0.1.0...@metamask/x402@0.2.0
[0.1.0]: https://github.com/MetaMask/smart-accounts-kit/releases/tag/@metamask/x402@0.1.0
