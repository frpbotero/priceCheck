import { Product, ListItem, MapMarker, CrowdsourcedDeal, SavingsHistoryItem } from './types';

// Hotlinked high-fidelity product & map asset images
export const IMAGES = {
  arabicaCoffee: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvZacwr9df0URVIqRjd4uoHh9LNbLRl1W8uFWX4zRvFiO77MlHO1zeGK9aFSS_Ldy3BdGC6mql_jGKFGsJxHur2WmAhK--36ujk3iWHCObZoRmk5PBmJSEPoamhzCPsgz48gXcA4-3OrpXWk_6Kg8KCLiUUR6qXw4J3aNc33fW_dUyZQKtAkVE1Ar5gJVrslwro6JuCvWCULrVdTSwLK9Xsq0VdXvi3CKA1H-aMyw7IsikEWH-dkHTF9YTkXiL2shojgLvmFF3hKjc',
  premiumRice: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAopwToXEzPuc2Uurg7nbqOKfBEHgMjJ0Nm_YQbjH-lV47XBfdJsCfBAKDPNwdsvIQDly6SKZEa_BSdFeR6yL0_17LXHma6rG7FE6gXdHQjdo94bQeiyWMwGwIrAeYy4lLcYQFTSt9RtmUdaLsV56uMcs4RBm0VswW6hgcPhAid9oHU4a9507O6EqvFndnsxNfdkvWZQP2yTelk2kbL9lYpzInKyT5jqxILgr2rsga1tlWdzuQMHVzNcjBEMNdDPUZl2jtqFztPkmIh',
  traditionalRice: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBIvY_mqsNRtWo3DtMozm8oMUK4biGMC4ysFJsyZBJA9HCspi54Iv9DCK7IDdf0mmV_4IoMRMpvb7vQA24BroG74hgIIa7Ifb5FOJDmmSJ7sgTgTKAJjL1FNDiEH_f9CmUWYPOeZQDqA21eW1j5N7sM50Nu_30BvoCrT8AN40QNYN18bEMs3xl0DsnZhYnGqA5b519rItwjpOoeJrwpwNz-KF0E2FXti3DjKx2NUj2x26DT0RMk8-AnWTk0b4yUvVRusNpPTWf4xNRS',
  cityMap: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDSFr5TPIAQR0M7y6UT5ia5l-kCMpD0hy-qchZaTEbR8i7DC4JajxjkrCXjcjlpvY_vsK6bsB0o5tIFNVaOhJYCtSWQjQadAWeGOdBp-Nb6PvxXtUlNBs_rUIec8IyOn7TVHPl3J69ns91EvzTg8ZZBM5zAnNwmxO_IXKxHZZhxuZnuCdreg3ggz04TVUvVEReagdXBvxGExDP08ayt8DceqA-_HhvjmixVhT8GTypkvJEWsklUayMMLdNI2p2VqzfIekSKQstvB72y',
  jasmineRiceMacro: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDPfG1CTGR9jRxf1sgL7fYay1mpZA6skYsw_9WN3JPu28eQCnJEho_aLPJPiP663BbeRBnCbLsfQWfYh5WCxJwKpqzX83QMeVBJo_oJNVfeG-fwSj6kI7_VJFOpExdruVle603NTKnRp4mRam4Pq3S8LuJKQRJQC6wk1tr2VPtHbdpA8TheH-zGygW_y0DZ0CesFxna3QcSeQAsMNFYTWqqYddXcUjh0bsBIVeKDspNGj9ufrmVbwqTEPIWTMEwwtUe2CD17CCZ9Zng',
  staplePackKitchen: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBbY0JVkL_rp7OR4D2YT5JdWh4thLayCHlAjchs7hVho_SljRviP9H6rh1Os6w10driOzH70FYmDT1sfmhp5hjBqGW5aC4EChUNXTmiRZDF_4wxqLHWgU4oIr7Yu7WK7Qmhm64sUKTDoz_S_AHK-azZk7WkZanKKdVbi8mTNT9OgsGL0-rE8GKlkKEKSDfXKH7xoquol-kXcF1ZRxZW_3TcqCAu-2Vz_E8vmQlyLBJQemh5RQWuErFrrLdSUdXtJunUhiIVNaKcm_GA',
  minimalistShelf: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBhbzLuFdPduXJwD9Kwkn4IatBZ0gLfKYEqBk65EbkQfpfsDJGpQ1yUcUiBgJegZUoYJMVMhCSLP_LCexIZns1clr6bi0XLjC_yajL8qinu98XmRM7FT5tp5DiOL-k9a0FJUZEpRuPdW7lmv-XmEXP1etPCv731g4Ztil5TAzfxdP-O8XE4KqKX8SrcnFwuf819z2PntMxXz1aM9etSK1PNWkbvrTsCfL-eS0PnmQXkpc-lMr776K1Wv0J-a4u6ofTbHmgnLnHozr5V',
  coffeeBurlap: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBLtiH6iNwc-8lKJRL5pvVcUQ6uZyYyIJUNLCChxC_YIVVuTj2dE_FjFHq7Kqh5k4qLIkQcFGxaqJd_rb1q9Md4pTfLPp9zhzO2t1_hk3IEFyJ5ho0uRzsmmSmojQxs-EXFVhlB856_LIDEfHXuxDJyAnIBUFpUCnUQRcQh4BM6sZHnXfMRku9-hwMFgbu6mvpF0czLXIVhJfmMbM4AJCXwRSZPWPZsNveaBm1qPkYlU-UQoJEnB9jIwbj7T2ZlMUb0AOFFSQNMUWPG',
  glassMilkBottle: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDPgz_ObzcV6M1LK7Zi3Amc91ax_JjbdQMhgF5BeMWMfT2YHBwQoH1zVrl0Po79D4z9PmRvis0SMVtwcN0pZnCUXgQFAOgwVW_cFQTvnth3qSxuHBdJ6ZncgA6ZiCz-TNCOhwOWb60caWfw80m5l50u4fnJmqZGV-pa2DQ0o3e2wQmS5NgVS9XFzRv66B5_JUcLDo1Pt5C-BjUfNQOyubmq4JMYm0Hb2v8ztpI1ca7wY91hlBIKeBOmdlBamm9SrA6_MWgTNOWpWdKA',
  cartonAisleMilk: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAxglxenByBOYg-ZxpG-NWJNiZMzmJ6Ww4PYyTlkMJYRitW0WKmv_P9mj62XjrOQNUW_8WidT2x8MyUJl0s0MoyvzUd4UOnPSQdkO2OINfDeWfW3pG3UczWaZ_m4brc9_jlGbywQypprtYOHe8fPVPwDeoxFOcdKM50WJOGTfL4R_REbv0LhSnSkoPixVTMA6cNGs67CZ9JkjNFmXiVOAEK4FtpZm0ud-IAIosCNr_IM8WnbPw7y9Rzmw35-LJAi9w-rHf-Z2ewDAK4',
  pitcherMilkTable: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAUEdymXVGqrGHpEiIeCOmm7QmP8xL7FEqaUQL6ize7acJntUgEy26xrpKVfElLEgAi1B4NNeJMo9U1pB9EOB2piYGZQSXRSIyn07WkDXRo8cRh32H0x5FQgHJBkQuDCFhezpIUPnWsT8gUIRmFRB9eAxx-OLz_UuZvPp2reGMBGzqereE_oafuINOovl6haHCLfeEs-_sQvYE9u9Wk0E6B8qXYbb2yL-57xxjJ-hfRCdh7kdnlRB8R_nR23mSWC5T7jHc9X4tWpcPd',
  grassFedWholeMilk: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA7XTIG6n0_xB-BsVU2B7Y9LADzMjGFOVIQQLJq90Pgmq8jwS78ojNeS7NLsNlnFZAN4eC2qyQlKVrvKAxNdp-s3CEZZBy3zdV7T5bSSO_c4YrD0ushMXigJRypBnH-VvdHo2lvYruWt2NbnwJp4miNOCGoWuvW6aYMvfdMKrg7rV9Ftn5gfMgCTPgibTSuhRxEAaiptgO4wVZkPJoKFS-HV8pgGRLEm2hvKRxsMMCu5uflNjGs4j3Wfrw_r5PVvItZ6I2U8_KojaD0',
  cerealPOVScanner: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3nqMc0fxTj8x2GHRdNwS_XXpHBDP7zWw95HGBTZ1IVdWqdZ_XW2Ns0W2CcfytBr0uooKg6dKvidNKboKcQ6KKLsmemzrRCOTxEb1oXc-V6MPw1KkXwFa6Q3NQ1f3i_DB5HEciCz2BvrULi4gQ409Jr8FoZy6CDfQnhNJ33JJzR8ecqHCutF5BQ90Pq4Qx7zWTA0k3bqnmrSELhaN6eyMu-5VlFpfm0h_XvqX1dpyXgg13ODsnbna3YXTK9dVlZ0nFHnIC-alJ7JZ4',
  riceBurlapMacro: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDebeEmWkbKtGSJovxU1uikI425ZG9k2wXMN6jj5Rr7It2jP8o-dsx1t0J7duN3IxXwWgDg6hFFEygepC45VdHOjX1RN5JZ4DbWOXsZdTA9w-MUWyY7stphph8JSbnZNpS_4j6OBhu3D9NY2wyzhGQ1f6cIFcxdaTbxH94xNB5f6hLWH_sGffnPYU19_jTyJEEr3Mtc_4tzrFQu3YNOVF-VwT4gv6x4kveRPDDpGLM1_MR4-vGl6Nieo8YOsToVkgPxw0fEz0mpKU-q',
  blackBeansGlass: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD8hxQA0s0PLOkWyP1IowH9ClU9iQWEioZu0_pYStX3cMotAiGDGw7C5ZcdTexHM-oV4AW6cpFSRI2SClmlMBNzv1Bh8ixPram0nosa0z72Alau9Hfe_xOEnnKIHunHAyuOlXOKm968N1H2n5yHcTUBNTXYq5PjDZQ24fztXZQQGBHQC4Q6s_kIw6xLaxzFEnvy6uZl1TwyeVeItM9kR_ycZ6LxZNF5nNz2Gz7cRuAdCQ1cfSzcmNPHKolPjraiJ4LLXqnCgPivKC1r',
  milkCartonsCounter: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDL7Kjinb5mLFvkSraCHYeJFu3WPVX26sWWouhq8MMk3ysQLUeBIoTWduO5TkdEeXT17p1s_8bsU5QObeJn8ibwnd_Rw_xUXkl9aijoYgMbXo2q7AxGu09KvttyuVwM1ig_a-h4RkuPLAKnrOp8BL4H42rlFF5QyQdA--O5GN3XrgSrYsdCtXdEQN0BLszvGG5K3B6sCy_2uq-Wpnmw--9o3Z5N8Ps6vG5SwbjZNlhmBK2wHNzTAXd5e-_UuX-vd6jGidrxdtgVPuIb',
  coffeeShelfPOV: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBSPC5NSO4VlXWjIsnCcCivUmkmrrvD9b5zQrZ-sGSVhCmKFjq4VKhn9qoc07omreX9s4fRR58ZWJYFZGHVyuBp1m3Db1TlY3tRgSkKgIcxNfdnNZvfLbiIHpdYepRse3iZfexXu3xvKJW9BRovFqwQf6zp3giLUBCf8kZxTuZTiEK4gIw_bh5Qz72W8Pi8E2n-XX1yaIaVkn3DYOtrEkOoNlrGp6vL_jXYaGIOvMHqz15r3fMzR7AInYxEFiOcVMGlY_2xwFGcAARK',
  premiumBasmatiRice: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAkYiYH4G2waJ8mAVQLEsGPeEgnKYn2YO0MZyWJ_mzWu-jK-GONHqbQad23QEgkamvJY5gw7r8VH5On4cun_SnNGlNA0dUVbuelD1Ec62YcW6tQ9ympbPMFxMJcnANvI0d0zMljOXTEP-lzodgdEmNCOFcBx9ECKHpYpUcfxFt453GtypnCSY1DpmknC2jvMtEuI-0ATeAnOB84KnuVvsVlM0xodUezgxHJYbFmPe8GJ1B0FQVOLEyjiPgRVZn6f4da4XJjd46uKufW',
  organicWholeMilkCarton: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDtxnrobpVw54bJFD1Dz2dOS4qWrTzeoBH4MDaVT1ukZVgWTtU5o5ypZDVoLfq4y_qNK4TW8pXvhNipx3eZk1uNcAk9E6SS3HAf1F68Au0jmOyX2zDinMW6aDtvL-Gl5IutnMXPBhIyKTU8E0j4en80eYYujC7ozCl4ci8knS9hvUlxXj2bkJMTj-Pch_mLyJVq_wHecsfUpdxOsiswRCsgBtDz9vCeK73fSYMwIctyibewMBeqngCNv9PC1FeoLfUdM2-PL8gjRYNU',
  jasmineRiceBurlap: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAFxcL9rlmoRscT2i0cwieRr9O-NwqIBhUbGAQxH0YK8SxOxOPGvGxzL2hyfRuS72IgThmXNK_-pXw4W_HsMo85gnlX3iPWDqGdL558FbHULtQpmzF_IKRy815C32xYmpGm-tMIbin27yNulRAUqCr78O6LVJxvZZMNzgdMWdCzA1OT6qYcuimbV2rhc7X8x5wIeJQmCyHuIi21zV0fZUcSodv7nDs22Lfp8-v7cza5UQiovH5ndrHKZrIji-4OaBNpFfsnd-0h5JHr',
};

// Initial datasets representing search results for "Whole Milk"
export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    name: 'Organic Whole Milk',
    brand: 'FarmFresh Dairy',
    size: '1 Gallon',
    category: 'Dairy',
    currentPrice: 5.49,
    avgPrice: 5.49,
    historicalPrice: 5.25,
    percentVsLastMonth: '+4%',
    imageUrl: IMAGES.glassMilkBottle,
    sparklineType: 'up',
    trend90d: [30, 40, 50, 70, 80],
    bestPriceAt: 'Grocerly',
    bestPrice: 5.15,
    barcode: '78910001',
  },
  {
    id: 'prod_2',
    name: 'Value Whole Milk',
    brand: 'Store Brand',
    size: '1 Gallon',
    category: 'Dairy',
    currentPrice: 3.85,
    avgPrice: 3.85,
    historicalPrice: 4.40,
    percentVsLastMonth: '-12%',
    imageUrl: IMAGES.cartonAisleMilk,
    sparklineType: 'down',
    trend90d: [80, 70, 60, 40, 30],
    bestPriceAt: 'Save-More',
    bestPrice: 3.65,
    barcode: '78910002',
  },
  {
    id: 'prod_3',
    name: 'Lactose Free Milk',
    brand: 'PureDairy',
    size: '0.5 Gallon',
    category: 'Dairy',
    currentPrice: 4.95,
    avgPrice: 4.95,
    historicalPrice: 4.95,
    percentVsLastMonth: 'Stable',
    imageUrl: IMAGES.pitcherMilkTable,
    sparklineType: 'stable',
    trend90d: [30, 30, 30, 30, 30],
    bestPriceAt: 'Fresh Mart',
    bestPrice: 4.85,
    barcode: '78910003',
  },
  {
    id: 'prod_4',
    name: 'Grass-Fed Whole',
    brand: "Nature's Best",
    size: '1 Gallon',
    category: 'Dairy',
    currentPrice: 6.20,
    avgPrice: 6.20,
    historicalPrice: 6.35,
    percentVsLastMonth: '-2%',
    imageUrl: IMAGES.grassFedWholeMilk,
    sparklineType: 'slight-down',
    trend90d: [60, 60, 50, 50, 40],
    bestPriceAt: 'Grocerly',
    bestPrice: 5.99,
    barcode: '78910004',
  },
  {
    id: 'prod_coffee',
    name: 'Premium Arabica Coffee',
    brand: 'Premium Arabica',
    size: '250g • Ground',
    category: 'Coffee',
    currentPrice: 8.49,
    avgPrice: 8.25,
    historicalPrice: 7.99,
    percentVsLastMonth: '+12% vs last month',
    imageUrl: IMAGES.arabicaCoffee,
    sparklineType: 'up',
    trend90d: [40, 50, 60, 110, 120],
    bestPriceAt: 'Grocerly',
    bestPrice: 7.99,
    barcode: '78910005',
  },
  {
    id: 'prod_basmati',
    name: 'Premium Basmati Rice',
    brand: 'Basmati Rice',
    size: '5kg Family Pack • Long Grain',
    category: 'Rice & Grains',
    currentPrice: 14.50,
    avgPrice: 18.60,
    historicalPrice: 22.40,
    percentVsLastMonth: '22% below average',
    imageUrl: IMAGES.premiumBasmatiRice,
    sparklineType: 'down',
    trend90d: [120, 100, 80, 50, 40],
    bestPriceAt: 'Save-More',
    bestPrice: 13.90,
    barcode: '78910006',
  }
];

// Screen 2 Shopping Checklist & Screen 7 list stats
export const ACTIVE_LIST_ITEMS: ListItem[] = [
  {
    id: 'list_item_1',
    name: 'Rice',
    size: '5kg Bag',
    category: 'Rice & Grains',
    avgPrice: 24.50,
    bestPrice: 19.99,
    checked: true,
    imageUrl: IMAGES.riceBurlapMacro,
    alternative: {
      name: 'Traditional Rice',
      price: 9.00,
      savings: 3.50,
      imageUrl: IMAGES.traditionalRice
    }
  },
  {
    id: 'list_item_2',
    name: 'Beans',
    size: '1kg Pack',
    category: 'Legumes',
    avgPrice: 8.20,
    bestPrice: 6.50,
    checked: false,
    imageUrl: IMAGES.blackBeansGlass
  },
  {
    id: 'list_item_3',
    name: 'Milk',
    size: 'Pack of 6 (1L each)',
    category: 'Dairy',
    avgPrice: 14.50,
    bestPrice: 12.40,
    checked: false,
    imageUrl: IMAGES.milkCartonsCounter
  }
];

// Alternate items list for showing selected Premium Rice comparison in lists screen
export const ALTERNATIVE_COMPARISON_ACTIVE = {
  selectedName: 'Premium Rice',
  selectedPrice: 12.50,
  selectedImg: IMAGES.premiumRice,
  altName: 'Traditional Rice',
  altPrice: 9.00,
  altImg: IMAGES.traditionalRice,
  savings: 3.50
};

// Map screen floating pins
export const INITIAL_MAP_MARKERS: MapMarker[] = [
  {
    id: 'marker_1',
    lat: 37.7749,
    lng: -122.4194,
    price: 4.99,
    storeName: 'Supermarket A',
    topPercent: '25%',
    leftPercent: '33%',
    animationDelay: '0s'
  },
  {
    id: 'marker_2',
    lat: 37.7833,
    lng: -122.4167,
    price: 5.25,
    storeName: 'Fresh Mart',
    topPercent: '50%',
    leftPercent: '66%',
    animationDelay: '0.5s'
  },
  {
    id: 'marker_3',
    lat: 37.7667,
    lng: -122.4250,
    price: 4.85,
    storeName: 'Save-More',
    topPercent: '71%',
    leftPercent: '58%',
    animationDelay: '1.2s'
  }
];

export const CROWDSOURCED_DEALS: CrowdsourcedDeal[] = [
  {
    id: 'deal_1',
    storeName: 'Supermarket A',
    productName: 'Rice 5kg • Premium Brand',
    price: 4.99,
    badge: 'Best Deal',
    imageUrl: IMAGES.premiumRice,
    updatedTimeLabel: 'Updated 12 mins ago'
  },
  {
    id: 'deal_2',
    storeName: 'Fresh Mart',
    productName: 'Rice 5kg • Organic Select',
    price: 5.25,
    imageUrl: IMAGES.staplePackKitchen,
    updatedTimeLabel: 'Updated 45 mins ago'
  },
  {
    id: 'deal_3',
    storeName: 'Save-More',
    productName: 'Rice 5kg • Value Pack',
    price: 4.85,
    imageUrl: IMAGES.minimalistShelf,
    updatedTimeLabel: 'Updated 3 hours ago'
  }
];

// Screen 4 Saving elements
export const RECENT_SAVINGS_HITS: SavingsHistoryItem[] = [
  {
    id: 'hit_1',
    name: 'Almond Milk 1L',
    storeName: 'Whole Foods Market',
    savings: 2.40,
  },
  {
    id: 'hit_2',
    name: 'Avocado (3 pack)',
    storeName: "Trader Joe's",
    savings: 1.85,
  }
];
export const MONTHLY_SAVINGS_CHART = [
  { month: 'MAY', value: 40, active: false },
  { month: 'JUN', value: 65, active: false },
  { month: 'JUL', value: 55, active: false },
  { month: 'AUG', value: 85, active: false },
  { month: 'SEP', value: 100, active: true },
];
export const TOP_DEAL_MONTH = {
  name: 'Starbucks Dark Roast',
  price: 12.49,
  strikePrice: 18.40,
  discountLabel: '32% below avg.',
  imageUrl: IMAGES.coffeeBurlap
};
