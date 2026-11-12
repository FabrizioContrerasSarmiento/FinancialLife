"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { SavePlanButton } from "./SavePlanButton";
import { AIAnalyzeButton } from "@/components/assistant";
import { goalFromPlanner } from "@/lib/goals/from-planner";
import { persistenceService } from "@/lib/persistence/persistence-service";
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
  const [createdGoalId, setCreatedGoalId] = useState<string | null>(null);
  const restored = useRef<{parameters:Record<string,unknown>;result:Record<string,unknown>;resultSummary:string;currency:string}|null>(null);
  const draft = { parameters: props.parameters, result: props.result, resultSummary: props.resultSummary, currency: props.currency };
  const goalDraft = goalFromPlanner({ toolId: props.toolId, name: props.defaultName, currency: props.currency, parameters: props.parameters, result: props.result });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <AIAnalyzeButton tool={props.toolLabel} origin={props.route} parameters={props.parameters} results={props.result}/>
      {goalDraft && <SavePlanButton
        defaultName={props.defaultName}
        itemTypeLabel="meta"
        draftKey={`${props.toolId}-goal`}
        returnPath={props.route}
        draft={draft}
        onRestoreDraft={(value) => {
          const restoredSnapshot = value as typeof draft;
          props.onRestore(restoredSnapshot.parameters);
        }}
        onSave={async (name) => {
          const goal = goalFromPlanner({ toolId: props.toolId, name, currency: props.currency, parameters: props.parameters, result: props.result });
          if (!goal) throw new Error("Este resultado no se puede convertir en meta.");
          const saved = await persistenceService.createGoal(goal);
          setCreatedGoalId(saved.id);
        }}
      />}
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
      {createdGoalId && <Link href={`/planificador?id=${createdGoalId}`} className="text-xs font-bold text-electric-blue underline">Abrir meta y seguimiento</Link>}
    </div>
  );
}
