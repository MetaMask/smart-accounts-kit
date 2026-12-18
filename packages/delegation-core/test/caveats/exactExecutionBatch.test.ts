import { encodeSingle } from '@metamask/abi-utils';
import { bytesToHex } from '@metamask/byte-utils';
import { describe, it, expect } from 'vitest';

import {
  createExactExecutionBatchTerms,
  decodeExactExecutionBatchTerms,
} from '../../src/caveats/exactExecutionBatch';
import type { Hex } from '../../src/types';

describe('ExactExecutionBatch', () => {
  describe('createExactExecutionBatchTerms', () => {
    const targetA: Hex = '0x0000000000000000000000000000000000000001';
    const targetB: Hex = '0x0000000000000000000000000000000000000002';

    const executions = [
      { target: targetA, value: 1n, callData: '0x1234' as Hex },
      { target: targetB, value: 2n, callData: '0x' as Hex },
    ];

    it('creates valid terms for execution batch', () => {
      const result = createExactExecutionBatchTerms({ executions });
      const expected = bytesToHex(
        encodeSingle('(address,uint256,bytes)[]', [
          [targetA, 1n, '0x1234'],
          [targetB, 2n, '0x'],
        ]),
      );

      expect(result).toStrictEqual(expected);
    });

    it('throws for empty executions array', () => {
      expect(() => createExactExecutionBatchTerms({ executions: [] })).toThrow(
        'Invalid executions: array cannot be empty',
      );
    });

    it('throws for invalid target', () => {
      expect(() =>
        createExactExecutionBatchTerms({
          executions: [{ target: '0x1234', value: 1n, callData: '0x' }],
        }),
      ).toThrow('Invalid target: must be a valid address');
    });

    it('returns Uint8Array when bytes encoding is specified', () => {
      const result = createExactExecutionBatchTerms(
        { executions },
        { out: 'bytes' },
      );

      expect(result).toBeInstanceOf(Uint8Array);
    });
  });

  describe('decodeExactExecutionBatchTerms', () => {
    const targetA: `0x${string}` = '0x0000000000000000000000000000000000000001';
    const targetB: `0x${string}` = '0x0000000000000000000000000000000000000002';

    const executions = [
      { target: targetA, value: 1n, callData: '0x1234' as `0x${string}` },
      { target: targetB, value: 2n, callData: '0x' as `0x${string}` },
    ];

    it('decodes multiple executions', () => {
      const original = { executions };
      expect(
        decodeExactExecutionBatchTerms(
          createExactExecutionBatchTerms(original),
        ),
      ).toStrictEqual(original);
    });

    it('accepts Uint8Array terms from the encoder', () => {
      const original = { executions };
      const bytes = createExactExecutionBatchTerms(original, { out: 'bytes' });
      expect(decodeExactExecutionBatchTerms(bytes)).toStrictEqual(original);
    });
  });
});
