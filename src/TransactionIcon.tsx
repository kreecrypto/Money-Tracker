import {ArrowUpRight,BookOpen,Clapperboard,CreditCard,Ellipsis,HandCoins,HeartPulse,House,ReceiptText,ShoppingBag,TrainFront,UtensilsCrossed,Wallet} from 'lucide-react';
import type {EntryType} from './lib/finance';
import {transactionIconKind,type TransactionIconKind} from './lib/transactionIconKind';
import './transaction-icon.css';

const icons={
  income:HandCoins,food:UtensilsCrossed,transport:TrainFront,shopping:ShoppingBag,
  home:House,health:HeartPulse,entertainment:Clapperboard,education:BookOpen,
  debt:CreditCard,wallet:Wallet,transfer:ArrowUpRight,payment:ReceiptText,other:Ellipsis,
} satisfies Record<TransactionIconKind,typeof Wallet>;

export default function TransactionIcon({category,type,note,home=false}:{category:string;type:EntryType;note?:string;home?:boolean}){
  const kind=transactionIconKind(category,type,note);
  const Icon=icons[kind];
  return <span className={`${home?'mt-home-transaction-icon':'money-category-icon'} expense-type-icon`} data-kind={kind} aria-hidden="true"><Icon size={home?18:19} strokeWidth={2}/></span>;
}
