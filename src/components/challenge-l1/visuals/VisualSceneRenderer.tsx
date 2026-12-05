"use client";

import React from "react";
import type { VisualSpec } from "@/lib/challenge-l1/types";
import { VisualSceneShell } from "./VisualSceneShell";
import { BalanceScene, isValidBalanceSceneData } from "./BalanceScene";
import { CountGroupScene, isValidCountGroupData } from "./CountGroupScene";
import {
  PatternStripScene,
  isValidPatternStripData,
} from "./PatternStripScene";
import { ShapeGridScene, isValidShapeGridData } from "./ShapeGridScene";
import { VoxelScene, isValidVoxelSceneData } from "./VoxelScene";
import {
  PolygonScene,
  isValidPolygonSceneData,
  LayerScene,
  isValidLayerSceneData,
} from "./GeometryScenes";
import {
  RulerScene,
  isValidRulerSceneData,
  WeightComparisonScene,
  isValidWeightComparisonData,
  StackScene,
  isValidStackSceneData,
} from "./MeasurementScenes";
import {
  MotionScene,
  isValidMotionSceneData,
  GraphScene,
  isValidGraphSceneData,
} from "./PathScenes";
import {
  SetScene,
  isValidSetSceneData,
  ClockScene,
  isValidClockSceneData,
  QueueScene,
  isValidQueueSceneData,
  EventCardsScene,
  isValidEventCardsData,
  ChoiceScene,
  isValidChoiceSceneData,
} from "./LogicTimeScenes";
import {
  MirrorBoxScene,
  isValidMirrorBoxData,
  NumberGridScene,
  isValidNumberGridData,
  NumberLineJumpScene,
  isValidNumberLineJumpData,
  PerimeterLoopsScene,
  isValidPerimeterLoopsData,
  EquationStripScene,
  isValidEquationStripData,
} from "./Level2Scenes";
import {
  BeadNecklaceScene,
  isValidBeadNecklaceData,
  ScatteredPairsScene,
  isValidScatteredPairsData,
  OverlapRegionScene,
  isValidOverlapRegionData,
  GatedMazeScene,
  isValidGatedMazeData,
  PaperFoldCutScene,
  isValidPaperFoldCutData,
  WovenStripsScene,
  isValidWovenStripsData,
  FloorTilingScene,
  isValidFloorTilingData,
  JourneyTimelineScene,
  isValidJourneyTimelineData,
  TangramPiecesScene,
  isValidTangramPiecesData,
  SandcastleFlagScene,
  isValidSandcastleFlagData,
  ColorStripScene,
  isValidColorStripData,
  TransformMachineScene,
  isValidTransformMachineData,
} from "./Level1EnrichedScenes";
import {
  BirthdayCakeScene,
  isValidBirthdayCakeData,
  TriangleMosaicScene,
  isValidTriangleMosaicData,
  WordBannerScene,
  isValidWordBannerData,
  StairMeetScene,
  isValidStairMeetData,
  TreeSightScene,
  isValidTreeSightData,
  GearPairScene,
  isValidGearPairData,
  DiceViewScene,
  isValidDiceViewData,
  FlowStepsScene,
  isValidFlowStepsData,
} from "./Level1IntlScenes";
import {
  MathCardScene,
  isValidMathCardData,
  GeometryDiagramScene,
  isValidGeometryDiagramData,
  CirclePassScene,
  isValidCirclePassData,
  NumberTilesScene,
  isValidNumberTilesData,
  CoordinateGraphScene,
  isValidCoordinateGraphData,
  VennTwoScene,
  isValidVennTwoData,
  CubeNetViewScene,
  isValidCubeNetViewData,
  FunctionTableScene,
  isValidFunctionTableData,
} from "./UpperLevelsScenes";
import {
  PaintGridScene,
  isValidPaintGridData,
  PosterWallScene,
  isValidPosterWallData,
  BalancePairsScene,
  isValidBalancePairsData,
  OverlapRingsScene,
  isValidOverlapRingsData,
  EatenCardsScene,
  isValidEatenCardsData,
  FloorTilePatternScene,
  isValidFloorTilePatternData,
  CoinTrackScene,
  isValidCoinTrackData,
  FlipCardSheetScene,
  isValidFlipCardSheetData,
  ShapeEquationScene,
  isValidShapeEquationData,
  AngleFigureScene,
  isValidAngleFigureData,
} from "./KangarooKsaScenes";
import { AlertTriangle } from "lucide-react";

export interface VisualSceneRendererProps {
  visual: VisualSpec;
  lang?: "ar" | "en";
  className?: string;
}

/**
 * Central Fail-Closed Visual Dispatcher for SUPER MIND CHALLENGE L1.
 * Supports all 8 axes' visual renderers and rejects malformed data cleanly.
 */
export function VisualSceneRenderer({
  visual,
  lang = "ar",
  className = "",
}: VisualSceneRendererProps) {
  const renderInner = () => {
    switch (visual.component) {
      case "Balance":
        return isValidBalanceSceneData(visual.data) ? (
          <BalanceScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "CountGroup":
        return isValidCountGroupData(visual.data) ? (
          <CountGroupScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "PatternStrip":
        return isValidPatternStripData(visual.data) ? (
          <PatternStripScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "ShapeGrid":
        return isValidShapeGridData(visual.data) ? (
          <ShapeGridScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "VoxelScene":
        return isValidVoxelSceneData(visual.data) ? (
          <VoxelScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "PolygonScene":
        return isValidPolygonSceneData(visual.data) ? (
          <PolygonScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "LayerScene":
        return isValidLayerSceneData(visual.data) ? (
          <LayerScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "RulerScene":
        return isValidRulerSceneData(visual.data) ? (
          <RulerScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "WeightComparison":
        return isValidWeightComparisonData(visual.data) ? (
          <WeightComparisonScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "StackScene":
        return isValidStackSceneData(visual.data) ? (
          <StackScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "MotionScene":
        return isValidMotionSceneData(visual.data) ? (
          <MotionScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "GraphScene":
        return isValidGraphSceneData(visual.data) ? (
          <GraphScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "SetScene":
        return isValidSetSceneData(visual.data) ? (
          <SetScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "ClockScene":
        return isValidClockSceneData(visual.data) ? (
          <ClockScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "QueueScene":
        return isValidQueueSceneData(visual.data) ? (
          <QueueScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "EventCards":
        return isValidEventCardsData(visual.data) ? (
          <EventCardsScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "ChoiceScene":
        return isValidChoiceSceneData(visual.data) ? (
          <ChoiceScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "MirrorBox":
        return isValidMirrorBoxData(visual.data) ? (
          <MirrorBoxScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "NumberGrid":
        return isValidNumberGridData(visual.data) ? (
          <NumberGridScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "NumberLineJump":
        return isValidNumberLineJumpData(visual.data) ? (
          <NumberLineJumpScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "PerimeterLoops":
        return isValidPerimeterLoopsData(visual.data) ? (
          <PerimeterLoopsScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "EquationStrip":
        return isValidEquationStripData(visual.data) ? (
          <EquationStripScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "BeadNecklace":
        return isValidBeadNecklaceData(visual.data) ? (
          <BeadNecklaceScene data={visual.data} />
        ) : (
          <InvalidVisualNotice />
        );

      case "ScatteredPairs":
        return isValidScatteredPairsData(visual.data) ? (
          <ScatteredPairsScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "OverlapRegion":
        return isValidOverlapRegionData(visual.data) ? (
          <OverlapRegionScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "GatedMaze":
        return isValidGatedMazeData(visual.data) ? (
          <GatedMazeScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "PaperFoldCut":
        return isValidPaperFoldCutData(visual.data) ? (
          <PaperFoldCutScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "WovenStrips":
        return isValidWovenStripsData(visual.data) ? (
          <WovenStripsScene data={visual.data} />
        ) : (
          <InvalidVisualNotice />
        );

      case "FloorTiling":
        return isValidFloorTilingData(visual.data) ? (
          <FloorTilingScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "JourneyTimeline":
        return isValidJourneyTimelineData(visual.data) ? (
          <JourneyTimelineScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "TangramPieces":
        return isValidTangramPiecesData(visual.data) ? (
          <TangramPiecesScene data={visual.data} />
        ) : (
          <InvalidVisualNotice />
        );

      case "SandcastleFlag":
        return isValidSandcastleFlagData(visual.data) ? (
          <SandcastleFlagScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "ColorStrip":
        return isValidColorStripData(visual.data) ? (
          <ColorStripScene data={visual.data} />
        ) : (
          <InvalidVisualNotice />
        );

      case "TransformMachine":
        return isValidTransformMachineData(visual.data) ? (
          <TransformMachineScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "BirthdayCake":
        return isValidBirthdayCakeData(visual.data) ? (
          <BirthdayCakeScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "TriangleMosaic":
        return isValidTriangleMosaicData(visual.data) ? (
          <TriangleMosaicScene data={visual.data} />
        ) : (
          <InvalidVisualNotice />
        );

      case "WordBanner":
        return isValidWordBannerData(visual.data) ? (
          <WordBannerScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "StairMeet":
        return isValidStairMeetData(visual.data) ? (
          <StairMeetScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "TreeSight":
        return isValidTreeSightData(visual.data) ? (
          <TreeSightScene data={visual.data} />
        ) : (
          <InvalidVisualNotice />
        );

      case "GearPair":
        return isValidGearPairData(visual.data) ? (
          <GearPairScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "DiceView":
        return isValidDiceViewData(visual.data) ? (
          <DiceViewScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "FlowSteps":
        return isValidFlowStepsData(visual.data) ? (
          <FlowStepsScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "MathCard":
        return isValidMathCardData(visual.data) ? (
          <MathCardScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "GeometryDiagram":
        return isValidGeometryDiagramData(visual.data) ? (
          <GeometryDiagramScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "CirclePass":
        return isValidCirclePassData(visual.data) ? (
          <CirclePassScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "NumberTiles":
        return isValidNumberTilesData(visual.data) ? (
          <NumberTilesScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "CoordinateGraph":
        return isValidCoordinateGraphData(visual.data) ? (
          <CoordinateGraphScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "VennTwo":
        return isValidVennTwoData(visual.data) ? (
          <VennTwoScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "CubeNetView":
        return isValidCubeNetViewData(visual.data) ? (
          <CubeNetViewScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "FunctionTable":
        return isValidFunctionTableData(visual.data) ? (
          <FunctionTableScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "PaintGrid":
        return isValidPaintGridData(visual.data) ? (
          <PaintGridScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "PosterWall":
        return isValidPosterWallData(visual.data) ? (
          <PosterWallScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "BalancePairs":
        return isValidBalancePairsData(visual.data) ? (
          <BalancePairsScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "OverlapRings":
        return isValidOverlapRingsData(visual.data) ? (
          <OverlapRingsScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "EatenCards":
        return isValidEatenCardsData(visual.data) ? (
          <EatenCardsScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "FloorTilePattern":
        return isValidFloorTilePatternData(visual.data) ? (
          <FloorTilePatternScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "CoinTrack":
        return isValidCoinTrackData(visual.data) ? (
          <CoinTrackScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "FlipCardSheet":
        return isValidFlipCardSheetData(visual.data) ? (
          <FlipCardSheetScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "ShapeEquation":
        return isValidShapeEquationData(visual.data) ? (
          <ShapeEquationScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      case "AngleFigure":
        return isValidAngleFigureData(visual.data) ? (
          <AngleFigureScene data={visual.data} lang={lang} />
        ) : (
          <InvalidVisualNotice />
        );

      default:
        return <InvalidVisualNotice />;
    }
  };

  return (
    <VisualSceneShell visual={visual} className={className}>
      {renderInner()}
    </VisualSceneShell>
  );
}

function InvalidVisualNotice() {
  return (
    <div
      role="alert"
      dir="rtl"
      className="flex items-center gap-2 text-rose-700 dark:text-rose-300 text-xs font-bold py-4"
    >
      <AlertTriangle className="w-4 h-4 shrink-0" />
      <span>تعذر التحقق من معاملات المشهد البصري.</span>
    </div>
  );
}
