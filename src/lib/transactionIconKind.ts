import type {EntryType} from './finance';

const categoryKinds={
  'อาหารและเครื่องดื่ม':'food',
  'เดินทาง':'transport',
  'ช้อปปิ้ง':'shopping',
  'บ้านและค่าน้ำไฟ':'home',
  'สุขภาพ':'health',
  'บันเทิง':'entertainment',
  'การศึกษา':'education',
  'ผ่อนชำระ/หนี้':'debt',
} as const;

type CategoryKind=typeof categoryKinds[keyof typeof categoryKinds];
export type TransactionIconKind=CategoryKind|'income'|'wallet'|'transfer'|'payment'|'other';

// Display only: never infer a spending category from an account holder's name.
export function transactionIconKind(category:string,type:EntryType,note=''):TransactionIconKind {
  if(type==='income')return 'income';
  if(Object.prototype.hasOwnProperty.call(categoryKinds,category))
    return categoryKinds[category as keyof typeof categoryKinds];
  if(category!=='อื่น ๆ')return 'other';
  if(/(?:เติมเงิน|top[ -]?up)/iu.test(note))return 'wallet';
  if(/^โอนเงินสำเร็จจาก K PLUS(?:;|$)/u.test(note))return 'transfer';
  if(/^ชำระสินค้าและบริการจาก K PLUS(?:;|$)/u.test(note))return 'payment';
  return 'other';
}
