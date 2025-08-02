export interface VideoTemplate {
  id: string;
  name: string;
  description: string;
  duration: number; // in seconds
  aspectRatio: string; // e.g., "9:16", "16:9", "1:1"
  scenes: Scene[];
  audio?: AudioTrack;
  globalEffects?: Effect[];
}

export interface Scene {
  id: string;
  startTime: number; // in seconds
  duration: number; // in seconds
  type: 'static' | 'transition' | 'animated';
  elements: SceneElement[];
  transitions?: Transition;
}

export interface SceneElement {
  id: string;
  type: 'text' | 'image' | 'video' | 'shape' | 'overlay';
  startTime: number; // relative to scene start
  duration: number;
  position: Position;
  animation?: Animation;
  style?: ElementStyle;
  content?: string; // for text elements
  placeholder?: string; // for user-replaceable content
}

export interface Position {
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  width?: number; // percentage
  height?: number; // percentage
  rotation?: number; // degrees
}

export interface Animation {
  type: 'fade-in' | 'fade-out' | 'slide' | 'scale' | 'rotate' | 'bounce';
  duration: number;
  easing?: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';
  properties?: Record<string, any>;
}

export interface Transition {
  type: 'cut' | 'fade' | 'slide' | 'zoom' | 'wipe';
  duration: number;
  direction?: 'left' | 'right' | 'up' | 'down';
}

export interface AudioTrack {
  syncPoints: AudioSyncPoint[];
  beatInterval?: number; // for rhythm-based templates
}

export interface AudioSyncPoint {
  time: number;
  type: 'beat' | 'drop' | 'vocal' | 'custom';
  intensity?: number; // 0-1
}

export interface Effect {
  type: 'filter' | 'blur' | 'color-correction' | 'vignette';
  intensity: number; // 0-1
  properties?: Record<string, any>;
}

export interface ElementStyle {
  fontSize?: number;
  fontFamily?: string;
  color?: string;
  backgroundColor?: string;
  borderRadius?: number;
  opacity?: number;
  shadow?: {
    x: number;
    y: number;
    blur: number;
    color: string;
  };
}