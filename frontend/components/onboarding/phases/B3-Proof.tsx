import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Dimensions, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  useAnimatedRef,
} from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { PhaseTemplate } from '../PhaseTemplate';
import { theme } from '../../../constants/theme';
import { SmokelessCard, SmokelessCardData, CARD_GRADIENTS, SMOKELESS_CARD_DEFAULT_WIDTH, SMOKELESS_CARD_ASPECT_RATIO } from '../SmokelessCard';
import Star from '../../../assets/icons/star.svg';

const BARLEY_SVG = `<svg viewBox="0 0 100 136" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M48.6257 9.04123C48.8033 9.09023 48.9727 9.17203 49.1049 9.30723C49.3711 9.57893 49.4802 9.97693 49.3776 10.3435C49.2634 10.7532 46.5462 20.4233 42.4986 24.4619C40.0722 26.9028 37.848 27.8254 35.6973 27.2491C34.7154 26.986 33.7479 26.4373 32.7927 25.5076C31.6564 24.3996 30.4785 22.9969 30.465 21.0999C30.4547 19.4459 31.3431 17.7791 33.1466 15.9704C37.1945 11.9231 47.6353 9.14683 48.0778 9.03203C48.2602 8.98403 48.4481 8.99233 48.6257 9.04123ZM21.8182 9.97663C21.9899 10.0406 22.1589 10.1598 22.2801 10.3068C22.5531 10.6353 28.9299 18.3659 29.9649 23.9931C30.8728 28.928 29.36 31.7249 25.2758 32.5063C24.2331 32.7003 22.9711 32.852 21.7612 32.5278C19.5798 31.9433 18.2184 30.0418 17.603 26.7352C16.5741 21.1096 20.3278 11.0094 20.4861 10.5829C20.6194 10.2267 20.9134 9.96813 21.2875 9.90323C21.4763 9.87193 21.6463 9.91343 21.8182 9.97663ZM39.4628 28.6021C44.859 30.048 50.8594 33.5051 51.1134 33.6502C51.4475 33.8411 51.6357 34.1639 51.6303 34.5456C51.6264 34.9298 51.4362 35.3192 51.0983 35.5038C50.7208 35.7131 41.7657 40.5794 35.9082 40.5841C34.6155 40.5855 33.452 40.4763 32.4969 40.2204C29.6293 39.452 28.23 37.5651 28.193 34.4576C28.1795 32.8974 28.327 31.1041 29.6584 29.759C30.8449 28.56 32.7286 27.9881 35.3626 27.985C36.5253 27.9839 37.8934 28.1816 39.4628 28.6021ZM11.0736 27.7376C11.2561 27.755 11.4786 27.8467 11.6342 27.9562C11.9819 28.2034 20.1344 34.0432 22.5838 39.215C24.7354 43.7566 24.0028 46.8418 20.2652 48.6385C18.949 49.27 17.3965 49.865 15.7224 49.4165C14.0072 48.9569 12.5576 47.5634 11.3783 45.0877C8.92624 39.9174 9.87024 29.1865 9.91244 28.7333C9.94554 28.3546 10.2093 28.0318 10.5555 27.8736C10.7306 27.795 10.891 27.7206 11.0736 27.7376ZM45.4337 43.5492C45.7348 43.6829 46.099 43.93 46.1948 44.3035C46.2907 44.677 46.1181 45.1135 45.8382 45.3776C45.5247 45.6767 38.0597 52.7057 32.3902 54.227C30.2832 54.7941 28.6282 54.8702 27.2272 54.4948C24.3576 53.7259 23.5745 51.1416 23.3325 50.2864C22.9116 48.7844 22.6109 47.0306 23.5438 45.3894C24.3773 43.9219 26.0311 42.8955 28.5947 42.202C34.2791 40.6825 44.9813 43.4302 45.4337 43.5492ZM44.7337 52.5809C44.9042 52.6544 45.0822 52.7552 45.1957 52.9111C45.4246 53.2234 45.4829 53.6259 45.3228 53.9771C45.1423 54.3713 40.8351 63.688 36.1375 67.2024C33.5912 69.1048 31.3921 69.7837 29.4613 69.2663C28.2616 68.9449 27.2211 68.1695 26.2449 66.8909C25.2951 65.6457 24.3391 64.123 24.5981 62.2528C24.8305 60.5802 25.9724 58.9972 28.097 57.4111C32.8016 53.9119 43.7409 52.5642 44.203 52.5075C44.3942 52.4841 44.5634 52.5067 44.7337 52.5809ZM7.40474 49.3898C7.81654 49.5045 17.5253 52.2519 21.5873 56.286C25.1633 59.8333 25.4754 63.0151 22.5688 65.9747C21.7217 66.8353 19.7112 68.7866 16.8601 68.0226C15.607 67.6869 14.3384 66.8797 12.9846 65.5394C8.91404 61.4963 6.14384 51.1149 6.02904 50.6724C5.92944 50.3045 6.09674 49.9288 6.36804 49.6624C6.63964 49.3962 6.97024 49.2778 7.40474 49.3898ZM45.9238 63.2886C46.1068 63.3214 46.2569 63.43 46.4029 63.5546C46.6948 63.8045 46.8315 64.1675 46.7571 64.5439C46.6736 64.9706 44.6508 75.0607 40.8787 79.5496C38.4618 82.44 36.0882 83.4948 33.7301 82.863C32.8797 82.6351 32.0873 82.2191 31.206 81.4986C29.99 80.4991 28.7086 79.2278 28.5355 77.3431C28.3812 75.6593 29.1395 73.8563 30.8366 71.8364C34.5943 67.3437 44.9237 63.5044 45.3587 63.3436C45.5393 63.2775 45.7408 63.2556 45.9238 63.2886ZM28.5355 77.3431C28.7646 78.5102 28.5528 79.8234 27.9058 81.2335C27.2223 82.7082 25.617 86.1931 20.8638 84.9194C20.2147 84.7455 19.4917 84.4241 18.7501 84.0778C13.5702 81.6441 7.40634 72.8131 7.14594 72.4373C6.93044 72.1242 6.93564 71.6676 7.10024 71.3242C7.26564 70.9789 7.63164 70.7687 8.01274 70.7431C8.33614 70.7197 15.9808 70.195 21.3934 71.6453C22.2541 71.8759 23.0556 72.1653 23.7169 72.4743C26.5638 73.8095 28.1537 75.3979 28.5355 77.3431ZM51.0539 72.644C51.4013 72.8099 51.6292 73.1097 51.6522 73.4923C51.6794 73.9245 52.304 84.206 49.835 89.5174C47.9516 93.5725 45.3794 95.2035 42.2736 94.3715C41.8238 94.2505 41.3997 94.0815 40.96 93.8815C39.5328 93.2265 37.9795 92.2735 37.3254 90.4995C36.7448 88.9199 37.0192 87.0516 38.1329 84.6618C40.6117 79.3465 49.5587 72.9572 49.9408 72.6897C50.2571 72.4706 50.7008 72.4745 51.0539 72.644ZM59.4279 82.731C59.7893 82.8611 60.0417 83.1536 60.1076 83.5323C60.1772 83.9627 61.8183 94.1065 59.917 99.6495C58.3082 104.274 55.7745 106.039 52.1366 105.064C51.9497 105.014 51.7534 104.972 51.5589 104.909C51.3933 104.853 51.2303 104.771 51.0625 104.708C58.4421 110.356 72.7076 119.714 91.4418 123.99C93.2438 127.535 88.5438 127.616 88.5438 127.616C88.5438 127.616 62.8185 120.701 49.217 105.176C49.3052 105.559 49.3353 105.955 49.3739 106.388C49.5108 107.939 49.5121 109.748 48.2937 111.19C47.2011 112.482 45.3991 113.209 42.7431 113.418C41.0231 113.551 38.7851 113.252 36.1004 112.532C31.3019 111.246 26.6517 109.075 26.4557 108.985C26.1083 108.819 25.9011 108.458 25.8746 108.072C25.848 107.686 26.0195 107.307 26.3424 107.097C26.7074 106.86 35.3725 101.291 41.2299 100.835C43.4165 100.664 45.112 100.913 46.4088 101.534C46.0804 101.057 45.7209 100.591 45.4174 100.099C45.4174 100.099 46.3267 100.924 47.7053 102.088C47.6737 102.03 47.6409 101.985 47.6113 101.925C46.8702 100.41 46.8971 98.4665 47.7597 95.9785C49.6681 90.4425 57.9938 83.2291 58.3446 82.9224C58.6341 82.6719 59.0642 82.6093 59.4279 82.731ZM34.2374 88.1589C37.021 89.237 38.1684 91.3185 37.8558 94.4265C37.6836 95.9805 37.3033 97.7285 35.8299 98.9055C34.5086 99.9585 32.5951 100.32 29.9596 100.016C29.387 99.9505 28.8144 99.8465 28.192 99.6795C22.4959 98.1535 15.2088 92.7685 14.9001 92.5405C14.5892 92.3125 14.4153 91.9795 14.4646 91.5985C14.5136 91.2175 14.7499 90.8825 15.1077 90.7385C15.5097 90.5775 25.0892 86.7413 30.9292 87.4101C32.2163 87.5552 33.3095 87.7995 34.2374 88.1589Z" fill="#fcb000"/>
</svg>`;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SMOKELESS_CARD_DEFAULT_WIDTH;
const CARD_HEIGHT = CARD_WIDTH / SMOKELESS_CARD_ASPECT_RATIO;
const CARD_SPACING = 40;
const SIDE_CARD_SHIFT = 100;

// Calculate date X days ago
const daysAgo = (days: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

const fakeProfiles: SmokelessCardData[] = [
  {
    name: 'Sarah M.',
    quitDate: daysAgo(87),
    yearsReclaimed: 0.8,
    achievementCount: 5,
    gradientColors: CARD_GRADIENTS.slate,
    textureVariant: 1,
  },
  {
    name: 'David L.',
    quitDate: daysAgo(142),
    yearsReclaimed: 1.3,
    achievementCount: 8,
    gradientColors: CARD_GRADIENTS.charcoal,
    textureVariant: 2,
  },
  {
    name: 'Jennifer K.',
    quitDate: daysAgo(365),
    yearsReclaimed: 3.2,
    achievementCount: 12,
    gradientColors: CARD_GRADIENTS.silver,
    textureVariant: 3,
  },
  {
    name: 'Michael R.',
    quitDate: daysAgo(52),
    yearsReclaimed: 0.5,
    achievementCount: 4,
    gradientColors: CARD_GRADIENTS.steel,
    textureVariant: 4,
  },
  {
    name: 'Lisa T.',
    quitDate: daysAgo(210),
    yearsReclaimed: 1.9,
    achievementCount: 9,
    gradientColors: CARD_GRADIENTS.graphite,
    textureVariant: 5,
  },
];

// Carousel Card Component with 3D transforms
interface CarouselCardProps {
  data: SmokelessCardData;
  index: number;
  scrollX: any; // Reanimated SharedValue
}

const CarouselCard: React.FC<CarouselCardProps> = ({ data, index, scrollX }) => {
  const animatedStyle = useAnimatedStyle(() => {
    // Calculate input range based on the card's position from scroll center
    const cardPosition = index * (CARD_WIDTH + CARD_SPACING);
    const inputRange = [
      cardPosition - (CARD_WIDTH + CARD_SPACING) * 2,
      cardPosition - (CARD_WIDTH + CARD_SPACING),
      cardPosition,
      cardPosition + (CARD_WIDTH + CARD_SPACING),
      cardPosition + (CARD_WIDTH + CARD_SPACING) * 2,
    ];

    // Scale: Center card is full size, side cards are smaller
    const scale = interpolate(
      scrollX.value,
      inputRange,
      [0.75, 0.85, 1, 0.85, 0.75],
      Extrapolation.CLAMP
    );

    // Opacity: Center card is opaque, far cards fade out
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0.3, 0.6, 1, 0.6, 0.3],
      Extrapolation.CLAMP
    );

    // RotateY: Creates the curved carousel effect
    const rotateY = interpolate(
      scrollX.value,
      inputRange,
      [45, 25, 0, -25, -45],
      Extrapolation.CLAMP
    );

    // TranslateX: Pushes side cards back to create depth
    const translateX = interpolate(
      scrollX.value,
      inputRange,
      [-SIDE_CARD_SHIFT, -SIDE_CARD_SHIFT / 2, 0, SIDE_CARD_SHIFT / 2, SIDE_CARD_SHIFT],
      Extrapolation.CLAMP
    );

    return {
      transform: [
        { perspective: 1000 },
        { translateX },
        { scale },
        { rotateY: `${rotateY}deg` },
      ],
      opacity,
    };
  });

  return (
    <Animated.View style={[styles.cardWrapper, animatedStyle]}>
      <SmokelessCard data={data} width={CARD_WIDTH} />
    </Animated.View>
  );
};

export const B3Proof: React.FC = () => {
  const scrollX = useSharedValue(0);
  const scrollViewRef = useAnimatedRef<Animated.ScrollView>();
  const [scrollEnabled, setScrollEnabled] = useState(false);

  // Create looped profiles array
  const loopedProfiles = [
    ...fakeProfiles,
    ...fakeProfiles,
    ...fakeProfiles,
  ];

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  // Auto-scroll animation on mount
  useEffect(() => {
    const autoScroll = async () => {
      const cardsToShow = 4; // Number of cards to auto-scroll through
      const scrollDuration = 600; // Duration per card transition in ms
      const pauseDuration = 400; // Pause duration at each card

      // Wait a bit before starting
      await new Promise(resolve => setTimeout(resolve, 500));

      for (let i = 1; i <= cardsToShow; i++) {
        const offset = i * (CARD_WIDTH + CARD_SPACING);

        scrollViewRef.current?.scrollTo({
          x: offset,
          animated: true,
        });

        // Pause at each card
        await new Promise(resolve => setTimeout(resolve, scrollDuration + pauseDuration));
      }

      // Enable user scrolling after animation completes
      setScrollEnabled(true);
    };

    autoScroll();
  }, []);

  return (
    <PhaseTemplate
      imageDescription="Social screenshot collage (user progress cards '+87 days smoke-free')"
      gradientColors={theme.sectionB.backgroundGradient}
      topPadding={50}
      title="People Just Like You Quit Every Day"
      subtitle="Every card represents someone who chose change — and succeeded."
      textAlign="center"
      continueButtonAppearDelay={2000}
      buttonText='Generate My Plan'
      contentPaddingHorizontal={0}
    >
      <View style={styles.carouselContainer}>
        <Animated.ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={CARD_WIDTH + CARD_SPACING}
          snapToAlignment="start"
          decelerationRate="fast"
          contentContainerStyle={styles.scrollContent}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          pagingEnabled={false}
          scrollEnabled={scrollEnabled}
        >
          {loopedProfiles.map((profile, index) => (
            <CarouselCard
              key={`${profile.name}-${index}`}
              data={profile}
              index={index}
              scrollX={scrollX}
            />
          ))}
        </Animated.ScrollView>
      </View>

      {/* Social Proof Section */}
      <View style={styles.socialProofContainer}>
        {/* Rating with Barley */}
        <View style={styles.barleyContainer}>
          <View style={styles.barleyLeft}>
            <SvgXml xml={BARLEY_SVG} width={50} height={68} />
          </View>
          <View style={styles.ratingContainer}>
            <View style={styles.starsRow}>
              <Star width={20} height={20} />
              <Star width={20} height={20} />
              <Star width={20} height={20} />
              <Star width={20} height={20} />
              <Star width={20} height={20} />
            </View>
            <Text style={styles.ratingText}>4.8 average rating</Text>
            <Text style={styles.reviewCount}>12,400+ reviews</Text>
          </View>
          <View style={styles.barleyRight}>
            <SvgXml xml={BARLEY_SVG} width={50} height={68} />
          </View>
        </View>
      </View>
    </PhaseTemplate>
  );
};

const SIDE_PADDING = (SCREEN_WIDTH - CARD_WIDTH) / 2;
const CAROUSEL_HEIGHT = CARD_HEIGHT + 60; // Extra space for 3D transforms and shadows

const styles = StyleSheet.create({
  carouselContainer: {
    marginTop: theme.spacing.xl,
    height: CAROUSEL_HEIGHT,
    overflow: 'visible',
  },
  scrollContent: {
    paddingHorizontal: SIDE_PADDING,
    gap: CARD_SPACING,
  },
  cardWrapper: {
    width: CARD_WIDTH,
  },
  socialProofContainer: {
    marginTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
  barleyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  barleyLeft: {
    // Normal orientation
  },
  barleyRight: {
    transform: [{ scaleX: -1 }],
  },
  quoteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: theme.spacing.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  quoteText: {
    fontSize: 15,
    fontWeight: '500',
    fontFamily: theme.typography.fontFamilyMedium,
    color: '#1A1A1A',
    lineHeight: 22,
    marginBottom: theme.spacing.sm,
    fontStyle: 'italic',
  },
  quoteAuthor: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: theme.typography.fontFamilyMedium,
    color: '#6B7280',
  },
  ratingContainer: {
    alignItems: 'center',
    gap: 6,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: theme.typography.fontFamilySemiBold,
    color: '#1A1A1A',
    letterSpacing: 0.1,
  },
  reviewCount: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: theme.typography.fontFamilyMedium,
    color: '#6B7280',
  },
});
