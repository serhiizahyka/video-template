import { VideoTemplate, Scene, SceneElement } from './types';

export class TemplateValidator {
  private errors: string[] = [];

  validate(template: VideoTemplate): { valid: boolean; errors: string[] } {
    this.errors = [];

    this.validateBasicProperties(template);
    this.validateScenes(template.scenes, template.duration);
    this.validateAudioSync(template);

    return {
      valid: this.errors.length === 0,
      errors: this.errors
    };
  }

  private validateBasicProperties(template: VideoTemplate): void {
    if (!template.id || template.id.trim() === '') {
      this.errors.push('Template must have a valid ID');
    }

    if (!template.name || template.name.trim() === '') {
      this.errors.push('Template must have a name');
    }

    if (template.duration <= 0) {
      this.errors.push('Template duration must be positive');
    }

    const validAspectRatios = ['16:9', '9:16', '1:1', '4:5', '5:4'];
    if (!validAspectRatios.includes(template.aspectRatio)) {
      this.errors.push(`Invalid aspect ratio. Must be one of: ${validAspectRatios.join(', ')}`);
    }
  }

  private validateScenes(scenes: Scene[], totalDuration: number): void {
    if (!scenes || scenes.length === 0) {
      this.errors.push('Template must have at least one scene');
      return;
    }

    let currentTime = 0;
    const sceneIds = new Set<string>();

    scenes.forEach((scene, index) => {
      if (sceneIds.has(scene.id)) {
        this.errors.push(`Duplicate scene ID: ${scene.id}`);
      }
      sceneIds.add(scene.id);

      if (scene.startTime !== currentTime) {
        this.errors.push(`Scene ${scene.id} has gap or overlap. Expected start: ${currentTime}, actual: ${scene.startTime}`);
      }

      if (scene.duration <= 0) {
        this.errors.push(`Scene ${scene.id} must have positive duration`);
      }

      this.validateSceneElements(scene.elements, scene);

      currentTime = scene.startTime + scene.duration;
    });

    if (Math.abs(currentTime - totalDuration) > 0.01) {
      this.errors.push(`Scenes total duration (${currentTime}) doesn't match template duration (${totalDuration})`);
    }
  }

  private validateSceneElements(elements: SceneElement[], scene: Scene): void {
    const elementIds = new Set<string>();

    elements.forEach(element => {
      if (elementIds.has(element.id)) {
        this.errors.push(`Duplicate element ID in scene ${scene.id}: ${element.id}`);
      }
      elementIds.add(element.id);

      if (element.startTime < 0 || element.startTime >= scene.duration) {
        this.errors.push(`Element ${element.id} start time out of scene bounds`);
      }

      if (element.startTime + element.duration > scene.duration) {
        this.errors.push(`Element ${element.id} extends beyond scene duration`);
      }

      this.validatePosition(element);
      this.validateAnimation(element);
    });
  }

  private validatePosition(element: SceneElement): void {
    const pos = element.position;
    if (pos.x < 0 || pos.x > 100 || pos.y < 0 || pos.y > 100) {
      this.errors.push(`Element ${element.id} position out of bounds (0-100)`);
    }

    if (pos.width && (pos.width <= 0 || pos.width > 100)) {
      this.errors.push(`Element ${element.id} width out of bounds`);
    }

    if (pos.height && (pos.height <= 0 || pos.height > 100)) {
      this.errors.push(`Element ${element.id} height out of bounds`);
    }
  }

  private validateAnimation(element: SceneElement): void {
    if (!element.animation) return;

    const validTypes = ['fade-in', 'fade-out', 'slide', 'scale', 'rotate', 'bounce'];
    if (!validTypes.includes(element.animation.type)) {
      this.errors.push(`Invalid animation type for element ${element.id}`);
    }

    if (element.animation.duration <= 0) {
      this.errors.push(`Animation duration must be positive for element ${element.id}`);
    }

    if (element.animation.duration > element.duration) {
      this.errors.push(`Animation duration exceeds element duration for ${element.id}`);
    }
  }

  private validateAudioSync(template: VideoTemplate): void {
    if (!template.audio) return;

    template.audio.syncPoints.forEach((point, index) => {
      if (point.time < 0 || point.time > template.duration) {
        this.errors.push(`Audio sync point ${index} time out of bounds`);
      }

      if (point.intensity !== undefined && (point.intensity < 0 || point.intensity > 1)) {
        this.errors.push(`Audio sync point ${index} intensity must be between 0 and 1`);
      }
    });
  }
}