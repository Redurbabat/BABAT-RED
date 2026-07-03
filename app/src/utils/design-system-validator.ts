import { designSystem } from '../config/design-system';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export const validateDesignSystem = (): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    // Validate colors
    if (!designSystem.colors) {
      errors.push('Missing colors object in design system');
    } else {
      const requiredColorPalettes = ['primary', 'success', 'warning', 'danger', 'neutral'];
      requiredColorPalettes.forEach(palette => {
        if (!designSystem.colors[palette as keyof typeof designSystem.colors]) {
          errors.push(`Missing color palette: ${palette}`);
        }
      });
    }

    // Validate typography
    if (!designSystem.typography) {
      errors.push('Missing typography object in design system');
    } else {
      if (!designSystem.typography.fontFamily) {
        errors.push('Missing font family configuration');
      }
      if (!designSystem.typography.fontSize) {
        errors.push('Missing font size configuration');
      }
      if (!designSystem.typography.fontWeight) {
        errors.push('Missing font weight configuration');
      }
    }

    // Validate spacing
    if (!designSystem.spacing) {
      errors.push('Missing spacing object in design system');
    } else {
      const requiredSpacings = ['xs', 'sm', 'md', 'lg', 'xl'];
      requiredSpacings.forEach(spacing => {
        if (!designSystem.spacing[spacing as keyof typeof designSystem.spacing]) {
          warnings.push(`Missing spacing: ${spacing}`);
        }
      });
    }

    // Validate breakpoints
    if (!designSystem.breakpoints) {
      errors.push('Missing breakpoints object in design system');
    } else {
      const requiredBreakpoints = ['xs', 'sm', 'md', 'lg', 'xl'];
      requiredBreakpoints.forEach(bp => {
        if (!designSystem.breakpoints[bp as keyof typeof designSystem.breakpoints]) {
          errors.push(`Missing breakpoint: ${bp}`);
        }
      });
    }

    // Validate shadows
    if (!designSystem.shadows) {
      errors.push('Missing shadows object in design system');
    }

    // Validate transitions
    if (!designSystem.transitions) {
      errors.push('Missing transitions object in design system');
    }

    // Validate z-index
    if (!designSystem.zIndex) {
      errors.push('Missing z-index object in design system');
    }

    // Check for consistency
    if (designSystem.colors?.primary && designSystem.colors?.neutral) {
      const primaryShades = Object.keys(designSystem.colors.primary).length;
      const neutralShades = Object.keys(designSystem.colors.neutral).length;
      if (Math.abs(primaryShades - neutralShades) > 3) {
        warnings.push(
          `Color palette consistency issue: primary has ${primaryShades} shades, neutral has ${neutralShades} shades`
        );
      }
    }
  } catch (error) {
    errors.push(`Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
};

export const logDesignSystemValidation = (): void => {
  if (typeof window !== 'undefined') {
    const result = validateDesignSystem();
    if (!result.isValid) {
      console.error('⚠️ Design System Validation Failed:', result.errors);
    } else if (result.warnings.length > 0) {
      console.warn('⚠️ Design System Warnings:', result.warnings);
    } else {
      console.log('✅ Design System is valid');
    }
  }
};
