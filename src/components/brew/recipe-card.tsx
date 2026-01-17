'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui';
import { Check } from 'lucide-react';
import type { BrewMethod } from '@/lib/calculators';

/**
 * Recipe definition for the Bento Grid
 */
export interface RecipeDefinition {
  id: BrewMethod;
  name: string;
  description: string;
  shortDesc: string;
  icon: React.ReactNode;
  estimatedTime: string;
  difficulty: 'easy' | 'medium' | 'advanced';
  featured?: boolean;
}

export interface RecipeCardProps {
  recipe: RecipeDefinition;
  selected: boolean;
  onSelect: () => void;
  className?: string;
}

const difficultyColors = {
  easy: 'text-green-400',
  medium: 'text-yellow-400',
  advanced: 'text-accent',
};

export function RecipeCard({
  recipe,
  selected,
  onSelect,
  className,
}: RecipeCardProps) {
  return (
    <Card
      variant="interactive"
      size="md"
      onClick={onSelect}
      className={cn(
        'relative cursor-pointer transition-all duration-200',
        selected && 'border-accent bg-accent/5',
        recipe.featured && 'md:col-span-2',
        className
      )}
    >
      {/* Selection indicator */}
      {selected && (
        <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-accent flex items-center justify-center">
          <Check className="w-4 h-4 text-white" />
        </div>
      )}

      {/* Icon */}
      <div className="mb-4 text-secondary">
        {recipe.icon}
      </div>

      {/* Title */}
      <h3 className="text-lg font-medium text-primary mb-1">
        {recipe.name}
      </h3>

      {/* Short description */}
      <p className="text-sm text-secondary mb-4">
        {recipe.shortDesc}
      </p>

      {/* Meta info */}
      <div className="flex items-center gap-4 text-xs">
        <span className="font-mono text-secondary">
          ~{recipe.estimatedTime}
        </span>
        <span className={cn('capitalize', difficultyColors[recipe.difficulty])}>
          {recipe.difficulty}
        </span>
      </div>

      {/* Full description on hover/focus - shown on larger cards */}
      {recipe.featured && (
        <p className="hidden md:block mt-4 text-sm text-secondary/80 border-t border-border pt-4">
          {recipe.description}
        </p>
      )}
    </Card>
  );
}

/**
 * Bento Grid container for recipes
 */
export interface RecipeGridProps {
  recipes: RecipeDefinition[];
  selectedId: BrewMethod | null;
  onSelect: (id: BrewMethod) => void;
  className?: string;
}

export function RecipeGrid({
  recipes,
  selectedId,
  onSelect,
  className,
}: RecipeGridProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4',
        className
      )}
    >
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          selected={selectedId === recipe.id}
          onSelect={() => onSelect(recipe.id)}
        />
      ))}
    </div>
  );
}
