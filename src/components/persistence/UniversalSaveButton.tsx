"use client";

import { useRef } from "react";
import { SavePlanButton } from "./SavePlanButton";
import { AIAnalyzeButton } from "@/components/assistant";
import {
  createSavedItem,
  type SavedItemCategory,
  type SavedToolId,
} from "@/lib/persistence/saved-items";

export interface UniversalSaveButtonProps {
  toolId: SavedToolId;
  toolLabel: string;
  category: SavedItemCategory;
  route: string;
  currency: string;
  defaultName: string;
  resultSummary: string;
  parameters: Record<string, unknown>;
  result: Record<string, unknown>;
  onRestore: (parameters: Record<string, unknown>) => void;
  className?: string;
}

export function UniversalSaveButton(props: UniversalSaveButtonProps) {
  const restored = useRef<{parameters:Record<string,unknown>;result:Record<string,unknown>;resultSummary:string;currency:string}|null>(null);
  const draft = { parameters: props.parameters, result: props.result, resultSummary: props.resultSummary, currency: props.currency };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <AIAnalyzeButton tool={props.toolLabel} origin={props.route} parameters={props.parameters} results={props.result}/>
      <SavePlanButton
      defaultName={props.defaultName}
      itemTypeLabel="resultado"
      className={props.className}
      draftKey={props.toolId}
      returnPath={props.route}
      draft={draft}
      onRestoreDraft={(value) => {
        const restoredSnapshot = value as typeof draft;
        props.onRestore(restoredSnapshot.parameters);
        // Preserve the exact historical output across authentication. If the
        // user changes parameters later, onSave falls back to the recalculation.
        restored.current = restoredSnapshot;
      }}
      onSave={async (name) => {
        const original = restored.current;
        const unchanged = original && JSON.stringify(original.parameters) === JSON.stringify(props.parameters);
        const snapshot = unchanged ? original : draft;
        await createSavedItem({
          name,
          toolId: props.toolId,
          toolLabel: props.toolLabel,
          category: props.category,
          route: props.route,
          currency: snapshot.currency,
          resultSummary: snapshot.resultSummary,
          parameters: snapshot.parameters,
          result: snapshot.result,
        });
      }}
      />
    </div>
  );
}
