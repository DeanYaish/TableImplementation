<template>
  <div class="palette-selector">
    <h3>Color Palette</h3>
    <div class="palette-grid">
      <div
        v-for="palette in palettes"
        :key="palette.id"
        class="palette-option"
        :class="{ active: selectedPalette === palette.id }"
        @click="selectPalette(palette.id)"
      >
        <div class="palette-preview" :class="palette.id">
          <div class="preview-header"></div>
          <div class="preview-row"></div>
          <div class="preview-row"></div>
          <div class="preview-accent"></div>
        </div>
        <div class="palette-info">
          <h4>{{ palette.name }}</h4>
          <p>{{ palette.description }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface Palette {
  id: string
  name: string
  description: string
}

const palettes: Palette[] = [
  {
    id: 'palette-deep-space',
    name: 'Deep Space',
    description: 'Blue-gray theme with Google-inspired colors',
  },
  {
    id: 'palette-midnight-forest',
    name: 'Midnight Forest',
    description: 'Green-gray theme with nature-inspired tones',
  },
  {
    id: 'palette-cosmic-purple',
    name: 'Cosmic Purple',
    description: 'Purple-gray theme with mystical vibes',
  },
  {
    id: 'palette-steel-gray',
    name: 'Steel Gray',
    description: 'Neutral gray theme for professional look',
  },
  {
    id: 'palette-amber-night',
    name: 'Amber Night',
    description: 'Warm dark theme with golden accents',
  },
  {
    id: 'palette-ocean-depth',
    name: 'Ocean Depth',
    description: 'Teal-blue theme with underwater feel',
  },
]

const selectedPalette = ref('palette-deep-space')

const selectPalette = (paletteId: string) => {
  selectedPalette.value = paletteId

  // Remove all palette classes from body
  palettes.forEach((palette) => {
    document.body.classList.remove(palette.id)
  })

  // Add selected palette class
  document.body.classList.add(paletteId)

  // Add dark mode class
  document.body.classList.add('dark-mode')

  // Save to localStorage
  localStorage.setItem('selectedPalette', paletteId)
  localStorage.setItem('darkMode', 'true')
}

onMounted(() => {
  // Load saved preferences
  const savedPalette = localStorage.getItem('selectedPalette')
  const darkMode = localStorage.getItem('darkMode')

  if (savedPalette && palettes.some((p) => p.id === savedPalette)) {
    selectedPalette.value = savedPalette
  }

  if (darkMode === 'true') {
    document.body.classList.add('dark-mode')
  }

  // Apply the selected palette
  selectPalette(selectedPalette.value)
})
</script>

<style scoped>
.palette-selector {
  margin-bottom: 30px;
  padding: 20px;
  background: var(--surface-secondary, #f8f9fa);
  border-radius: 8px;
  border: 1px solid var(--border-primary, #dee2e6);
  transition:
    background-color 0.3s ease,
    border-color 0.3s ease;
}

.palette-selector h3 {
  margin: 0 0 20px 0;
  color: var(--text-primary, #495057);
  font-size: 18px;
  font-weight: 600;
  transition: color 0.3s ease;
}

.palette-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.palette-option {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: var(--surface-secondary, #f8f9fa);
  border: 2px solid var(--border-primary, #dee2e6);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.palette-option:hover {
  border-color: var(--accent-primary, #3498db);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.palette-option.active {
  border-color: var(--accent-primary, #3498db);
  background: var(--selected-bg, #e3f2fd);
}

.palette-preview {
  width: 80px;
  height: 60px;
  border-radius: 6px;
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
}

.preview-header {
  height: 12px;
  border-bottom: 1px solid #dee2e6;
}

.preview-row {
  height: 8px;
  border-bottom: 1px solid #e9ecef;
}

.preview-accent {
  height: 8px;
  flex: 1;
}

.palette-info {
  flex: 1;
}

.palette-info h4 {
  margin: 0 0 5px 0;
  color: var(--text-primary, #495057);
  font-size: 16px;
  font-weight: 600;
}

.palette-info p {
  margin: 0;
  color: var(--text-secondary, #6c757d);
  font-size: 14px;
  line-height: 1.4;
}

/* Palette-specific preview styles */
.palette-deep-space .preview-header {
  background: #2a3142;
}

.palette-deep-space .preview-row {
  background: #1e2332;
}

.palette-deep-space .preview-accent {
  background: #4285f4;
}

.palette-midnight-forest .preview-header {
  background: #2a2f2a;
}

.palette-midnight-forest .preview-row {
  background: #1e231e;
}

.palette-midnight-forest .preview-accent {
  background: #10b981;
}

.palette-cosmic-purple .preview-header {
  background: #2a1f35;
}

.palette-cosmic-purple .preview-row {
  background: #1e1728;
}

.palette-cosmic-purple .preview-accent {
  background: #8b5cf6;
}

.palette-steel-gray .preview-header {
  background: #2a2a2a;
}

.palette-steel-gray .preview-row {
  background: #1e1e1e;
}

.palette-steel-gray .preview-accent {
  background: #6b7280;
}

.palette-amber-night .preview-header {
  background: #2f2a20;
}

.palette-amber-night .preview-row {
  background: #231e15;
}

.palette-amber-night .preview-accent {
  background: #f59e0b;
}

.palette-ocean-depth .preview-header {
  background: #2a2f2f;
}

.palette-ocean-depth .preview-row {
  background: #1e2323;
}

.palette-ocean-depth .preview-accent {
  background: #14b8a6;
}

/* Responsive design */
@media (max-width: 768px) {
  .palette-grid {
    grid-template-columns: 1fr;
  }

  .palette-option {
    flex-direction: column;
    text-align: center;
  }

  .palette-preview {
    width: 100%;
    height: 40px;
    flex-direction: row;
  }

  .preview-header,
  .preview-row,
  .preview-accent {
    height: 100%;
    border-bottom: none;
    border-right: 1px solid var(--border-primary);
  }

  .preview-accent {
    border-right: none;
  }
}
</style>
