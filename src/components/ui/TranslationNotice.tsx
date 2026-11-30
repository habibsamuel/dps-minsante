import { StyleSheet, View } from 'react-native';

import { useLanguage } from '@/lib/language';
import { colors } from '@/theme';

import { T } from './T';

export function TranslationNotice() {
  const { language } = useLanguage();
  if (language.code === 'fr') return null;

  return (
    <View style={styles.box}>
      <T style={styles.text}>
        Traduction automatique : en cas de doute, demandez conseil à un professionnel de santé.
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    marginHorizontal: 20,
    marginVertical: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  text: {
    fontFamily: 'Comfortaa_500Medium',
    fontSize: 12,
    color: colors.primary,
  },
});