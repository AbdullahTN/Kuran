import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  lineLimit,
  multilineTextAlignment,
  padding,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type WidgetVisualStyle = 'emerald' | 'cream' | 'obsidian';

export type DailyVerseWidgetProps = {
  surahId: number;
  ayahNumber: number;
  surahName: string;
  arabic: string;
  turkish: string;
  shortQuote: string;
  reflection: string;
  tag: string;
  visualStyle: WidgetVisualStyle;
  isLocked: boolean;
  trialDaysLeft: number;
  isPro: boolean;
};

const DailyVerseWidgetComponent = (
  props: DailyVerseWidgetProps,
  environment: WidgetEnvironment
) => {
  'widget';

  const family = environment.widgetFamily ?? 'systemMedium';
  const style = props.visualStyle ?? 'emerald';

  const bgColor =
    style === 'cream' ? '#FAF6EE' : style === 'obsidian' ? '#0C1613' : '#0D4A38';
  const primaryText =
    style === 'cream' ? '#1A2420' : '#FAF6EE';
  const secondaryText =
    style === 'cream' ? '#4E5F58' : '#D5E5DE';
  const goldColor =
    style === 'cream' ? '#B3852C' : '#E2BC6B';

  const deepLink = props.isLocked
    ? 'nurkuran://paywall?source=widget'
    : `nurkuran://surah/${props.surahId}?ayah=${props.ayahNumber}`;

  // Lock Screen inline widget
  if (family === 'accessoryInline') {
    const inlineText = props.isLocked
      ? 'Nur Pro ile Günün Ayeti'
      : `${props.surahName} ${props.ayahNumber}: ${props.shortQuote || props.turkish}`;
    return (
      <Text modifiers={[lineLimit(1), widgetURL(deepLink)]}>{inlineText}</Text>
    );
  }

  // Lock Screen circular widget
  if (family === 'accessoryCircular') {
    return (
      <VStack
        alignment="center"
        spacing={2}
        modifiers={[containerBackground('#0D4A38', 'widget'), widgetURL(deepLink)]}
      >
        <Text modifiers={[font({ size: 11, weight: 'bold' })]}>
          {props.isLocked ? 'PRO' : 'AYET'}
        </Text>
        <Text modifiers={[font({ size: 10 })]}>
          {props.isLocked ? 'Kilidi Aç' : `${props.surahId}:${props.ayahNumber}`}
        </Text>
      </VStack>
    );
  }

  // Lock Screen rectangular widget
  if (family === 'accessoryRectangular') {
    if (props.isLocked) {
      return (
        <VStack
          alignment="leading"
          spacing={1}
          modifiers={[containerBackground('#0D4A38', 'widget'), widgetURL(deepLink)]}
        >
          <Text modifiers={[font({ size: 11, weight: 'bold' })]}>
            Günün Ayeti • Nur Pro
          </Text>
          <Text modifiers={[font({ size: 10.5 }), lineLimit(3)]}>
            14 günlük deneme bitti. Devam etmek için Pro’yu açın.
          </Text>
        </VStack>
      );
    }
    return (
      <VStack
        alignment="leading"
        spacing={1}
        modifiers={[containerBackground('#0D4A38', 'widget'), widgetURL(deepLink)]}
      >
        <Text modifiers={[font({ size: 11, weight: 'bold' }), lineLimit(1)]}>
          {props.surahName} • {props.ayahNumber}
        </Text>
        <Text modifiers={[font({ size: 10.5 }), lineLimit(3)]}>
          {props.shortQuote || props.turkish}
        </Text>
      </VStack>
    );
  }

  // Expired 14-day trial Home Screen lock state
  if (props.isLocked) {
    return (
      <VStack
        alignment="leading"
        spacing={6}
        modifiers={[
          padding({ all: 14 }),
          containerBackground(bgColor, 'widget'),
          widgetURL(deepLink),
        ]}
      >
        <HStack>
          <Text
            modifiers={[
              font({ size: 11, weight: 'bold' }),
              foregroundStyle(goldColor),
            ]}
          >
            NUR KUR’AN PRO
          </Text>
          <Spacer />
        </HStack>
        <Spacer />
        <Text
          modifiers={[
            font({ size: family === 'systemSmall' ? 13 : 15, weight: 'semibold' }),
            foregroundStyle(primaryText),
            lineLimit(3),
          ]}
        >
          14 günlük ücretsiz widget denemeniz sona erdi.
        </Text>
        <Text
          modifiers={[
            font({ size: 11 }),
            foregroundStyle(secondaryText),
            lineLimit(2),
          ]}
        >
          Ana ve kilit ekranında Günün Ayeti’ne devam etmek için Pro’ya geçin.
        </Text>
        <Spacer />
        <Text
          modifiers={[
            font({ size: 11, weight: 'bold' }),
            foregroundStyle(goldColor),
          ]}
        >
          Pro’yu Aç →
        </Text>
      </VStack>
    );
  }

  // Small Home Screen widget
  if (family === 'systemSmall') {
    return (
      <VStack
        alignment="leading"
        spacing={6}
        modifiers={[
          padding({ all: 12 }),
          containerBackground(bgColor, 'widget'),
          widgetURL(deepLink),
        ]}
      >
        <Text
          modifiers={[
            font({ size: 10, weight: 'bold' }),
            foregroundStyle(goldColor),
            lineLimit(1),
          ]}
        >
          GÜNÜN AYETİ
        </Text>
        <Spacer />
        <Text
          modifiers={[
            font({ size: 13, weight: 'medium' }),
            foregroundStyle(primaryText),
            lineLimit(4),
          ]}
        >
          {props.shortQuote || props.turkish}
        </Text>
        <Spacer />
        <Text
          modifiers={[
            font({ size: 10, weight: 'semibold' }),
            foregroundStyle(goldColor),
            lineLimit(1),
          ]}
        >
          {props.surahName}, {props.ayahNumber}
        </Text>
      </VStack>
    );
  }

  // Large Home Screen widget
  if (family === 'systemLarge') {
    return (
      <VStack
        alignment="leading"
        spacing={10}
        modifiers={[
          padding({ all: 16 }),
          containerBackground(bgColor, 'widget'),
          widgetURL(deepLink),
        ]}
      >
        <HStack>
          <Text
            modifiers={[
              font({ size: 11, weight: 'bold' }),
              foregroundStyle(goldColor),
            ]}
          >
            GÜNÜN AYETİ • {props.tag.toUpperCase()}
          </Text>
          <Spacer />
          {!props.isPro && props.trialDaysLeft > 0 ? (
            <Text
              modifiers={[
                font({ size: 10, weight: 'medium' }),
                foregroundStyle(secondaryText),
              ]}
            >
              {props.trialDaysLeft} gün kaldı
            </Text>
          ) : null}
        </HStack>

        <Spacer />

        <Text
          modifiers={[
            font({ size: 22, weight: 'semibold' }),
            foregroundStyle(primaryText),
            multilineTextAlignment('trailing'),
            lineLimit(4),
          ]}
        >
          {props.arabic}
        </Text>

        <Text
          modifiers={[
            font({ size: 15, weight: 'medium' }),
            foregroundStyle(primaryText),
            lineLimit(5),
          ]}
        >
          “{props.turkish}”
        </Text>

        <Text
          modifiers={[
            font({ size: 12 }),
            foregroundStyle(secondaryText),
            lineLimit(3),
          ]}
        >
          {props.reflection}
        </Text>

        <Spacer />

        <HStack>
          <Text
            modifiers={[
              font({ size: 12, weight: 'bold' }),
              foregroundStyle(goldColor),
            ]}
          >
            {props.surahName} Suresi, {props.ayahNumber}. Ayet
          </Text>
          <Spacer />
          <Text
            modifiers={[
              font({ size: 11, weight: 'semibold' }),
              foregroundStyle(secondaryText),
            ]}
          >
            Dinle →
          </Text>
        </HStack>
      </VStack>
    );
  }

  // Medium Home Screen widget (default)
  return (
    <VStack
      alignment="leading"
      spacing={6}
      modifiers={[
        padding({ all: 14 }),
        containerBackground(bgColor, 'widget'),
        widgetURL(deepLink),
      ]}
    >
      <HStack>
        <Text
          modifiers={[
            font({ size: 10, weight: 'bold' }),
            foregroundStyle(goldColor),
          ]}
        >
          GÜNÜN AYETİ • {props.surahName.toUpperCase()} {props.ayahNumber}
        </Text>
        <Spacer />
        {!props.isPro && props.trialDaysLeft > 0 ? (
          <Text
            modifiers={[
              font({ size: 10 }),
              foregroundStyle(secondaryText),
            ]}
          >
            Deneme: {props.trialDaysLeft}g
          </Text>
        ) : null}
      </HStack>

      <Text
        modifiers={[
          font({ size: 17, weight: 'semibold' }),
          foregroundStyle(primaryText),
          multilineTextAlignment('trailing'),
          lineLimit(2),
        ]}
      >
        {props.arabic}
      </Text>

      <Text
        modifiers={[
          font({ size: 13, weight: 'medium' }),
          foregroundStyle(secondaryText),
          lineLimit(3),
        ]}
      >
        “{props.turkish}”
      </Text>
    </VStack>
  );
};

const DailyVerseWidget = createWidget<DailyVerseWidgetProps>(
  'DailyVerseWidget',
  DailyVerseWidgetComponent,
  {
    surahId: 94,
    ayahNumber: 5,
    surahName: 'İnşirâh',
    arabic: 'فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا',
    turkish: 'Şüphesiz güçlükle beraber bir kolaylık vardır.',
    shortQuote: 'Şüphesiz güçlükle beraber bir kolaylık vardır.',
    reflection: 'Her darlığın hemen yanında Allah’ın hazırladığı bir kolaylık vardır.',
    tag: 'Umut & Ferahlık',
    visualStyle: 'emerald',
    isLocked: false,
    trialDaysLeft: 14,
    isPro: false,
  }
);

export default DailyVerseWidget;
