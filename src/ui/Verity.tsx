import { Image } from 'react-native';

const smile = require('../../assets/verity.png');
const grin = require('../../assets/verity-grin.png');

export function Verity({ size, unlocked = false }: { size: number; unlocked?: boolean }) {
  return (
    <Image
      source={unlocked ? grin : smile}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessible={false}
    />
  );
}
