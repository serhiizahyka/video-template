# Video Template System

A TypeScript-based system for creating reusable video templates from social media videos. This system allows users to define video structures as JSON templates and apply them with custom content.

## Selected Video Reference

This template system is based on a common social media video style featuring:
- **Duration**: 15 seconds
- **Format**: Vertical (9:16 aspect ratio)
- **Style**: Dynamic text reveals with gradient backgrounds
- **Transitions**: Beat-synced animations and scene transitions
- **Elements**: Bold text overlays, emoji reactions, call-to-action boxes

The template captures the essence of trending motivational/announcement videos commonly seen on TikTok, Instagram Reels, and YouTube Shorts.

## Architecture

### Core Components

1. **Template Schema** (`src/types.ts`)
   - Defines TypeScript interfaces for video templates
   - Supports scenes, elements, animations, transitions, and audio sync points

2. **Template Validator** (`src/validator.ts`)
   - Ensures template integrity and correctness
   - Validates timing, positions, and relationships between elements

3. **Template Engine** (`src/engine.ts`)
   - Applies user content to templates
   - Generates render instructions and export formats
   - Produces After Effects-compatible JSON

## Features

- **Scene-based structure**: Organize videos into distinct scenes with transitions
- **Element types**: Text, images, videos, shapes, and overlays
- **Animations**: Fade, slide, scale, rotate, and bounce effects
- **Audio synchronization**: Beat markers and intensity levels for music-synced edits
- **Export formats**: Render scripts and After Effects JSON
- **Validation**: Comprehensive template validation to prevent errors

## Usage

### Install Dependencies
```bash
npm install
```

### Build the Project
```bash
npm run build
```

### Run the Example
```bash
npm start
```

This will:
1. Load the example template
2. Validate its structure
3. Apply sample user content
4. Generate output files in the `output/` directory

### Creating Your Own Template

1. Define your template structure in JSON following the schema in `src/types.ts`
2. Place your template in `src/templates/`
3. Modify `src/index.ts` to load your template
4. Provide user content mappings for placeholders

### Example Template Structure

```json
{
  "id": "my-template",
  "name": "My Video Template",
  "duration": 10,
  "aspectRatio": "9:16",
  "scenes": [
    {
      "id": "scene-1",
      "startTime": 0,
      "duration": 5,
      "elements": [
        {
          "id": "text-1",
          "type": "text",
          "position": { "x": 50, "y": 50 },
          "placeholder": "YOUR_TEXT_HERE"
        }
      ]
    }
  ]
}
```

## Output Files

- **render-script.txt**: Human-readable timeline of all elements and animations
- **ae-export.json**: After Effects-compatible JSON for video editing software integration

## Template Philosophy

Templates capture the "structure" of a video:
- **Timing**: When elements appear and disappear
- **Positioning**: Where elements are placed
- **Animations**: How elements move and transition
- **Rhythm**: Audio sync points for beat matching

Users provide the "content":
- Text messages
- Images/videos
- Color preferences
- Custom styling

## Future Enhancements

- Web UI for template creation
- Direct video analysis for automatic template extraction
- Integration with video editing APIs
- More animation types and effects
- Template marketplace concept

## License

MIT