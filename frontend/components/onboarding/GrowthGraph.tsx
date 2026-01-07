import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Path, Defs, LinearGradient, Stop, Circle as SvgCircle, Line } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { brandColors, theme } from '../../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Milestone {
  label: string;
  position: number; // 0-1 position along the curve
}

interface GrowthGraphProps {
  title?: string;
  subtitle?: string;
  milestones?: Milestone[];
  animationDelay?: number;
}

const DEFAULT_MILESTONES: Milestone[] = [
  { label: '', position: 0 },
  { label: '3 Days', position: 0.25 },
  { label: '7 Days', position: 0.5 },
  { label: '30 Days', position: 1 },
];

export const GrowthGraph: React.FC<GrowthGraphProps> = ({
  title = 'Expected growth',
  subtitle,
  milestones = DEFAULT_MILESTONES,
  animationDelay = 0,
}) => {
  const graphWidth = SCREEN_WIDTH - 64;
  const graphHeight = 240;
  const topPadding = 45;
  const bottomPadding = 55;

  const milestoneAnimations = milestones.map(() => useSharedValue(0));

  useEffect(() => {
    milestoneAnimations.forEach((anim, index) => {
      const delay = animationDelay + 400 + index * 250;
      anim.value = withDelay(delay, withSpring(1, { damping: 12, stiffness: 180 }));
    });
  }, []);

  // Grid boundaries
  const gridTop = topPadding - 10;
  const gridBottom = graphHeight - bottomPadding;
  const gridLeft = 8;
  const gridRight = graphWidth - 16;

  // Define curve points based on the image - use full grid width
  const points = [
    { x: gridLeft, y: graphHeight - bottomPadding - 35 }, // Start point
    { x: gridLeft + (gridRight - gridLeft) * 0.28, y: graphHeight - bottomPadding - 55 }, // 3 Days
    { x: gridLeft + (gridRight - gridLeft) * 0.55, y: graphHeight - bottomPadding - 90 }, // 7 Days
    { x: gridRight - 26, y: topPadding + 10 }, // 30 Days (top)
  ];

  // Generate grid lines
  const gridLines = [];
  const numHorizontalLines = 2;
  const numVerticalLines = 5;

  for (let i = 0; i <= numHorizontalLines; i++) {
    const y = gridTop + (gridBottom - gridTop) * (i / numHorizontalLines);
    gridLines.push({ x1: gridLeft, y1: y, x2: gridRight, y2: y, type: 'horizontal' });
  }

  for (let i = 0; i <= numVerticalLines; i++) {
    const x = gridLeft + (gridRight - gridLeft) * (i / numVerticalLines);
    gridLines.push({ x1: x, y1: gridTop, x2: x, y2: gridBottom, type: 'vertical' });
  }

  // Generate smooth curve path through all points
  const generateCurvePath = () => {
    const p = points;
    // Use cubic bezier for smoother curve that doesn't overshoot
    return `M ${p[0].x} ${p[0].y}
            C ${p[0].x + 30} ${p[0].y}, ${p[1].x - 20} ${p[1].y + 10}, ${p[1].x} ${p[1].y}
            C ${p[1].x + 30} ${p[1].y - 15}, ${p[2].x - 30} ${p[2].y + 20}, ${p[2].x} ${p[2].y}
            C ${p[2].x + 40} ${p[2].y - 30}, ${p[3].x - 30} ${p[3].y + 20}, ${p[3].x} ${p[3].y}`;
  };

  // Generate fill path (closed shape under the curve)
  const generateFillPath = () => {
    const p = points;
    const bottomY = graphHeight - bottomPadding;
    return `M ${p[0].x} ${p[0].y}
            C ${p[0].x + 30} ${p[0].y}, ${p[1].x - 20} ${p[1].y + 10}, ${p[1].x} ${p[1].y}
            C ${p[1].x + 30} ${p[1].y - 15}, ${p[2].x - 30} ${p[2].y + 20}, ${p[2].x} ${p[2].y}
            C ${p[2].x + 40} ${p[2].y - 30}, ${p[3].x - 30} ${p[3].y + 20}, ${p[3].x} ${p[3].y}
            L ${p[3].x} ${bottomY}
            L ${p[0].x} ${bottomY}
            Z`;
  };

  const curvePath = generateCurvePath();
  const fillPath = generateFillPath();

  return (
    <View style={styles.container}>
      {/* Title */}
      <Text style={styles.title}>{title}</Text>

      {/* Graph area */}
      <View style={[styles.graphContainer, { width: graphWidth, height: graphHeight }]}>
        {/* Trophy icon at last point */}
        <View style={[styles.trophyContainer, { left: points[3].x -20, top: points[3].y - 18 }]}>
          <View style={styles.trophyBadge}>
            <Ionicons name="trophy" size={18} color="#FFFFFF" />
          </View>
        </View>

        {/* SVG for curve and fill */}
        <Svg width={graphWidth} height={graphHeight} style={styles.svg}>
          <Defs>
            <LinearGradient id="fillGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#9CA3AF" stopOpacity="0.15" />
              <Stop offset="30%" stopColor="#9CA3AF" stopOpacity="0.2" />
              <Stop offset="60%" stopColor={brandColors.secondary} stopOpacity="0.25" />
              <Stop offset="100%" stopColor={brandColors.secondary} stopOpacity="0.4" />
            </LinearGradient>
          </Defs>

          {/* Grid lines */}
          {gridLines.map((line, index) => (
            <Line
              key={index}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke="#F3F4F6"
              strokeWidth={1}
              strokeDasharray={line.type === 'horizontal' ? '0' : '4,4'}
            />
          ))}

          {/* Fill under curve */}
          <Path d={fillPath} fill="url(#fillGradient)" />

          {/* Main curve line */}
          <Path
            d={curvePath}
            stroke={brandColors.text}
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Milestone circles */}
          {points.map((point, index) => (
            <SvgCircle
              key={index}
              cx={point.x}
              cy={point.y}
              r={8}
              fill={brandColors.white}
              stroke={brandColors.text}
              strokeWidth={3}
            />
          ))}
        </Svg>

        {/* Legend labels positioned under each point */}
        <View style={styles.legendRow}>
          {milestones.map((milestone, index) => {
            if (!milestone.label) return <View key={index} style={styles.legendSpacer} />;

            const animatedStyle = useAnimatedStyle(() => ({
              opacity: milestoneAnimations[index].value,
              transform: [{ translateY: (1 - milestoneAnimations[index].value) * 10 }],
            }));

            // Adjust position for labels - center them under points
            const labelOffset = -60;

            return (
              <Animated.Text
                key={milestone.label}
                style={[
                  styles.legendLabel,
                  animatedStyle,
                  { left: points[index].x + labelOffset },
                ]}
              >
                {milestone.label}
              </Animated.Text>
            );
          })}
        </View>
      </View>

      {/* Subtitle/description */}
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: brandColors.white,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: brandColors.border,
  },
  title: {
    fontSize: theme.typography.fontSizeXL,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    marginBottom: theme.spacing.sm,
  },
  graphContainer: {
    position: 'relative',
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  trophyContainer: {
    position: 'absolute',
    zIndex: 10,
  },
  trophyBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: brandColors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  legendRow: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    flexDirection: 'row',
  },
  legendSpacer: {
    width: 50,
  },
  legendLabel: {
    position: 'absolute',
    fontSize: theme.typography.fontSizeSM,
    fontFamily: theme.typography.fontFamilySemiBold,
    color: brandColors.text,
    width: 60,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: theme.typography.fontSizeSM,
    fontFamily: theme.typography.fontFamilyRegular,
    color: brandColors.textSecondary,
    textAlign: 'center',
    marginTop: theme.spacing.lg,
    lineHeight: 20,
  },
});

export default GrowthGraph;
