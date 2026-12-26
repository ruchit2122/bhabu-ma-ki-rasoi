import { FSSAI_LICENCE } from '@/lib/site';
import millets from '@/public/brand/cat-delights.jpg';
import laddus from '@/public/brand/cat-laddus.jpg';
import ladduMoment from '@/public/brand/laddu-moment.jpg';
import milletMoment from '@/public/brand/millet-moment.jpg';
import dates from '@/public/brand/points/dates.webp';
import handmade from '@/public/brand/points/handmade.webp';
import honey from '@/public/brand/points/honey.webp';
import noPreservatives from '@/public/brand/points/no-preservatives.webp';
import noSugar from '@/public/brand/points/no-sugar.webp';
import protein from '@/public/brand/points/protein.webp';

/*
 * Facts for the product pages, taken from the texts and labels of the live store.
 * To add a product, copy a block and use the last part of its web address as the name.
 * A product without a block still works: its page shows only the texts from Shopify.
 * `bowl` is the place in public/brand/bowls.jpg, counted from 0, left to right and top to bottom.
 */
const MADE = 'By hand, in small batches';
const LICENCE = `FSSAI Lic. No. ${FSSAI_LICENCE}`;
const DIABETES = 'Can I eat it if I have diabetes?';

export const DETAILS = {
  'peanut-pista-laddu': {
    photo: laddus,
    sweetener: 'Only dates',
    points: [
      { icon: noSugar, label: 'No refined sugar' },
      { icon: noPreservatives, label: 'No preservatives' },
      { icon: dates, label: 'Sweetened with dates' },
      { icon: handmade, label: 'Handmade' },
    ],
    ingredients: [
      { bowl: 0, name: 'Peanuts', why: 'For crunch and protein' },
      { bowl: 1, name: 'Pistachios', why: 'Rolled all around' },
      { bowl: 2, name: 'Dates', why: 'The only sweetener' },
      { bowl: 3, name: 'Milk solids', why: 'Khoya, for a soft bite' },
    ],
    nutrition: null,
    moment: {
      photo: ladduMoment,
      alt: 'A hand puts a pistachio laddu on a small brass plate, next to a clay cup of tea',
      title: 'A winter sweet that feels like home',
      text: 'Soft inside, crunchy outside, and sweet from real dates. One laddu with your tea is a small break in a busy day.',
      goodFor: ['Something sweet after a meal', 'With morning or evening tea', 'Festival and family gifts', 'Kids and elders at home'],
    },
    facts: [
      ['Weight', '400 gm box, or two boxes (800 gm)'],
      ['Shelf life', '45 days from the day it is made'],
      ['Storage', 'Cool, dry place, away from sunlight. Do not put it in the fridge.'],
      ['Allergens', 'Contains peanuts, pistachios and milk'],
      ['Diet', 'Vegetarian'],
      ['Made', MADE],
      ['Food licence', LICENCE],
    ],
    faq: [
      ['Is there sugar in it?', 'We add no refined sugar. The laddus are sweet only because of the dates, so they do contain the natural sugar of dates.'],
      ['How long does it stay good?', 'Eat the laddus within 45 days from the day they are made. After opening, keep them in an airtight box.'],
      ['Can children eat it?', 'Yes, if they have no nut or milk allergy and can chew nuts well. It is a nice sweet for the lunchbox.'],
      [DIABETES, 'Dates contain natural sugar. Please ask your doctor before you eat it.'],
      ['Is it vegan?', 'No. It is vegetarian, but it contains milk solids.'],
    ],
  },
  'millet-delight-packed-with-nutritious-ingredients-like-jowar-mixed-seeds-and-makhana': {
    photo: millets,
    sweetener: 'Only honey',
    points: [
      { icon: noSugar, label: 'No refined sugar' },
      { icon: noPreservatives, label: 'No preservatives' },
      { icon: honey, label: 'Sweetened with honey' },
      { icon: protein, label: '14 g protein in 100 gm' },
    ],
    ingredients: [
      { bowl: 4, name: 'Jowar', why: 'A naturally gluten-free grain' },
      { bowl: 7, name: 'Honey', why: 'The only sweetener' },
      { bowl: 8, name: 'Desi ghee', why: 'For the homemade taste' },
      { bowl: 5, name: 'Makhana', why: 'Light popped lotus seeds' },
      { bowl: 6, name: 'Roasted chana', why: 'Adds plant protein' },
      { bowl: 9, name: 'Mixed seeds', why: 'Pumpkin, sunflower, melon' },
      { bowl: 10, name: 'Cashews', why: 'For a creamy bite' },
      { bowl: 11, name: 'Coconut', why: 'For a gentle, nutty taste' },
    ],
    nutrition: {
      main: [['14 g', 'Protein'], ['530', 'Calories'], ['5.8 mg', 'Iron'], ['3 g', 'Fibre']],
      more: 'Also in 100 gm: 50 g carbohydrate (24 g of it natural sugars), 30 g fat, 20 mg sodium, 90 mg calcium.',
    },
    moment: {
      photo: milletMoment,
      alt: 'A hand takes a millet barfi from an open steel tiffin, next to a steel cup of tea',
      title: 'For the hungry hour before dinner',
      text: 'Jowar, seeds and nuts, held together with honey and ghee. Roasted, not fried. Keep a few in your tiffin and skip the packet of biscuits.',
      goodFor: ['Evening hunger', 'School and office tiffin', 'A light start to the morning', 'Instead of packaged snacks'],
    },
    facts: [
      ['Weight', '400 gm box, or two boxes (800 gm)'],
      ['Shelf life', 'See the best-before date on the box'],
      ['Storage', 'Airtight box in a cool, dry place'],
      ['Allergens', 'Contains cashews, coconut and milk (ghee)'],
      ['Diet', 'Vegetarian'],
      ['Made', MADE],
      ['Food licence', LICENCE],
    ],
    faq: [
      ['Is there sugar in it?', 'We add no refined sugar. Honey is the only sweetener, so it does contain natural sugar: 24 g in 100 gm.'],
      ['Is it gluten-free?', 'Jowar is naturally a gluten-free grain. If you have coeliac disease, please ask us on WhatsApp before you order.'],
      ['Is it fried?', 'No. It is made with roasted ingredients and ghee.'],
      ['Can children eat it?', 'Yes, if they have no nut or milk allergy and can chew nuts well. Do not give it to babies under 1 year, because it contains honey.'],
      [DIABETES, 'Honey contains natural sugar. Please ask your doctor before you eat it.'],
      ['Is it vegan?', 'No. It is vegetarian, but it contains ghee and honey.'],
    ],
  },
};

export type Details = (typeof DETAILS)[keyof typeof DETAILS];
export const getDetails = (handle: string): Details | undefined => (DETAILS as Record<string, Details>)[handle];
