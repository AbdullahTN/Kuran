export type ThemeMode = 'cream' | 'sepia' | 'dark';

export interface AppPalette {
  mode: ThemeMode;
  isDark: boolean;
  bg: string;
  surface: string;
  surfaceSoft: string;
  border: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  gold: string;
  goldSoft: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  arabicText: string;
  onPrimary: string;
  danger: string;
  success: string;
  tabBarBg: string;
  heroGradient: [string, string, string];
  goldGradient: [string, string];
  tajweed: {
    allah: string;
    madd: string;
    ghunnah: string;
    qalqalah: string;
  };
}

export const PALETTES: Record<ThemeMode, AppPalette> = {
  cream: {
    mode: 'cream',
    isDark: false,
    bg: '#FAF6EE',
    surface: '#FFFFFF',
    surfaceSoft: '#F2EBD9',
    border: '#E6DCC7',
    primary: '#0E4D3B',
    primaryLight: '#176B53',
    primaryDark: '#083226',
    gold: '#C59A42',
    goldSoft: '#F6ECD4',
    text: '#1A2420',
    textSecondary: '#4E5F58',
    textMuted: '#7E8D86',
    arabicText: '#111D18',
    onPrimary: '#FAF6EE',
    danger: '#B83B3B',
    success: '#1B7A56',
    tabBarBg: '#FFFFFF',
    heroGradient: ['#0B3D2F', '#0F523E', '#166950'],
    goldGradient: ['#D6AE5A', '#B58932'],
    tajweed: {
      allah: '#0E6B4F',
      madd: '#B23A48',
      ghunnah: '#2A7B5F',
      qalqalah: '#246699',
    },
  },
  sepia: {
    mode: 'sepia',
    isDark: false,
    bg: '#F3E9D4',
    surface: '#FAF2E1',
    surfaceSoft: '#E9DBBE',
    border: '#DCCBA8',
    primary: '#144B3A',
    primaryLight: '#1F634E',
    primaryDark: '#0B3025',
    gold: '#B6882E',
    goldSoft: '#EFE0BE',
    text: '#292014',
    textSecondary: '#5D4F3B',
    textMuted: '#887862',
    arabicText: '#1D150B',
    onPrimary: '#FAF2E1',
    danger: '#A63A3A',
    success: '#1E6F4E',
    tabBarBg: '#FAF2E1',
    heroGradient: ['#103B2E', '#164E3D', '#1F644F'],
    goldGradient: ['#CC9E43', '#A67A25'],
    tajweed: {
      allah: '#11634A',
      madd: '#A33440',
      ghunnah: '#256E55',
      qalqalah: '#225985',
    },
  },
  dark: {
    mode: 'dark',
    isDark: true,
    bg: '#0A1411',
    surface: '#12211C',
    surfaceSoft: '#192D26',
    border: '#233D34',
    primary: '#26A67E',
    primaryLight: '#36C296',
    primaryDark: '#0D4A38',
    gold: '#DFB864',
    goldSoft: '#2A2517',
    text: '#F3EFE6',
    textSecondary: '#AFC1B9',
    textMuted: '#788C84',
    arabicText: '#FAF6EE',
    onPrimary: '#081813',
    danger: '#E06666',
    success: '#34C08A',
    tabBarBg: '#101D18',
    heroGradient: ['#0D2E24', '#134234', '#1B5A47'],
    goldGradient: ['#E3BE6C', '#BC923B'],
    tajweed: {
      allah: '#E3BE6C',
      madd: '#F07F8B',
      ghunnah: '#4AD1A3',
      qalqalah: '#6EB5F0',
    },
  },
};
