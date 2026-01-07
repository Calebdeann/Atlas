import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { Image } from 'expo-image';
import { PhaseTemplate } from '../PhaseTemplate';
import { brandColors, theme } from '../../../constants/theme';

const BARLEY_SVG = `<svg viewBox="0 0 100 136" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M48.6257 9.04123C48.8033 9.09023 48.9727 9.17203 49.1049 9.30723C49.3711 9.57893 49.4802 9.97693 49.3776 10.3435C49.2634 10.7532 46.5462 20.4233 42.4986 24.4619C40.0722 26.9028 37.848 27.8254 35.6973 27.2491C34.7154 26.986 33.7479 26.4373 32.7927 25.5076C31.6564 24.3996 30.4785 22.9969 30.465 21.0999C30.4547 19.4459 31.3431 17.7791 33.1466 15.9704C37.1945 11.9231 47.6353 9.14683 48.0778 9.03203C48.2602 8.98403 48.4481 8.99233 48.6257 9.04123ZM21.8182 9.97663C21.9899 10.0406 22.1589 10.1598 22.2801 10.3068C22.5531 10.6353 28.9299 18.3659 29.9649 23.9931C30.8728 28.928 29.36 31.7249 25.2758 32.5063C24.2331 32.7003 22.9711 32.852 21.7612 32.5278C19.5798 31.9433 18.2184 30.0418 17.603 26.7352C16.5741 21.1096 20.3278 11.0094 20.4861 10.5829C20.6194 10.2267 20.9134 9.96813 21.2875 9.90323C21.4763 9.87193 21.6463 9.91343 21.8182 9.97663ZM39.4628 28.6021C44.859 30.048 50.8594 33.5051 51.1134 33.6502C51.4475 33.8411 51.6357 34.1639 51.6303 34.5456C51.6264 34.9298 51.4362 35.3192 51.0983 35.5038C50.7208 35.7131 41.7657 40.5794 35.9082 40.5841C34.6155 40.5855 33.452 40.4763 32.4969 40.2204C29.6293 39.452 28.23 37.5651 28.193 34.4576C28.1795 32.8974 28.327 31.1041 29.6584 29.759C30.8449 28.56 32.7286 27.9881 35.3626 27.985C36.5253 27.9839 37.8934 28.1816 39.4628 28.6021ZM11.0736 27.7376C11.2561 27.755 11.4786 27.8467 11.6342 27.9562C11.9819 28.2034 20.1344 34.0432 22.5838 39.215C24.7354 43.7566 24.0028 46.8418 20.2652 48.6385C18.949 49.27 17.3965 49.865 15.7224 49.4165C14.0072 48.9569 12.5576 47.5634 11.3783 45.0877C8.92624 39.9174 9.87024 29.1865 9.91244 28.7333C9.94554 28.3546 10.2093 28.0318 10.5555 27.8736C10.7306 27.795 10.891 27.7206 11.0736 27.7376ZM45.4337 43.5492C45.7348 43.6829 46.099 43.93 46.1948 44.3035C46.2907 44.677 46.1181 45.1135 45.8382 45.3776C45.5247 45.6767 38.0597 52.7057 32.3902 54.227C30.2832 54.7941 28.6282 54.8702 27.2272 54.4948C24.3576 53.7259 23.5745 51.1416 23.3325 50.2864C22.9116 48.7844 22.6109 47.0306 23.5438 45.3894C24.3773 43.9219 26.0311 42.8955 28.5947 42.202C34.2791 40.6825 44.9813 43.4302 45.4337 43.5492ZM44.7337 52.5809C44.9042 52.6544 45.0822 52.7552 45.1957 52.9111C45.4246 53.2234 45.4829 53.6259 45.3228 53.9771C45.1423 54.3713 40.8351 63.688 36.1375 67.2024C33.5912 69.1048 31.3921 69.7837 29.4613 69.2663C28.2616 68.9449 27.2211 68.1695 26.2449 66.8909C25.2951 65.6457 24.3391 64.123 24.5981 62.2528C24.8305 60.5802 25.9724 58.9972 28.097 57.4111C32.8016 53.9119 43.7409 52.5642 44.203 52.5075C44.3942 52.4841 44.5634 52.5067 44.7337 52.5809ZM7.40474 49.3898C7.81654 49.5045 17.5253 52.2519 21.5873 56.286C25.1633 59.8333 25.4754 63.0151 22.5688 65.9747C21.7217 66.8353 19.7112 68.7866 16.8601 68.0226C15.607 67.6869 14.3384 66.8797 12.9846 65.5394C8.91404 61.4963 6.14384 51.1149 6.02904 50.6724C5.92944 50.3045 6.09674 49.9288 6.36804 49.6624C6.63964 49.3962 6.97024 49.2778 7.40474 49.3898ZM45.9238 63.2886C46.1068 63.3214 46.2569 63.43 46.4029 63.5546C46.6948 63.8045 46.8315 64.1675 46.7571 64.5439C46.6736 64.9706 44.6508 75.0607 40.8787 79.5496C38.4618 82.44 36.0882 83.4948 33.7301 82.863C32.8797 82.6351 32.0873 82.2191 31.206 81.4986C29.99 80.4991 28.7086 79.2278 28.5355 77.3431C28.3812 75.6593 29.1395 73.8563 30.8366 71.8364C34.5943 67.3437 44.9237 63.5044 45.3587 63.3436C45.5393 63.2775 45.7408 63.2556 45.9238 63.2886ZM28.5355 77.3431C28.7646 78.5102 28.5528 79.8234 27.9058 81.2335C27.2223 82.7082 25.617 86.1931 20.8638 84.9194C20.2147 84.7455 19.4917 84.4241 18.7501 84.0778C13.5702 81.6441 7.40634 72.8131 7.14594 72.4373C6.93044 72.1242 6.93564 71.6676 7.10024 71.3242C7.26564 70.9789 7.63164 70.7687 8.01274 70.7431C8.33614 70.7197 15.9808 70.195 21.3934 71.6453C22.2541 71.8759 23.0556 72.1653 23.7169 72.4743C26.5638 73.8095 28.1537 75.3979 28.5355 77.3431ZM51.0539 72.644C51.4013 72.8099 51.6292 73.1097 51.6522 73.4923C51.6794 73.9245 52.304 84.206 49.835 89.5174C47.9516 93.5725 45.3794 95.2035 42.2736 94.3715C41.8238 94.2505 41.3997 94.0815 40.96 93.8815C39.5328 93.2265 37.9795 92.2735 37.3254 90.4995C36.7448 88.9199 37.0192 87.0516 38.1329 84.6618C40.6117 79.3465 49.5587 72.9572 49.9408 72.6897C50.2571 72.4706 50.7008 72.4745 51.0539 72.644ZM59.4279 82.731C59.7893 82.8611 60.0417 83.1536 60.1076 83.5323C60.1772 83.9627 61.8183 94.1065 59.917 99.6495C58.3082 104.274 55.7745 106.039 52.1366 105.064C51.9497 105.014 51.7534 104.972 51.5589 104.909C51.3933 104.853 51.2303 104.771 51.0625 104.708C58.4421 110.356 72.7076 119.714 91.4418 123.99C93.2438 127.535 88.5438 127.616 88.5438 127.616C88.5438 127.616 62.8185 120.701 49.217 105.176C49.3052 105.559 49.3353 105.955 49.3739 106.388C49.5108 107.939 49.5121 109.748 48.2937 111.19C47.2011 112.482 45.3991 113.209 42.7431 113.418C41.0231 113.551 38.7851 113.252 36.1004 112.532C31.3019 111.246 26.6517 109.075 26.4557 108.985C26.1083 108.819 25.9011 108.458 25.8746 108.072C25.848 107.686 26.0195 107.307 26.3424 107.097C26.7074 106.86 35.3725 101.291 41.2299 100.835C43.4165 100.664 45.112 100.913 46.4088 101.534C46.0804 101.057 45.7209 100.591 45.4174 100.099C45.4174 100.099 46.3267 100.924 47.7053 102.088C47.6737 102.03 47.6409 101.985 47.6113 101.925C46.8702 100.41 46.8971 98.4665 47.7597 95.9785C49.6681 90.4425 57.9938 83.2291 58.3446 82.9224C58.6341 82.6719 59.0642 82.6093 59.4279 82.731ZM34.2374 88.1589C37.021 89.237 38.1684 91.3185 37.8558 94.4265C37.6836 95.9805 37.3033 97.7285 35.8299 98.9055C34.5086 99.9585 32.5951 100.32 29.9596 100.016C29.387 99.9505 28.8144 99.8465 28.192 99.6795C22.4959 98.1535 15.2088 92.7685 14.9001 92.5405C14.5892 92.3125 14.4153 91.9795 14.4646 91.5985C14.5136 91.2175 14.7499 90.8825 15.1077 90.7385C15.5097 90.5775 25.0892 86.7413 30.9292 87.4101C32.2163 87.5552 33.3095 87.7995 34.2374 88.1589Z" fill="#fcb000"/>
</svg>`;

// Quote card component with institution logo
const QuoteCard: React.FC<{
  quote: string;
  source: string;
  sourceDetail?: string;
  logo: React.ReactNode;
  delay: number;
}> = ({ quote, source, sourceDetail, logo, delay }) => (
  <Animated.View
    entering={FadeInUp.delay(delay).duration(400)}
    style={styles.quoteCard}
  >
    <View style={styles.quoteContent}>
      <View style={styles.logoContainer}>{logo}</View>
      <View style={styles.quoteTextContainer}>
        <Text style={styles.quoteText}>"{quote}"</Text>
      </View>
    </View>
    <Text style={styles.sourceText}>
      {source}{sourceDetail ? ` — ${sourceDetail}` : ''}
    </Text>
  </Animated.View>
);

// Huberman Lab logo component
const HubermanLogo: React.FC = () => (
  <View style={styles.hubermanLogo}>
    <Image
      source={require('../../../assets/icons/huberman-photo.png')}
      style={styles.hubermanImage}
      contentFit="cover"
    />
  </View>
);

// Stanford logo component
const StanfordLogo: React.FC = () => (
  <View style={styles.stanfordLogo}>
    <Image
      source={require('../../../assets/icons/stanford-logo.png')}
      style={styles.stanfordImage}
      contentFit="contain"
    />
  </View>
);

// Harvard logo component
const HarvardLogo: React.FC = () => (
  <View style={styles.harvardLogo}>
    <Image
      source={require('../../../assets/icons/harvard-logo.png')}
      style={styles.harvardImage}
      contentFit="contain"
    />
  </View>
);

// Stat item component
const StatItem: React.FC<{
  value: string;
  label: string;
}> = ({ value, label }) => (
  <View style={styles.statItem}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

export const ProvenScience: React.FC = () => {
  const quotes = [
    {
      quote:
        'Nicotine rapidly increases dopamine, which is why smoking becomes so powerfully reinforcing.',
      source: 'Huberman Lab',
      sourceDetail: "Nicotine's Effects (2022)",
      logo: <HubermanLogo />,
    },
    {
      quote:
        'Structured cessation support substantially increases long-term quit rates.',
      source: 'Stanford Medicine',
      sourceDetail: 'Smoking cessation interventions',
      logo: <StanfordLogo />,
    },
    {
      quote:
        'Nicotine addiction changes brain chemistry, making withdrawal the biggest challenge.',
      source: 'Harvard Medical School',
      sourceDetail: 'Why nicotine is addictive',
      logo: <HarvardLogo />,
    },
  ];

  return (
    <PhaseTemplate
      gradientColors={theme.sectionB.backgroundGradient}
      topPadding={50}
      title="Built on Proven Science"
      titleFontSize={28}
      titleFontWeight="Bold"
      subtitle="Smokeless is backed by leading research institutions"
      subtitleFontSize={15}
      textAlign="center"
      textColor={brandColors.text}
      textSecondaryColor={brandColors.textSecondary}
      continueButtonAppearDelay={1500}
    >
      {/* Stats Section with Barley */}
      <View style={styles.statsContainer}>
        <View style={styles.statsRow}>
          <View style={styles.barleyLeft}>
            <SvgXml xml={BARLEY_SVG} width={34} height={46} />
          </View>
          <StatItem value="3,400+" label="GOOGLE SCHOLAR" />
          <View style={styles.barleyCenter}>
            <SvgXml xml={BARLEY_SVG} width={34} height={46} />
          </View>
          <View style={styles.barleyCenterRight}>
            <SvgXml xml={BARLEY_SVG} width={34} height={46} />
          </View>
          <StatItem value="2M+" label="NY TIMES BESTSELLER" />
          <View style={styles.barleyRight}>
            <SvgXml xml={BARLEY_SVG} width={34} height={46} />
          </View>
        </View>
      </View>

      {/* Quote Cards */}
      <View style={styles.quotesContainer}>
        {quotes.map((q, index) => (
          <QuoteCard
            key={q.source}
            quote={q.quote}
            source={q.source}
            sourceDetail={q.sourceDetail}
            logo={q.logo}
            delay={400 + index * 150}
          />
        ))}
      </View>
    </PhaseTemplate>
  );
};

const styles = StyleSheet.create({
  statsContainer: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: theme.typography.fontFamilyBold,
    color: brandColors.text,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  barleyLeft: {
    marginRight: 2,
  },
  barleyCenter: {
    transform: [{ scaleX: -1 }],
    marginLeft: 2,
  },
  barleyCenterRight: {
    marginRight: 2,
  },
  barleyRight: {
    transform: [{ scaleX: -1 }],
    marginLeft: 2,
  },
  quotesContainer: {
    gap: theme.spacing.md,
  },
  quoteCard: {
    backgroundColor: brandColors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  quoteContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  logoContainer: {
    width: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quoteTextContainer: {
    flex: 1,
  },
  quoteText: {
    fontSize: 15,
    fontWeight: '500',
    fontFamily: theme.typography.fontFamilyMedium,
    color: brandColors.text,
    lineHeight: 22,
  },
  sourceText: {
    fontSize: 12,
    fontWeight: '400',
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    marginTop: theme.spacing.sm,
  },
  // Huberman logo styles
  hubermanLogo: {
    width: 56,
    height: 56,
    borderRadius: 8,
    overflow: 'hidden',
  },
  hubermanImage: {
    width: '100%',
    height: '100%',
  },
  // Stanford logo styles
  stanfordLogo: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stanfordImage: {
    width: 56,
    height: 56,
  },
  // Harvard logo styles
  harvardLogo: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  harvardImage: {
    width: 56,
    height: 56,
  },
});

export default ProvenScience;
