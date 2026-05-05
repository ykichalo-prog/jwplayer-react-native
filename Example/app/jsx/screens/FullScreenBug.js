/**
 * Full Screen Bug — reproduction screen for JWPlayer support.
 *
 * Setup:
 *   Create Example/.env with your JWPlayer license keys:
 *     IOS_API_KEY=your_ios_key
 *     ANDROID_API_KEY=your_android_key
 *   Then restart Metro with: yarn start --reset-cache
 *
 * Note:
 *   The bug "Black screen on landscape mode" could not be reproduced
 *   within this example project. The screen is provided as a baseline
 *   that mirrors the real app's VideoPlayer implementation as closely
 *   as possible (video-player.tsx + video-config.ts from the main app).
 */
import React, {useRef, useState} from 'react';
import {Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import JWPlayer from '@jwplayer/jwplayer-react-native';
import Orientation from 'react-native-orientation-locker';
import {IOS_API_KEY, ANDROID_API_KEY} from '@env';

// Mocked playlist — mirrors app-reactnative mediaId feed but uses a direct
// public MP4 so playback works regardless of CDN access or license scope.
const MOCKED_PLAYLIST = [
  {
    title: 'Full Screen Bug Test',
    file: 'https://content.bitsontherun.com/videos/q1fx20VZ-52qL9xLP.mp4',
  },
];

// Mirrors video-config.ts: getJWPlayerLicenseKey
function getJWPlayerLicenseKey() {
  return Platform.OS === 'ios' ? IOS_API_KEY : ANDROID_API_KEY;
}

// Mirrors video-config.ts: buildJWPlayerConfig
function buildJWPlayerConfig(playlistUrl) {
  const license = getJWPlayerLicenseKey();
  const playlist = playlistUrl || MOCKED_PLAYLIST;

  return {
    license,
    autostart: false,
    playlist,
    playbackRateControls: true,
    playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2],
    ...(Platform.OS === 'ios' && {backgroundAudioEnabled: false}),
  };
}

// Mirrors video-player.tsx
export default function FullScreenBug() {
  const playerRef = useRef(null);
  const lastKnownPosition = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const config = buildJWPlayerConfig();

  // This is useEffect we use in real app, but it's not working in this example since ScreenOrientation goes from expo
  // useEffect(() => {
  //   void ScreenOrientation.unlockAsync();
  // }, []);

  if (!config) {
    return (
      <View style={[styles.container, styles.fallback]}>
        <Text style={styles.fallbackText}>Video unavailable</Text>
        <Text style={styles.fallbackSubtext}>License key not configured</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <JWPlayer
        ref={playerRef}
        style={styles.player}
        config={config}
        onBeforePlay={() => {}}
        onPlay={() => {
          setIsPlaying(true);
        }}
        onPause={() => {
          setIsPlaying(false);
        }}
        onBuffer={() => {}}
        onComplete={() => {
          setIsPlaying(false);
          lastKnownPosition.current = 0;
        }}
        onTime={event => {
          const position = event?.nativeEvent?.position;
          if (position !== undefined) {
            lastKnownPosition.current = position;
          }
        }}
        onRateChanged={() => {}}
        onFullScreenExit={() => {
          Orientation.lockToPortrait();
        }}
        // onFullScreenExit={() => {
        // here we also use ScreenOrientation from expo
        //   void ScreenOrientation.lockAsync(
        //     ScreenOrientation.OrientationLock.PORTRAIT_UP,
        //   ).then(() => ScreenOrientation.unlockAsync());
        // }}
        onPlayerError={() => {
          setIsPlaying(false);
        }}
        onSetupPlayerError={() => {
          setIsPlaying(false);
        }}
      />
      <View style={styles.controls} pointerEvents="box-none">
        {isPlaying ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pause video"
            style={styles.controlButton}
            onPress={() => {
              try {
                playerRef.current?.pause();
              } catch {
                void 0;
              }
            }}>
            <Text style={styles.controlLabel}>Pause</Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Play video"
            style={styles.controlButton}
            onPress={() => {
              try {
                playerRef.current?.play();
              } catch {
                void 0;
              }
            }}>
            <Text style={styles.controlLabel}>Play</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
    overflow: 'hidden',
  },
  player: {
    flex: 1,
  },
  controls: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    zIndex: 100,
    elevation: 8,
  },
  controlButton: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 4,
  },
  controlLabel: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '500',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  fallbackSubtext: {
    color: '#999',
    fontSize: 13,
    marginTop: 4,
  },
});
