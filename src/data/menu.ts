import type { MenuItem } from '../types.ts';

/**
 * Authoritative menu pricing and item catalog.
 * Prices are strictly enforced by the application and never computed or invented by AI.
 */
export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 'chicken-biryani',
    name: 'Chicken Biryani',
    localizedNames: {
      en: 'Chicken Biryani',
      te: 'చికెన్ బిర్యానీ',
      hi: 'चिकन बिरयानी',
    },
    description: 'Slow-cooked Hyderabadi dum basmati rice layered with spiced tender chicken, saffron, and mint.',
    localizedDescriptions: {
      en: 'Slow-cooked Hyderabadi dum basmati rice layered with spiced tender chicken, saffron, and mint.',
      te: 'కుంకుమపువ్వు, పుదీనా మరియు మసాలా చికెన్‌తో నెమ్మదిగా వండిన హైదరాబాదీ దమ్ బిర్యానీ.',
      hi: 'केसर, पुदीना और मसालेदार चिकन के साथ धीमी आंच पर पकी हैदराबादी दम बिरयानी।',
    },
    price: 150,
    category: 'Biryani',
    prepTimeMins: 20,
    available: true,
    aliases: [
      'chicken biryani',
      'chicken biriyani',
      'chicken dum biryani',
      'చికెన్ బిర్యానీ',
      'చికెన్ బిరియాని',
      'కోడి బిర్యానీ',
      'चिकन बिरयानी',
      'चिकन दम बिरयानी',
    ],
  },
  {
    id: 'veg-biryani',
    name: 'Veg Biryani',
    localizedNames: {
      en: 'Veg Biryani',
      te: 'వెజ్ బిర్యానీ',
      hi: 'वेज बिरयानी',
    },
    description: 'Aromatic long-grain basmati rice cooked with garden vegetables, roasted cashews, and raita.',
    localizedDescriptions: {
      en: 'Aromatic long-grain basmati rice cooked with garden vegetables, roasted cashews, and raita.',
      te: 'తాజా కూరగాయలు, జీడిపప్పు మరియు రైతాతో సువాసనగల బాస్మతి వెజ్ బిర్యానీ.',
      hi: 'ताज़ी सब्ज़ियों, भुने काजू और रायता के साथ खुशबूदार बासमती वेज बिरयानी।',
    },
    price: 120,
    category: 'Biryani',
    prepTimeMins: 15,
    available: true,
    aliases: [
      'veg biryani',
      'veg biriyani',
      'vegetable biryani',
      'వెజ్ బిర్యానీ',
      'వెజ్ బిరియాని',
      'వెజిటబుల్ బిర్యానీ',
      'वेज बिरयानी',
      'वेजिटेबल बिरयानी',
    ],
  },
  {
    id: 'paneer-curry',
    name: 'Paneer Curry',
    localizedNames: {
      en: 'Paneer Curry',
      te: 'పనీర్ కర్రీ',
      hi: 'पनीर करी',
    },
    description: 'Golden seared cottage cheese cubes simmered in a rich, velvety spiced tomato-cashew gravy.',
    localizedDescriptions: {
      en: 'Golden seared cottage cheese cubes simmered in a rich, velvety spiced tomato-cashew gravy.',
      te: 'టమాటా, జీడిపప్పు మరియు మసాలా గ్రేవీలో వండిన మృదువైన పనీర్ కర్రీ.',
      hi: 'टमाटर और काजू की मखमली ग्रेवी में पके सुनहरे पनीर के टुकड़े।',
    },
    price: 140,
    category: 'Curries',
    prepTimeMins: 15,
    available: true,
    aliases: [
      'paneer curry',
      'paneer butter masala',
      'paneer masala',
      'paneer',
      'పనీర్ కర్రీ',
      'పనీర్ కూర',
      'పనీర్',
      'पनीर करी',
      'पनीर की सब्जी',
      'पनीर मसाला',
      'पनीर',
    ],
  },
  {
    id: 'idli',
    name: 'Idli',
    localizedNames: {
      en: 'Idli',
      te: 'ఇడ్లీ',
      hi: 'इडली',
    },
    description: 'Steamed fluffy rice cakes served warm with fresh coconut chutney, tomato chutney, and sambar.',
    localizedDescriptions: {
      en: 'Steamed fluffy rice cakes served warm with fresh coconut chutney, tomato chutney, and sambar.',
      te: 'కొబ్బరి చట్నీ, టమాటా చట్నీ మరియు వేడి సాంబార్‌తో మెత్తని ఆవిరి ఇడ్లీ.',
      hi: 'ताज़े नारियल की चटनी, टमाटर चटनी और गरम सांभर के साथ नरम भाप से पकी इडली।',
    },
    price: 40,
    category: 'Tiffin',
    prepTimeMins: 10,
    available: true,
    aliases: [
      'idli',
      'idly',
      'idlis',
      'idlies',
      'plate idli',
      'ఇడ్లీ',
      'ఇడ్లీలు',
      'ఇడ్లి',
      'इडली',
      'इडलियां',
    ],
  },
];

export const MENU_MAP: Record<string, MenuItem> = Object.fromEntries(
  INITIAL_MENU_ITEMS.map((item) => [item.id, item])
);
