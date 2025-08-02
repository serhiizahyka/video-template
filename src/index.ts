import * as fs from 'fs';
import * as path from 'path';
import { VideoTemplate } from './types';
import { TemplateValidator } from './validator';
import { TemplateEngine, UserContent } from './engine';

class VideoTemplateSystem {
  private validator: TemplateValidator;
  private engine: TemplateEngine;

  constructor() {
    this.validator = new TemplateValidator();
    this.engine = new TemplateEngine();
  }

  loadTemplate(templatePath: string): VideoTemplate {
    const templateData = fs.readFileSync(templatePath, 'utf-8');
    return JSON.parse(templateData);
  }

  validateTemplate(template: VideoTemplate): void {
    const result = this.validator.validate(template);
    
    if (!result.valid) {
      console.error('Template validation failed:');
      result.errors.forEach(error => console.error(`  - ${error}`));
      throw new Error('Invalid template');
    }
    
    console.log('✅ Template is valid!');
  }

  applyTemplate(template: VideoTemplate, userContent: UserContent): void {
    console.log('\n📹 Applying template...\n');
    
    const timeline = this.engine.apply(template, userContent);
    
    // Generate render script
    const renderScript = this.engine.generateRenderScript(timeline);
    fs.writeFileSync('output/render-script.txt', renderScript);
    console.log('📄 Render script saved to: output/render-script.txt');
    
    // Generate AE JSON
    const aeJson = this.engine.generateAEJSON(timeline);
    fs.writeFileSync('output/ae-export.json', JSON.stringify(aeJson, null, 2));
    console.log('📄 After Effects JSON saved to: output/ae-export.json');
    
    // Summary
    console.log('\n📊 Timeline Summary:');
    console.log(`  - Duration: ${timeline.duration}s`);
    console.log(`  - Aspect Ratio: ${timeline.aspectRatio}`);
    console.log(`  - Total Elements: ${timeline.instructions.length}`);
    
    if (timeline.audioSyncPoints) {
      console.log(`  - Audio Sync Points: ${timeline.audioSyncPoints.length}`);
    }
  }
}

// Example usage
function main() {
  const system = new VideoTemplateSystem();
  
  // Create output directory
  if (!fs.existsSync('output')) {
    fs.mkdirSync('output');
  }
  
  try {
    // Load template
    const templatePath = path.join(__dirname, 'templates', 'text-reveal-template.json');
    const template = system.loadTemplate(templatePath);
    
    console.log(`🎬 Loaded template: ${template.name}`);
    console.log(`📝 Description: ${template.description}`);
    
    // Validate template
    system.validateTemplate(template);
    
    // Example user content
    const userContent: UserContent = {
      'YOUR TEXT HERE': 'DREAMS',
      'SECOND MESSAGE': 'BECOME REALITY',
      '🔥': '✨',
      'CALL TO ACTION': 'START NOW'
    };
    
    console.log('\n👤 User Content:');
    Object.entries(userContent).forEach(([key, value]) => {
      console.log(`  - ${key} → ${value}`);
    });
    
    // Apply template
    system.applyTemplate(template, userContent);
    
    console.log('\n✨ Template applied successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}