import { useCallback } from 'react';
import { View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Edge = 'top' | 'bottom' | 'left' | 'right';

interface SafeAreaViewProps {
  edges?: Edge[];
  children?: React.ReactNode;
  style?: ViewStyle;
  [key: string]: any;
}

const SafeAreaView = ({
  edges = ['top', 'bottom', 'left', 'right'],
  children,
  style = {},
  ...props
}: SafeAreaViewProps) => {
  const insets = useSafeAreaInsets();

  const generatePaddings = useCallback(() => {
    return {
      paddingTop: edges.includes('top')
        ? insets.top + ((style as any).paddingTop || (style as any).paddingVertical || (style as any).padding || 0)
        : 0,
      paddingBottom: edges.includes('bottom')
        ? insets.bottom + ((style as any).paddingBottom || (style as any).paddingVertical || (style as any).padding || 0)
        : 0,
      paddingLeft: edges.includes('left')
        ? insets.left + ((style as any).paddingLeft || (style as any).paddingHorizontal || (style as any).padding || 0)
        : 0,
      paddingRight: edges.includes('right')
        ? insets.right + ((style as any).paddingRight || (style as any).paddingHorizontal || (style as any).padding || 0)
        : 0,
    };
  }, [style, edges, insets]);

  return (
    <View style={[style, generatePaddings()]} {...props}>
      {children}
    </View>
  );
};

export default SafeAreaView;
