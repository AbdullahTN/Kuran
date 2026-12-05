import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { font, foregroundStyle, lineLimit, padding } from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity } from 'expo-widgets';

export type NurLiveActivityProps = {
  mode: 'recitation' | 'prayer';
  title: string;
  subtitle: string;
  badge: string;
};

const NurLiveActivityLayout = (props: NurLiveActivityProps) => {
  'widget';

  return {
    banner: (
      <HStack modifiers={[padding({ horizontal: 16, vertical: 12 })]}>
        <VStack alignment="leading" spacing={3}>
          <Text
            modifiers={[
              font({ size: 11, weight: 'bold' }),
              foregroundStyle('#E2BC6B'),
            ]}
          >
            {props.mode === 'recitation' ? 'NUR KUR’AN • TİLAVET' : 'NUR KUR’AN • NAMAZ VAKTİ'}
          </Text>
          <Text
            modifiers={[
              font({ size: 15, weight: 'semibold' }),
              foregroundStyle('#FAF6EE'),
              lineLimit(1),
            ]}
          >
            {props.title}
          </Text>
          <Text
            modifiers={[
              font({ size: 12 }),
              foregroundStyle('#CFE2DA'),
              lineLimit(1),
            ]}
          >
            {props.subtitle}
          </Text>
        </VStack>
        <Spacer />
        <Text
          modifiers={[
            font({ size: 14, weight: 'bold' }),
            foregroundStyle('#E2BC6B'),
          ]}
        >
          {props.badge}
        </Text>
      </HStack>
    ),
    compactLeading: (
      <Text
        modifiers={[
          font({ size: 12, weight: 'bold' }),
          foregroundStyle('#E2BC6B'),
        ]}
      >
        {props.mode === 'recitation' ? 'Kur’an' : 'Vakit'}
      </Text>
    ),
    compactTrailing: (
      <Text
        modifiers={[
          font({ size: 12, weight: 'semibold' }),
          foregroundStyle('#FAF6EE'),
        ]}
      >
        {props.badge}
      </Text>
    ),
    minimal: (
      <Text
        modifiers={[
          font({ size: 11, weight: 'bold' }),
          foregroundStyle('#E2BC6B'),
        ]}
      >
        {props.mode === 'recitation' ? '♪' : '☾'}
      </Text>
    ),
    expandedCenter: (
      <VStack alignment="leading" spacing={4}>
        <Text
          modifiers={[
            font({ size: 14, weight: 'bold' }),
            foregroundStyle('#FAF6EE'),
            lineLimit(1),
          ]}
        >
          {props.title}
        </Text>
        <Text
          modifiers={[
            font({ size: 12 }),
            foregroundStyle('#CFE2DA'),
            lineLimit(1),
          ]}
        >
          {props.subtitle}
        </Text>
      </VStack>
    ),
    expandedTrailing: (
      <Text
        modifiers={[
          font({ size: 13, weight: 'bold' }),
          foregroundStyle('#E2BC6B'),
        ]}
      >
        {props.badge}
      </Text>
    ),
  };
};

const NurLiveActivity = createLiveActivity<NurLiveActivityProps>(
  'NurLiveActivity',
  NurLiveActivityLayout
);

export default NurLiveActivity;
