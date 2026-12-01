import {describe,expect,it} from 'vitest';
import {EXPENSE_CATEGORIES} from '../src/lib/finance';
import {transactionIconKind} from '../src/lib/transactionIconKind';

describe('transaction icons are display-only',()=>{
  it('maps every expense category to its own icon',()=>{
    const kinds=EXPENSE_CATEGORIES.map(category=>transactionIconKind(category,'expense'));
    expect(new Set(kinds).size).toBe(EXPENSE_CATEGORIES.length);
  });
  it('distinguishes verified K PLUS transfer, payment and wallet notes',()=>{
    expect(transactionIconKind('อื่น ๆ','expense','โอนเงินสำเร็จจาก K PLUS; ตรวจยืนยันกับ Gmail')).toBe('transfer');
    expect(transactionIconKind('อื่น ๆ','expense','ชำระสินค้าและบริการจาก K PLUS; ตรวจยืนยันกับ Gmail')).toBe('payment');
    expect(transactionIconKind('อื่น ๆ','expense','เติมเงิน/ชำระ Wallet จาก K PLUS')).toBe('wallet');
  });
  it('preserves saved categories and avoids guessing unknown purposes',()=>{
    expect(transactionIconKind('สุขภาพ','expense','โอนเงินสำเร็จจาก K PLUS; ตรวจยืนยันกับ Gmail')).toBe('health');
    expect(transactionIconKind('อื่น ๆ','expense','ไม่ทราบวัตถุประสงค์')).toBe('other');
    expect(transactionIconKind('อื่น ๆ','income','เติมเงิน')).toBe('income');
    expect(transactionIconKind('__proto__','expense')).toBe('other');
  });
});
