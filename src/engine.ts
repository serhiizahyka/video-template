import { VideoTemplate, Scene, SceneElement } from './types';

export interface UserContent {
  [placeholder: string]: string | { url: string; type: 'image' | 'video' };
}

export interface RenderInstruction {
  time: number;
  element: SceneElement;
  content: string | { url: string; type: 'image' | 'video' };
  sceneId: string;
}

export interface Timeline {
  duration: number;
  aspectRatio: string;
  instructions: RenderInstruction[];
  audioSyncPoints?: Array<{ time: number; type: string; intensity?: number }>;
}

export class TemplateEngine {
  apply(template: VideoTemplate, userContent: UserContent): Timeline {
    const instructions: RenderInstruction[] = [];

    template.scenes.forEach(scene => {
      scene.elements.forEach(element => {
        const content = this.resolveContent(element, userContent);
        
        instructions.push({
          time: scene.startTime + element.startTime,
          element: element,
          content: content,
          sceneId: scene.id
        });
      });
    });

    // Sort instructions by time
    instructions.sort((a, b) => a.time - b.time);

    return {
      duration: template.duration,
      aspectRatio: template.aspectRatio,
      instructions: instructions,
      audioSyncPoints: template.audio?.syncPoints
    };
  }

  private resolveContent(
    element: SceneElement, 
    userContent: UserContent
  ): string | { url: string; type: 'image' | 'video' } {
    if (element.placeholder && userContent[element.placeholder]) {
      return userContent[element.placeholder];
    }
    
    // Return default content or placeholder
    return element.content || element.placeholder || '';
  }

  generateRenderScript(timeline: Timeline): string {
    const script: string[] = [];
    
    script.push('# Video Render Script');
    script.push(`# Duration: ${timeline.duration}s`);
    script.push(`# Aspect Ratio: ${timeline.aspectRatio}`);
    script.push('');
    
    timeline.instructions.forEach(instruction => {
      const element = instruction.element;
      script.push(`# Time: ${instruction.time}s - ${instruction.time + element.duration}s`);
      script.push(`# Scene: ${instruction.sceneId}`);
      script.push(`# Element: ${element.id} (${element.type})`);
      
      if (element.animation) {
        script.push(`# Animation: ${element.animation.type} (${element.animation.duration}s)`);
      }
      
      script.push(`# Position: x=${element.position.x}%, y=${element.position.y}%`);
      
      if (typeof instruction.content === 'string') {
        script.push(`# Content: "${instruction.content}"`);
      } else {
        script.push(`# Content: ${instruction.content.type} from ${instruction.content.url}`);
      }
      
      script.push('');
    });
    
    if (timeline.audioSyncPoints) {
      script.push('# Audio Sync Points:');
      timeline.audioSyncPoints.forEach(point => {
        script.push(`#   ${point.time}s: ${point.type} (intensity: ${point.intensity || 'N/A'})`);
      });
    }
    
    return script.join('\n');
  }

  // Generate After Effects compatible JSON
  generateAEJSON(timeline: Timeline): object {
    return {
      version: '1.0',
      composition: {
        width: this.getWidth(timeline.aspectRatio),
        height: this.getHeight(timeline.aspectRatio),
        duration: timeline.duration,
        frameRate: 30
      },
      layers: timeline.instructions.map((instruction, index) => ({
        id: index + 1,
        name: instruction.element.id,
        type: this.mapElementType(instruction.element.type),
        inPoint: instruction.time,
        outPoint: instruction.time + instruction.element.duration,
        position: [
          (instruction.element.position.x / 100) * this.getWidth(timeline.aspectRatio),
          (instruction.element.position.y / 100) * this.getHeight(timeline.aspectRatio)
        ],
        content: instruction.content,
        animation: instruction.element.animation ? {
          type: instruction.element.animation.type,
          duration: instruction.element.animation.duration,
          easing: instruction.element.animation.easing || 'linear'
        } : null,
        style: instruction.element.style || {}
      })),
      audioMarkers: timeline.audioSyncPoints || []
    };
  }

  private getWidth(aspectRatio: string): number {
    const ratioMap: Record<string, number> = {
      '16:9': 1920,
      '9:16': 1080,
      '1:1': 1080,
      '4:5': 1080,
      '5:4': 1350
    };
    return ratioMap[aspectRatio] || 1920;
  }

  private getHeight(aspectRatio: string): number {
    const ratioMap: Record<string, number> = {
      '16:9': 1080,
      '9:16': 1920,
      '1:1': 1080,
      '4:5': 1350,
      '5:4': 1080
    };
    return ratioMap[aspectRatio] || 1080;
  }

  private mapElementType(type: string): string {
    const typeMap: Record<string, string> = {
      'text': 'TextLayer',
      'image': 'ImageLayer',
      'video': 'VideoLayer',
      'shape': 'ShapeLayer',
      'overlay': 'AdjustmentLayer'
    };
    return typeMap[type] || 'NullLayer';
  }
}