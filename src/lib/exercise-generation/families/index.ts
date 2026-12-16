import { registerFamily, listFamilies } from "../registry";
import type { ExerciseFamilyDefinition } from "../types";
import { triangleTaskSinFamily } from "./triangle-task";
import { linearEquationTwoStepFamily } from "./linear-equation";
import { numberSetsClassifyFamily } from "./number-sets-classify";
import { numberLineIntegerArithmeticFamily } from "./number-line-integer";
import { basicArithmeticFourOperationsFamily } from "./basic-arithmetic";
import { negativeNumbersSignRulesFamily } from "./negative-numbers";
import { orderOfOperationsEvaluateFamily } from "./order-of-operations";
import { numberRepresentationsConvertFamily } from "./number-representations";
import { roundingPrecisionFamily } from "./rounding-precision";
import { fractionMeaningVisualizeFamily } from "./fraction-meaning";
import { fractionMeaningIdentifyPartFamily } from "./fraction-meaning-identify-part";
import { fractionMeaningBuildModelFamily } from "./fraction-meaning-build-model";
import { fractionMeaningComplementFamily } from "./fraction-meaning-complement";
import { fractionMeaningWholeFromPartFamily } from "./fraction-meaning-whole-from-part";
import { fractionMeaningAppliedProblemFamily } from "./fraction-meaning-applied-problem";
import { fractionSimplifyReduceFamily, fractionSimplifyExtendFamily } from "./fraction-simplify";
import {
  fractionAdditionFamily,
  fractionSubtractionFamily,
  fractionMultiplicationFamily,
  fractionDivisionFamily,
  fractionAdditionChocolateFamily,
  fractionSubtractionCakeFamily,
  fractionMultiplicationGroupsFamily,
  fractionDivisionMeasuringFamily,
} from "./fraction-arithmetic";
import { fractionAlgebraSimplifyFamily, fractionAlgebraCancellationFamily } from "./fraction-algebra";
import { powerMeaningEvaluateFamily } from "./power-meaning";
import { powerRulesSimplifyFamily } from "./power-rules";
import { powerExponentsZeroNegativeFamily } from "./power-exponents";
import { rootMeaningSquareRootFamily, rootMeaningNthRootFamily } from "./root-meaning";
import { powerEquationsIsolateRootFamily } from "./power-equations";
import { scientificNotationConvertFamily } from "./scientific-notation";
import { algebraVariableMeaningFamily, algebraIdentifyTermsFamily, algebraSubstituteValueFamily } from "./algebra-basics";
import { algebraCombineLikeTermsFamily } from "./algebra-reduce";
import { algebraDistributeFamily, algebraNegativeSignFamily, algebraBinomialProductFamily } from "./algebra-expand";
import { linearEquationIdentifySolutionFamily, linearEquationRecognizeFormFamily } from "./linear-equation-basics";
import { linearEquationOneStepAdditiveFamily, linearEquationOneStepMultiplicativeFamily } from "./linear-equation-onestep";
import { linearEquationBothSidesFamily, linearEquationParenthesesFamily, linearEquationFractionsFamily } from "./linear-equation-advanced";
import { linearEquationVerifySolutionFamily } from "./linear-equation-verify";
import { linearEquationWordProblemFamily } from "./linear-equation-word-problem";
import { formulaBasicsIdentifyComponentsFamily, formulaBasicsSubstituteFamily } from "./formula-basics";
import { formulaRearrangeIsolateLinearFamily, formulaRearrangeIsolateFractionFamily, formulaRearrangeIsolatePowerRootFamily } from "./formula-rearrange";
import { formulaModelFromTextFamily } from "./formula-model";
import { percentageBasicsConvertFamily } from "./percentage-basics";
import { percentageCalculateOfQuantityFamily, percentageCalculateShareFamily, percentageCalculateFindOriginalFamily } from "./percentage-calculate";
import { percentageGrowthRateFamily, percentageGrowthFactorFamily } from "./percentage-rate";
import { percentageApplyFactorFamily, percentageFindRateFamily, percentageRepeatedFamily } from "./percentage-change";
import { percentagePointsFamily } from "./percentage-points";
import { interestBasicsComputeInterestFamily, interestYearByYearFamily } from "./interest-basics";
import {
  interestCapitalGrowthFamily,
  interestRollforwardFamily,
  interestFindStartingCapitalFamily,
  interestFindRateFamily,
  interestFindPeriodsFamily,
} from "./interest-formula";
import { interestConvertPeriodsFamily, interestNegativeRateFamily } from "./interest-rate";
import { interestCompareTwoAccountsFamily } from "./interest-compare";
import { linearEquationGraphicalSolveFamily } from "./linear-equation-graphical";
import { coordinateSystemPlotPointFamily } from "./coordinate-system";
import { functionGraphConstructFamily } from "./function-graph-construct";
import { functionNotationEvaluateFamily, functionValuesEvaluateFamily } from "./function-evaluate";
import { functionTableCompleteFamily } from "./function-table";
import { functionGraphReadValueFamily, functionGraphFindInputFamily } from "./function-graph-read";
import { functionGraphInterceptsFamily } from "./function-graph-intercepts";
import { functionIntersectionFindPointFamily } from "./function-intersection";
import { functionModelDomainBoundaryFamily } from "./function-model-domain";
import { linearFunctionSlopeFromPointsFamily } from "./linear-function-slope";
import { linearFunctionInterceptFromPointFamily } from "./linear-function-intercept";
import { linearFunctionReadGraphFamily } from "./linear-function-read-graph";
import { linearFunctionZeroFamily } from "./linear-function-zero";
import { linearFunctionPointOnGraphFamily } from "./linear-function-point-on-graph";
import { linearFunctionMonotonicityFamily } from "./linear-function-monotonicity";
import { linearFunctionRateOfChangeFamily } from "./linear-function-rate-of-change";
import { linearFunctionParallelLineFamily } from "./linear-function-parallel-line";
import { linearFunctionIntersectionPointFamily } from "./linear-function-intersection-point";
import { linearFunctionCompareModelsFamily } from "./linear-function-compare-models";
import { linearFunctionEquationFromTwoPointsFamily } from "./linear-function-equation-from-two-points";
import { linearFunctionEquationFromSlopePointFamily } from "./linear-function-equation-from-slope-point";
import { linearFunctionModelFromContextFamily } from "./linear-function-model-from-context";
import { linearFunctionTwoPointFormulaProofFamily } from "./linear-function-two-point-formula-proof";
import { exponentialFunctionGrowthFactorFamily } from "./exponential-function-growth-factor";
import { exponentialFunctionMonotonicityFamily } from "./exponential-function-monotonicity";
import { exponentialFunctionEvaluateFamily } from "./exponential-function-evaluate";
import { exponentialFunctionTableFamily } from "./exponential-function-table";
import { exponentialFunctionGraphConstructFamily } from "./exponential-function-graph-construct";
import { exponentialFunctionFactorFromTwoPointsFamily } from "./exponential-function-factor-from-two-points";
import { exponentialFunctionInitialValueFamily } from "./exponential-function-initial-value";
import { exponentialFunctionEquationFromTwoPointsFamily } from "./exponential-function-equation-from-two-points";
import { exponentialFunctionGrowthOverIntervalFamily } from "./exponential-function-growth-over-interval";
import { exponentialFunctionDoublingConstantFamily } from "./exponential-function-doubling-constant";
import { exponentialFunctionHalvingConstantFamily } from "./exponential-function-halving-constant";
import { exponentialFunctionDoublingHalvingProofFamily } from "./exponential-function-doubling-halving-proof";
import { exponentialFunctionModelFromContextFamily } from "./exponential-function-model-from-context";
import { logarithmEvaluateFamily } from "./logarithm-evaluate";
import { logarithmPowerRuleFamily } from "./logarithm-power-rule";
import { logarithmSolveExponentialEquationFamily } from "./logarithm-solve-exponential-equation";
import { logarithmModelFamily } from "./logarithm-model";
import { regressionDataTablePointFamily } from "./regression-data-table-point";
import { regressionSumSquaredDeviationsFamily } from "./regression-sum-squared-deviations";
import { regressionLinearFitFamily } from "./regression-linear-fit";
import { regressionExponentialFitFamily } from "./regression-exponential-fit";
import { regressionClassifyLinearOrExponentialFamily } from "./regression-classify-linear-or-exponential";
import { regressionDeviationFamily } from "./regression-deviation";
import { regressionAssessFitFamily } from "./regression-assess-fit";
import { regressionInterpolateExtrapolateFamily } from "./regression-interpolate-extrapolate";
import { regressionForecastFamily } from "./regression-forecast";
import { geometryBasicsLinesRelationshipFamily } from "./geometry-basics-lines-relationship";
import { angleBasicsClassifyFamily } from "./angle-basics-classify";
import { triangleBasicsOppositeSideOrAngleFamily } from "./triangle-basics-opposite-side-or-angle";
import { triangleTypesClassifyFamily } from "./triangle-types-classify";
import { triangleBasicsAngleSumFamily } from "./triangle-basics-angle-sum";
import { triangleBasicsPerimeterFamily } from "./triangle-basics-perimeter";
import { triangleBasicsAreaAndHeightFamily } from "./triangle-basics-area-and-height";
import { triangleBasicsMedianLengthFamily } from "./triangle-basics-median-length";
import { triangleBasicsAngleBisectorFamily } from "./triangle-basics-angle-bisector";
import { triangleBasicsPerpendicularBisectorDistanceFamily } from "./triangle-basics-perpendicular-bisector-distance";
import { circleBasicsAreaAndCircumferenceFamily } from "./circle-basics-area-and-circumference";
import { quadrilateralBasicsAreaFamily } from "./quadrilateral-basics-area";
import { solidBasicsVolumeAndSurfaceAreaFamily } from "./solid-basics-volume-and-surface-area";
import { similarTrianglesRecognizeFamily } from "./similar-triangles-recognize";
import { similarTrianglesCorrespondingSideFamily } from "./similar-triangles-corresponding-side";
import { similarTrianglesScaleFactorFamily } from "./similar-triangles-scale-factor";
import { similarTrianglesUnknownSideFamily } from "./similar-triangles-unknown-side";
import { similarTrianglesShadowHeightFamily } from "./similar-triangles-shadow-height";
import { similarTrianglesScalePerimeterAreaFamily } from "./similar-triangles-scale-perimeter-area";
import { rightTriangleIdentifyHypotenuseFamily } from "./right-triangle-identify-hypotenuse";
import { rightTriangleVerifyPythagorasFamily } from "./right-triangle-verify-pythagoras";
import { rightTriangleComputeHypotenuseFamily } from "./right-triangle-compute-hypotenuse";
import { rightTriangleComputeLegFamily } from "./right-triangle-compute-leg";
import { rightTriangleCompositeFiguresFamily } from "./right-triangle-composite-figures";
import { rightTrianglePracticalApplicationFamily } from "./right-triangle-practical-application";
import { triangleTaskCosFamily } from "./triangle-task-cos";
import { triangleTaskTanFamily } from "./triangle-task-tan";
import { triangleTrigChooseFunctionFamily } from "./triangle-trig-choose-function";
import { triangleTrigComputeSideSinFamily } from "./triangle-trig-compute-side-sin";
import { triangleTrigComputeSideCosFamily } from "./triangle-trig-compute-side-cos";
import { triangleTrigComputeSideTanFamily } from "./triangle-trig-compute-side-tan";
import { triangleTrigInverseSinFamily } from "./triangle-trig-inverse-sin";
import { triangleTrigInverseCosFamily } from "./triangle-trig-inverse-cos";
import { triangleTrigInverseTanFamily } from "./triangle-trig-inverse-tan";
import { triangleTrigTableValueFamily } from "./triangle-trig-table-value";
import { triangleTrigSolveTriangleFamily } from "./triangle-trig-solve-triangle";
import { triangleTrigPracticalApplicationFamily } from "./triangle-trig-practical-application";
import { trigonometrySimilarTrianglesRatioFamily } from "./trigonometry-similar-triangles-ratio";
import { trigonometryIdentifySidesFamily } from "./trigonometry-identify-sides";
import { unitCirclePointCoordinatesFamily } from "./unit-circle-point-coordinates";
import { unitCircleReadCosineFamily } from "./unit-circle-read-cosine";
import { unitCircleReadSineFamily } from "./unit-circle-read-sine";
import { unitCircleTangentRatioFamily } from "./unit-circle-tangent-ratio";
import { linearEquationCasWorkflowFamily } from "./linear-equation-cas-workflow";
import { triangleConstructionSssFeasibilityFamily } from "./triangle-construction-sss-feasibility";
import { triangleConstructionSvsFindThirdSideFamily } from "./triangle-construction-svs-find-third-side";
import { triangleConstructionSsvCountTrianglesFamily } from "./triangle-construction-ssv-count-triangles";
import { triangleConstructionRightTriangleRemainingPartsFamily } from "./triangle-construction-right-triangle-remaining-parts";
import { triangleConstructionMeasureAreaHeightMedianFamily } from "./triangle-construction-measure-area-height-median";
import { triangleConstructionCompositeQuadrilateralAreaFamily } from "./triangle-construction-composite-quadrilateral-area";
import { statisticsBasicsDescribeDatasetFamily } from "./statistics-basics-describe-dataset";
import { statisticsBasicsFrequencyTableFamily } from "./statistics-basics-frequency-table";
import { statisticsBasicsMeanVsMedianFamily } from "./statistics-basics-mean-vs-median";
import { statisticsQuartilesQuartileSetFamily } from "./statistics-quartiles-quartile-set";
import { statisticsQuartilesOutlierClassificationFamily } from "./statistics-quartiles-outlier-classification";
import { statisticsBoxplotReadAndInterpretFamily } from "./statistics-boxplot-read-and-interpret";
import { statisticsBoxplotCompareTwoFamily } from "./statistics-boxplot-compare-two";
import { statisticsBoxplotConstructFamily } from "./statistics-boxplot-construct";
import { statisticsBarChartReadFamily } from "./statistics-bar-chart-read";
import { groupedStatsIntervalBasicsFamily } from "./grouped-stats-interval-basics";
import { groupedStatsIntervalTableFamily } from "./grouped-stats-interval-table";
import { groupedStatsHistogramReadFamily } from "./grouped-stats-histogram-read";
import { groupedStatsSumkurveInterpolateFamily } from "./grouped-stats-sumkurve-interpolate";
import { groupedStatsSumkurveConstructFamily } from "./grouped-stats-sumkurve-construct";
import { statisticsChartTypeClassifyFamily } from "./statistics-chart-type-classify";
import { statisticsClaimEvaluateFamily } from "./statistics-claim-evaluate";
import { combinatoricsCountingPrinciplesFamily } from "./combinatorics-counting-principles";
import { combinatoricsFactorialFamily } from "./combinatorics-factorial";
import { combinatoricsPermutationVsCombinationFamily } from "./combinatorics-permutation-vs-combination";
import { combinatoricsCombinationFormulaFamily } from "./combinatorics-combination-formula";
import { combinatoricsPascalsTriangleFamily } from "./combinatorics-pascals-triangle";
import { combinatoricsMixedWordProblemsFamily } from "./combinatorics-mixed-word-problems";
import { methodsInstructionVerbClassificationFamily } from "./methods-instruction-verb-classification";
import { methodsSpotTheErrorFamily } from "./methods-spot-the-error";
import { budgetDisposableIncomeFamily } from "./budget-disposable-income";
import { loanInterestPrincipalSplitFamily } from "./loan-interest-principal-split";
import { annuitySavingsFutureValueFamily } from "./annuity-savings-future-value";
import { annuityLoanPaymentFamily } from "./annuity-loan-payment";
import { goldenRatioFamily } from "./golden-ratio";
import { populationForecastFamily } from "./population-model-linear-vs-exponential-forecast";
import { scienceModelPeriodGrowthDecayFamily } from "./science-model-period-growth-decay";
import { probabilityOutcomeSpaceFamily } from "./probability-outcome-space";
import { probabilityFavorableOutcomesFamily } from "./probability-favorable-outcomes";
import { probabilityFieldTableFamily } from "./probability-field-table";
import { probabilityMissingProbabilityFamily } from "./probability-missing-probability";
import { probabilitySymmetricFieldFamily } from "./probability-symmetric-field";
import { probabilityAdditionRuleFamily } from "./probability-addition-rule";
import { probabilityComplementRuleFamily } from "./probability-complement-rule";
import { probabilityIndependentMultiplicationFamily } from "./probability-independent-multiplication";
import { probabilityRepeatedTrialsFamily } from "./probability-repeated-trials";
import { probabilityTreeDiagramFamily } from "./probability-tree-diagram";
import { probabilityCombinatorialCountingFamily } from "./probability-combinatorial-counting";
import { probabilityExpectedValueFamily } from "./probability-expected-value";
import { AUTHORING_PILOT_DEMO_FAMILIES } from "./configurable/pilot-configs";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- heterogeneous over each family's own TParams/TAnswerKey, same necessity as registry.ts's own map.
const ALL_FAMILIES: ExerciseFamilyDefinition<any, any>[] = [
  triangleTaskSinFamily,
  linearEquationTwoStepFamily,
  numberSetsClassifyFamily,
  numberLineIntegerArithmeticFamily,
  basicArithmeticFourOperationsFamily,
  negativeNumbersSignRulesFamily,
  orderOfOperationsEvaluateFamily,
  numberRepresentationsConvertFamily,
  roundingPrecisionFamily,
  fractionMeaningVisualizeFamily,
  fractionMeaningIdentifyPartFamily,
  fractionMeaningBuildModelFamily,
  fractionMeaningComplementFamily,
  fractionMeaningWholeFromPartFamily,
  fractionMeaningAppliedProblemFamily,
  fractionSimplifyReduceFamily,
  fractionSimplifyExtendFamily,
  fractionAdditionFamily,
  fractionSubtractionFamily,
  fractionMultiplicationFamily,
  fractionDivisionFamily,
  fractionAdditionChocolateFamily,
  fractionSubtractionCakeFamily,
  fractionMultiplicationGroupsFamily,
  fractionDivisionMeasuringFamily,
  fractionAlgebraSimplifyFamily,
  fractionAlgebraCancellationFamily,
  powerMeaningEvaluateFamily,
  powerRulesSimplifyFamily,
  powerExponentsZeroNegativeFamily,
  rootMeaningSquareRootFamily,
  rootMeaningNthRootFamily,
  powerEquationsIsolateRootFamily,
  scientificNotationConvertFamily,
  algebraVariableMeaningFamily,
  algebraIdentifyTermsFamily,
  algebraSubstituteValueFamily,
  algebraCombineLikeTermsFamily,
  algebraDistributeFamily,
  algebraNegativeSignFamily,
  algebraBinomialProductFamily,
  linearEquationIdentifySolutionFamily,
  linearEquationRecognizeFormFamily,
  linearEquationOneStepAdditiveFamily,
  linearEquationOneStepMultiplicativeFamily,
  linearEquationBothSidesFamily,
  linearEquationParenthesesFamily,
  linearEquationFractionsFamily,
  linearEquationVerifySolutionFamily,
  linearEquationWordProblemFamily,
  formulaBasicsIdentifyComponentsFamily,
  formulaBasicsSubstituteFamily,
  formulaRearrangeIsolateLinearFamily,
  formulaRearrangeIsolateFractionFamily,
  formulaRearrangeIsolatePowerRootFamily,
  formulaModelFromTextFamily,
  percentageBasicsConvertFamily,
  percentageCalculateOfQuantityFamily,
  percentageCalculateShareFamily,
  percentageCalculateFindOriginalFamily,
  percentageGrowthRateFamily,
  percentageGrowthFactorFamily,
  percentageApplyFactorFamily,
  percentageFindRateFamily,
  percentageRepeatedFamily,
  percentagePointsFamily,
  interestBasicsComputeInterestFamily,
  interestYearByYearFamily,
  interestCapitalGrowthFamily,
  interestRollforwardFamily,
  interestFindStartingCapitalFamily,
  interestFindRateFamily,
  interestFindPeriodsFamily,
  interestConvertPeriodsFamily,
  interestNegativeRateFamily,
  interestCompareTwoAccountsFamily,
  linearEquationGraphicalSolveFamily,
  coordinateSystemPlotPointFamily,
  functionGraphConstructFamily,
  functionNotationEvaluateFamily,
  functionValuesEvaluateFamily,
  functionTableCompleteFamily,
  functionGraphReadValueFamily,
  functionGraphFindInputFamily,
  functionGraphInterceptsFamily,
  functionIntersectionFindPointFamily,
  functionModelDomainBoundaryFamily,
  linearFunctionSlopeFromPointsFamily,
  linearFunctionInterceptFromPointFamily,
  linearFunctionReadGraphFamily,
  linearFunctionZeroFamily,
  linearFunctionPointOnGraphFamily,
  linearFunctionMonotonicityFamily,
  linearFunctionRateOfChangeFamily,
  linearFunctionParallelLineFamily,
  linearFunctionIntersectionPointFamily,
  linearFunctionCompareModelsFamily,
  linearFunctionEquationFromTwoPointsFamily,
  linearFunctionEquationFromSlopePointFamily,
  linearFunctionModelFromContextFamily,
  linearFunctionTwoPointFormulaProofFamily,
  exponentialFunctionGrowthFactorFamily,
  exponentialFunctionMonotonicityFamily,
  exponentialFunctionEvaluateFamily,
  exponentialFunctionTableFamily,
  exponentialFunctionGraphConstructFamily,
  exponentialFunctionFactorFromTwoPointsFamily,
  exponentialFunctionInitialValueFamily,
  exponentialFunctionEquationFromTwoPointsFamily,
  exponentialFunctionGrowthOverIntervalFamily,
  exponentialFunctionDoublingConstantFamily,
  exponentialFunctionHalvingConstantFamily,
  exponentialFunctionDoublingHalvingProofFamily,
  exponentialFunctionModelFromContextFamily,
  logarithmEvaluateFamily,
  logarithmPowerRuleFamily,
  logarithmSolveExponentialEquationFamily,
  logarithmModelFamily,
  regressionDataTablePointFamily,
  regressionSumSquaredDeviationsFamily,
  regressionLinearFitFamily,
  regressionExponentialFitFamily,
  regressionClassifyLinearOrExponentialFamily,
  regressionDeviationFamily,
  regressionAssessFitFamily,
  regressionInterpolateExtrapolateFamily,
  regressionForecastFamily,
  geometryBasicsLinesRelationshipFamily,
  angleBasicsClassifyFamily,
  triangleBasicsOppositeSideOrAngleFamily,
  triangleTypesClassifyFamily,
  triangleBasicsAngleSumFamily,
  triangleBasicsPerimeterFamily,
  triangleBasicsAreaAndHeightFamily,
  triangleBasicsMedianLengthFamily,
  triangleBasicsAngleBisectorFamily,
  triangleBasicsPerpendicularBisectorDistanceFamily,
  circleBasicsAreaAndCircumferenceFamily,
  quadrilateralBasicsAreaFamily,
  solidBasicsVolumeAndSurfaceAreaFamily,
  similarTrianglesRecognizeFamily,
  similarTrianglesCorrespondingSideFamily,
  similarTrianglesScaleFactorFamily,
  similarTrianglesUnknownSideFamily,
  similarTrianglesShadowHeightFamily,
  similarTrianglesScalePerimeterAreaFamily,
  rightTriangleIdentifyHypotenuseFamily,
  rightTriangleVerifyPythagorasFamily,
  rightTriangleComputeHypotenuseFamily,
  rightTriangleComputeLegFamily,
  rightTriangleCompositeFiguresFamily,
  rightTrianglePracticalApplicationFamily,
  triangleTaskCosFamily,
  triangleTaskTanFamily,
  triangleTrigChooseFunctionFamily,
  triangleTrigComputeSideSinFamily,
  triangleTrigComputeSideCosFamily,
  triangleTrigComputeSideTanFamily,
  triangleTrigInverseSinFamily,
  triangleTrigInverseCosFamily,
  triangleTrigInverseTanFamily,
  triangleTrigTableValueFamily,
  triangleTrigSolveTriangleFamily,
  triangleTrigPracticalApplicationFamily,
  trigonometrySimilarTrianglesRatioFamily,
  trigonometryIdentifySidesFamily,
  unitCirclePointCoordinatesFamily,
  unitCircleReadCosineFamily,
  unitCircleReadSineFamily,
  unitCircleTangentRatioFamily,
  linearEquationCasWorkflowFamily,
  triangleConstructionSssFeasibilityFamily,
  triangleConstructionSvsFindThirdSideFamily,
  triangleConstructionSsvCountTrianglesFamily,
  triangleConstructionRightTriangleRemainingPartsFamily,
  triangleConstructionMeasureAreaHeightMedianFamily,
  triangleConstructionCompositeQuadrilateralAreaFamily,
  statisticsBasicsDescribeDatasetFamily,
  statisticsBasicsFrequencyTableFamily,
  statisticsBasicsMeanVsMedianFamily,
  statisticsQuartilesQuartileSetFamily,
  statisticsQuartilesOutlierClassificationFamily,
  statisticsBoxplotReadAndInterpretFamily,
  statisticsBoxplotCompareTwoFamily,
  statisticsBoxplotConstructFamily,
  statisticsBarChartReadFamily,
  groupedStatsIntervalBasicsFamily,
  groupedStatsIntervalTableFamily,
  groupedStatsHistogramReadFamily,
  groupedStatsSumkurveInterpolateFamily,
  groupedStatsSumkurveConstructFamily,
  statisticsChartTypeClassifyFamily,
  statisticsClaimEvaluateFamily,
  combinatoricsCountingPrinciplesFamily,
  combinatoricsFactorialFamily,
  combinatoricsPermutationVsCombinationFamily,
  combinatoricsCombinationFormulaFamily,
  combinatoricsPascalsTriangleFamily,
  combinatoricsMixedWordProblemsFamily,
  probabilityOutcomeSpaceFamily,
  probabilityFavorableOutcomesFamily,
  probabilityFieldTableFamily,
  probabilityMissingProbabilityFamily,
  probabilitySymmetricFieldFamily,
  probabilityAdditionRuleFamily,
  probabilityComplementRuleFamily,
  probabilityIndependentMultiplicationFamily,
  probabilityRepeatedTrialsFamily,
  probabilityTreeDiagramFamily,
  probabilityCombinatorialCountingFamily,
  probabilityExpectedValueFamily,
  methodsInstructionVerbClassificationFamily,
  methodsSpotTheErrorFamily,
  budgetDisposableIncomeFamily,
  loanInterestPrincipalSplitFamily,
  annuitySavingsFutureValueFamily,
  annuityLoanPaymentFamily,
  goldenRatioFamily,
  populationForecastFamily,
  scienceModelPeriodGrowthDecayFamily,
  // Data-driven exercise authoring pilot §3 — five configured (not
  // hand-coded) demonstration families proving `createLinearRelationFamily`
  // generalizes; not wired into any real lesson's `compatibleFamilyIds`
  // (see pilot-configs.ts's own doc comment).
  ...AUTHORING_PILOT_DEMO_FAMILIES,
];

/** Side-effect import point — every registered family is wired in here,
 * so the rest of the app never has to know which family modules exist.
 * Call this before resolving any family by ID (the generation action does
 * this at the top of its module). Idempotent — Next.js module re-evaluation
 * (dev hot reload, repeated server-action invocations sharing a module
 * cache) must not throw "already registered" on a second call. */
export function registerAllFamilies(): void {
  const alreadyRegistered = new Set(listFamilies().map((f) => f.familyId));
  for (const family of ALL_FAMILIES) {
    if (!alreadyRegistered.has(family.familyId)) registerFamily(family);
  }
}
