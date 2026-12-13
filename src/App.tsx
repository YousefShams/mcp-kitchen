import { GameScreen } from './components/GameScreen.tsx';
import { useCookbook } from './useCookbook.ts';

/**
 * The page: connects the host, passes cookbook state to `GameScreen`. Runtime state and
 * transitions live in `useCookbook.ts`; game rules live in `recipeCompiler.ts` and `gameplaySession.ts`.
 */
export function App() {
  const cookbook = useCookbook();

  return (
    <GameScreen
      program={cookbook.program}
      gameplaySession={cookbook.gameplaySession}
      done={cookbook.done}
      loaded={cookbook.loaded}
      creatingRecipe={cookbook.creatingRecipe}
      recipes={cookbook.recipes}
      highlightedId={cookbook.highlightedId}
      selectedId={cookbook.selectedId}
      recipesOpen={cookbook.recipesOpen}
      loadError={cookbook.loadError}
      onOpenRecipes={cookbook.openRecipes}
      onCloseRecipes={cookbook.closeRecipes}
      onSelectRecipe={cookbook.selectRecipe}
      onPerform={cookbook.perform}
      onSliderChange={cookbook.setSliderValue}
      onStartOver={cookbook.startOver}
    />
  );
}
