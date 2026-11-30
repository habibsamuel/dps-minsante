import { Text, type TextProps } from 'react-native';

import { useTranslated } from '@/lib/translation';

type Props = Omit<TextProps, 'children'> & { children: string };

/** Comme <Text>, mais traduit automatiquement selon la langue du menu. */
export function T({ children, ...rest }: Props) {
  const { text } = useTranslated(children);
  return <Text {...rest}>{text}</Text>;
}