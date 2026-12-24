export const works = ['season','balance','repair','rim','storage'] as const;
export type Work = typeof works[number];
export type Car = 'car'|'suv';
export const names:Record<Work,string>={season:'Сезонная замена',balance:'Балансировка',repair:'Ремонт прокола',rim:'Правка диска',storage:'Хранение на сезон'};
const price:Record<Work,readonly [number,number]>={season:[600,100],balance:[300,40],repair:[700,50],rim:[1800,150],storage:[2800,160]};
export function validWork(input:string):input is Work{return works.includes(input as Work)}
export interface QuoteInput {work:Work;radius:number;car:Car;qty:number;wash:boolean;valve:boolean}
export function estimate(i:QuoteInput){
 if(!validWork(i.work)||!Number.isInteger(i.radius)||i.radius<14||i.radius>22||!Number.isInteger(i.qty)||i.qty<1||i.qty>4||!['car','suv'].includes(i.car))throw new RangeError('Параметры вне допустимого диапазона');
 const storage=i.work==='storage',qty=storage?1:i.qty;const [base,step]=price[i.work];const rate=base+(i.radius-14)*step+(i.car==='suv'?(storage?400:150):0);
 const extra=storage?0:((i.wash?100:0)+(i.valve?150:0))*qty;
 return {qty,rate,extra,total:rate*qty+extra,storage};
}
export function moscowDate(at=new Date()):string{return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).format(at)}
export function maxDate(at=new Date()):string{return moscowDate(new Date(at.getTime()+60*86400000))}
export function slots(day:string,at=new Date()):string[]{if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||day<moscowDate(at)||day>maxDate(at))return [];const real=new Date(day+'T12:00:00+03:00');if(!Number.isFinite(real.getTime())||moscowDate(real)!==day)return [];
 const all=['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00'];return all.filter(hour=>new Date(day+'T'+hour+':00+03:00').getTime()>at.getTime()+30*60000)}
