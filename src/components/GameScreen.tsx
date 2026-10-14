import { useRef, useState } from 'react';
import * as GameplaySession from '../gameplaySession.ts';
import { focusedIdsOf } from '../recipeStepVisuals.ts';
import type { GameplaySession as GameplaySessionState, RecipeProgram } from '../shared/types.ts';
import { GameBoard } from './GameBoard.tsx';
import { GameBoardDetailsPanel } from './GameBoardDetailsPanel.tsx';
import { GameBoardRecipeSteps } from './GameBoardRecipeSteps.tsx';
import { GameIngredientsRow } from './GameIngredientsRow.tsx';
import { GameTopBar } from './GameTopBar.tsx';
import { GameBackground } from './GameBackground.tsx';
import { GameMusic, type GameMusicHandle } from './GameMusic.tsx';
import { RecipeCompleteDialog } from './RecipeCompleteDialog.tsx';
import { RecipeJsonDialog } from './RecipeJsonDialog.tsx';
import { RecipesOptionsDialog, type RecipeListEntry } from './RecipesOptionsDialog.tsx';
import { SideTabs } from './SideTabs.tsx';

export type GamePanel = 'recipes' | 'recipeJson';

type GameScreenProps = {
  program: RecipeProgram | null;
  gameplaySession: GameplaySessionState;
  done: boolean;
  isLoadingRecipe: boolean;
  recipeEntries: RecipeListEntry[];
  recipeJsonText: string;
  openPanel: GamePanel | null;
  loadError: string | null;
  onOpenPanel: (panel: GamePanel) => void;
  onClosePanel: () => void;
  onSelectRecipe: (file: string) => void;
  onRecipeJsonChange: (text: string) => void;
  onLoadRecipeJson: () => void;
  onPerform: () => void;
  onSliderChange: (value: number) => void;
  onStartOver: () => void;
};

/** Layout only: composes the top bar, side tabs, board, ingredients row, and dialogs. Holds no game state. */
export function GameScreen({
  program,
  gameplaySession,
  done,
  isLoadingRecipe,
  recipeEntries,
  recipeJsonText,
  openPanel,
  loadError,
  onOpenPanel,
  onClosePanel,
  onSelectRecipe,
  onRecipeJsonChange,
  onLoadRecipeJson,
  onPerform,
  onSliderChange,
  onStartOver,
}: GameScreenProps) {
  const [musicMuted, setMusicMuted] = useState(false);
  const musicRef = useRef<GameMusicHandle>(null);
  const totalSteps = program?.steps.length ?? 0;
  const completedSteps = program ? Math.min(gameplaySession.index, totalSteps) : 0;
  const interaction = program ? GameplaySession.currentInteraction(program, gameplaySession) : null;
  const counterItems = program ? GameplaySession.currentWorld(program, gameplaySession) : [];
  const tabActions = {
    onOpenRecipes: () => onOpenPanel('recipes'),
    onOpenRecipeJson: () => onOpenPanel('recipeJson'),
    onStartOver,
  };

  return (
    <div
      className="game-scene"
      onPointerDown={() => {
        if (!musicMuted) musicRef.current?.play();
      }}
    >
      <GameBackground />
      <GameMusic ref={musicRef} muted={musicMuted} />

      <div className="game-layout">
        <GameTopBar
          completedSteps={completedSteps}
          totalSteps={totalSteps}
          musicMuted={musicMuted}
          onToggleMusicMuted={() => setMusicMuted(previous => !previous)}
        />

        <div className="game-main">
          <SideTabs variant="column" {...tabActions} />

          {program ? (
            <GameBoard title={program.recipe.title} toolbar={<SideTabs variant="ribbon" {...tabActions} />}>
              <GameBoardRecipeSteps program={program} currentIndex={gameplaySession.index} />
              <GameBoardDetailsPanel
                program={program}
                gameplaySession={gameplaySession}
                onPerform={onPerform}
                onSliderChange={onSliderChange}
              />
            </GameBoard>
          ) : (
            <GameBoard title="Kitchen" toolbar={<SideTabs variant="ribbon" {...tabActions} />}>
              <p className="board-empty">
                {isLoadingRecipe ? 'Loading recipe…' : 'Pick a recipe from the side tabs.'}
              </p>
            </GameBoard>
          )}
        </div>

        {program && <GameIngredientsRow items={counterItems} focusedIds={focusedIdsOf(interaction)} />}
      </div>

      {/* Completion first so a dialog opened from it (recipes) stacks on top. */}
      {program && done && (
        <RecipeCompleteDialog
          program={program}
          onStartOver={onStartOver}
          onChooseRecipe={() => onOpenPanel('recipes')}
        />
      )}
      {openPanel === 'recipes' && (
        <RecipesOptionsDialog entries={recipeEntries} onSelectFile={onSelectRecipe} onClose={onClosePanel} />
      )}
      {openPanel === 'recipeJson' && (
        <RecipeJsonDialog
          value={recipeJsonText}
          onChange={onRecipeJsonChange}
          onLoad={onLoadRecipeJson}
          onClose={onClosePanel}
        />
      )}

      {loadError && <p className="error-banner" role="alert">{loadError}</p>}
    </div>
  );
}
